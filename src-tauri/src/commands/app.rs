use crate::error::{AppError, AppResult, ErrorCode};
use crate::state::AppState;
use std::path::PathBuf;
use tauri::{AppHandle, State};

/// Called by the frontend once every pending change was resolved; quits the app.
#[tauri::command]
pub fn confirm_exit(app: AppHandle) {
    app.exit(0);
}

/// Syncs the "Ver > Mostrar barra de herramientas" check mark with the preferences.
#[tauri::command]
pub fn set_view_menu(state: State<'_, AppState>, toolbar: bool) {
    if let Some(t) = state.view_items.lock().unwrap().as_ref() {
        let _ = t.set_checked(toolbar);
    }
}

/// The only links the About dialog can open (spec 011 FR-005).
pub fn about_link(which: &str) -> Option<&'static str> {
    match which {
        "project" => Some("https://github.com/ferkiernan/mddesktop"),
        "library" => Some("https://github.com/ferkiernan/mdwysiwyg"),
        "author" => Some("https://github.com/ferkiernan"),
        _ => None,
    }
}

/// Opens one of the About links in the default browser.
#[tauri::command]
pub fn open_about_link(which: String) -> AppResult<()> {
    let url = about_link(&which).ok_or_else(|| AppError::new(ErrorCode::InvalidArgument, "enlace no permitido"))?;
    crate::platform::open_url(url).map_err(|e| AppError::new(ErrorCode::Io, e.to_string()))
}

#[cfg(test)]
mod about_tests {
    #[test]
    fn only_the_three_about_links_are_allowed() {
        assert_eq!(super::about_link("library"), Some("https://github.com/ferkiernan/mdwysiwyg"));
        assert!(super::about_link("https://evil.example").is_none());
        assert!(super::about_link("").is_none());
    }
}

/// Files passed on the command line of the first launch (already authorized). Drains the list.
#[tauri::command]
pub fn get_launch_files(state: State<'_, AppState>) -> Vec<PathBuf> {
    std::mem::take(&mut *state.launch_files.lock().unwrap())
}
