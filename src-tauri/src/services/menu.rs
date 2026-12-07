//! Native menu. Items only emit `menu://action`; the frontend decides what to do.
//! No accelerators are registered here: the frontend shortcut manager owns every key
//! binding (one place, Ctrl/Cmd mapping, no double firing, no clash with the editor).
//! Shortcut hints are shown in the labels after a tab, which Windows renders right-aligned.

use crate::state::AppState;
use serde_json::json;
use tauri::menu::{CheckMenuItemBuilder, MenuBuilder, MenuItemBuilder, SubmenuBuilder};
use tauri::{App, Emitter, Manager};

pub fn setup(app: &mut App) -> tauri::Result<()> {
    let item = |id: &str, text: &str| MenuItemBuilder::with_id(id, text).build(app);

    let export = SubmenuBuilder::new(app, "Exportar")
        .item(&item("export.html", "Página web (.html)…")?)
        .item(&item("export.pdf", "PDF (.pdf)…")?)
        .item(&item("export.docx", "Word (.docx)…")?)
        .item(&item("export.odt", "OpenDocument (.odt)…")?)
        .build()?;

    let file = SubmenuBuilder::new(app, "Archivo")
        .item(&item("file.new", "Nuevo\tCtrl+N")?)
        .item(&item("file.open", "Abrir…\tCtrl+O")?)
        .separator()
        .item(&item("file.save", "Guardar\tCtrl+S")?)
        .item(&item("file.saveAs", "Guardar como…\tCtrl+Shift+S")?)
        .item(&export)
        .separator()
        .item(&item("file.close", "Cerrar documento\tCtrl+W")?)
        .item(&item("file.closeAll", "Cerrar todos")?)
        .separator()
        .item(&item("file.exit", "Salir")?)
        .build()?;

    let edit = SubmenuBuilder::new(app, "Edición")
        .item(&item("edit.undo", "Deshacer\tCtrl+Z")?)
        .item(&item("edit.redo", "Rehacer\tCtrl+Y")?)
        .separator()
        .item(&item("edit.cut", "Cortar\tCtrl+X")?)
        .item(&item("edit.copy", "Copiar\tCtrl+C")?)
        .item(&item("edit.paste", "Pegar\tCtrl+V")?)
        .item(&item("edit.selectAll", "Seleccionar todo\tCtrl+A")?)
        .build()?;

    // on by default (spec 003); the frontend keeps the mark in sync (set_view_menu)
    let toolbar = CheckMenuItemBuilder::with_id("view.toggleToolbar", "Mostrar barra de herramientas").checked(true).build(app)?;

    let view = SubmenuBuilder::new(app, "Ver")
        .item(&item("view.toggleTheme", "Alternar estilo claro/oscuro")?)
        .separator()
        .item(&item("view.zoomIn", "Acercar contenido\tCtrl++")?)
        .item(&item("view.zoomOut", "Alejar contenido\tCtrl+-")?)
        .item(&item("view.zoomReset", "Tamaño normal del contenido\tCtrl+0")?)
        .separator()
        .item(&item("view.toggleStatusBar", "Mostrar/ocultar barra de estado")?)
        .item(&toolbar)
        .build()?;

    // spec 017: every setting lives in the Configuración window (General, Temas)
    let settings = SubmenuBuilder::new(app, "Configuración")
        .item(&item("settings.open", "Configuración…\tCtrl+,")?)
        .build()?;
    *app.state::<AppState>().view_items.lock().unwrap() = Some(toolbar.clone());

    let help = SubmenuBuilder::new(app, "Ayuda")
        .item(&item("help.about", "Acerca de MD Desktop…")?)
        .build()?;

    let menu = MenuBuilder::new(app)
        .item(&file)
        .item(&edit)
        .item(&view)
        .item(&settings)
        .item(&help)
        .build()?;
    app.set_menu(menu)?;
    app.on_menu_event(|app, event| {
        let _ = app.emit("menu://action", json!({ "id": event.id().as_ref() }));
    });
    Ok(())
}
