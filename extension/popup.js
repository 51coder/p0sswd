"use strict";
/* P0sswd autofill popup.
   Reuses the EXACT v2 encrypted format produced by the web app's "导出备份":
     { v:2, hint, pw:{salt,iter,wiv,wct}, iv, ct }
   The vault is decrypted locally in the popup; plaintext is never stored. */

const enc = new TextEncoder(), dec = new TextDecoder();
const b64dec = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const $ = id => document.getElementById(id);
let VAULT = null;

/* ---------- crypto (mirrors the web app's DEK model) ---------- */
async function decryptVault(meta, password){
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  const kek = await crypto.subtle.deriveKey(
    { name:"PBKDF2", salt:b64dec(meta.pw.salt), iterations:meta.pw.iter, hash:"SHA-256" },
    base, { name:"AES-GCM", length:256 }, false, ["decrypt"]);
  const rawDek = await crypto.subtle.decrypt({name:"AES-GCM", iv:b64dec(meta.pw.wiv)}, kek, b64dec(meta.pw.wct));
  const dek = await crypto.subtle.importKey("raw", rawDek, {name:"AES-GCM", length:256}, false, ["decrypt"]);
  const pt = await crypto.subtle.decrypt({name:"AES-GCM", iv:b64dec(meta.iv)}, dek, b64dec(meta.ct));
  return JSON.parse(dec.decode(pt));
}

/* ---------- views ---------- */
function show(view){
  for(const v of ["importView","unlockView","vaultView"]) $(v).classList.add("hidden");
  $(view).classList.remove("hidden");
}

async function init(){
  const { vault } = await chrome.storage.local.get("vault");
  if(!vault){ show("importView"); return; }
  const meta = JSON.parse(vault);
  $("hint").textContent = meta.hint ? "提示：" + meta.hint : "";
  show("unlockView"); $("pw").focus();
}

/* import an exported backup file */
$("file").addEventListener("change", async (e)=>{
  const f = e.target.files[0]; if(!f) return;
  try{
    const text = await f.text();
    const meta = JSON.parse(text);
    if(!(meta.pw && meta.pw.wct && meta.ct)) throw new Error("不是有效的 P0sswd 备份");
    await chrome.storage.local.set({ vault: text });
    init();
  }catch(err){ $("importErr").textContent = "导入失败：" + err.message; }
});

/* unlock */
$("unlockBtn").addEventListener("click", unlock);
$("pw").addEventListener("keydown", e=>{ if(e.key==="Enter") unlock(); });
async function unlock(){
  $("unlockErr").textContent = "解锁中…";
  try{
    const { vault } = await chrome.storage.local.get("vault");
    VAULT = await decryptVault(JSON.parse(vault), $("pw").value);
    $("pw").value = "";
    $("unlockErr").textContent = "";
    await renderList();
    show("vaultView");
  }catch(err){ $("unlockErr").textContent = "主密码错误。"; }
}

$("forget").addEventListener("click", async ()=>{
  await chrome.storage.local.remove("vault"); init();
});
$("lock").addEventListener("click", ()=>{ VAULT = null; init(); });
$("search").addEventListener("input", renderList);

/* ---------- list, filtered by current tab domain ---------- */
async function currentDomain(){
  try{
    const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
    return new URL(tab.url).hostname.replace(/^www\./, "");
  }catch(_){ return ""; }
}
function esc(s){ return (s||"").replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

async function renderList(){
  const dom = await currentDomain();
  $("domain").textContent = dom ? "当前网站：" + dom : "";
  const q = $("search").value.trim().toLowerCase();
  let rows = VAULT.entries.map((e,i)=>({e,i}));
  // entries matching current domain float to the top
  const score = e => {
    const u = (e.url||"").toLowerCase();
    if(dom && u.includes(dom)) return 0;
    if(dom && (e.title||"").toLowerCase().includes(dom.split(".")[0])) return 1;
    return 2;
  };
  rows = rows.filter(({e}) => !q || (e.title+e.username+e.url).toLowerCase().includes(q))
             .sort((a,b)=> score(a.e)-score(b.e) || a.e.title.localeCompare(b.e.title,'zh'));
  const list = $("list");
  if(!rows.length){ list.innerHTML = `<div class="empty">没有匹配的条目</div>`; return; }
  list.innerHTML = rows.map(({e,i}) =>
    `<div class="row">
       <div class="meta"><div class="t">${esc(e.title)}</div><div class="u">${esc(e.username||e.url||'')}</div></div>
       <button data-fill="${i}">填充</button>
       <button data-copy="${i}">复制</button>
     </div>`).join("");
  list.querySelectorAll("[data-fill]").forEach(b=> b.onclick = ()=> fill(+b.dataset.fill));
  list.querySelectorAll("[data-copy]").forEach(b=> b.onclick = ()=> copy(+b.dataset.copy));
}

async function copy(i){
  try{ await navigator.clipboard.writeText(VAULT.entries[i].password); }catch(_){}
}

/* ---------- autofill via scripting injection ---------- */
async function fill(i){
  const e = VAULT.entries[i];
  const [tab] = await chrome.tabs.query({active:true, currentWindow:true});
  await chrome.scripting.executeScript({
    target: { tabId: tab.id, allFrames: true },
    args: [e.username || "", e.password || ""],
    func: (user, pass) => {
      const set = (el, val) => {
        if(!el || !val) return false;
        el.focus();
        el.value = val;
        el.dispatchEvent(new Event("input", {bubbles:true}));
        el.dispatchEvent(new Event("change", {bubbles:true}));
        return true;
      };
      const pwEl = document.querySelector('input[type="password"]');
      const userEl = document.querySelector(
        'input[type="email"], input[autocomplete="username"], input[name*="user" i], input[name*="email" i], input[id*="user" i], input[id*="email" i], input[type="text"]');
      const a = set(userEl, user);
      const b = set(pwEl, pass);
      return a || b;
    }
  });
  window.close();
}

init();
