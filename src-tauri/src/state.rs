use crate::services::authz::AuthorizedPaths;
use crate::services::watcher::{DocWatcher, KnownFingerprints};
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::menu::CheckMenuItem;
use tauri::Wry;

#[derive(Default)]
pub struct AppState {
    pub authorized: AuthorizedPaths,
    pub known: KnownFingerprints,
    pub watcher: DocWatcher,
    pub launch_files: Mutex<Vec<PathBuf>>,
    /// "Ver > Mostrar barra de herramientas" check item (the only check mark left in the menus, spec 017).
    pub view_items: Mutex<Option<CheckMenuItem<Wry>>>,
}
