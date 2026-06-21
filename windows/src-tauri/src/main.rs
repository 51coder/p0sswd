// P0sswd Windows client — thin Tauri shell around the local web app.
// No backend logic; all crypto happens in the embedded web app, same as the
// browser version. Hides the console window in release builds.
#![cfg_attr(all(not(debug_assertions), target_os = "windows"), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("error while running P0sswd");
}
