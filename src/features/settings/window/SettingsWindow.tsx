// Configuración window (spec 017): one place for the app settings, with a section list on the left.
// General applies each change at once; Temas keeps its own Aplicar and asks about unapplied changes.
import { lazy, Suspense, useEffect, useRef } from "react";
import { closeSettings, useSettingsWindow, type SettingsSection } from "./store";
import { GeneralSection } from "./GeneralSection";

const ThemesPanel = lazy(() => import("../../themes/ThemesPanel"));

const SECTIONS: [SettingsSection, string][] = [
  ["general", "General"],
  ["temas", "Temas"],
];

export default function SettingsWindow() {
  const section = useSettingsWindow((s) => s.section);
  /** The Temas section's "Cambios sin aplicar" check (null while it is not shown). */
  const leave = useRef<(() => Promise<boolean>) | null>(null);

  const canLeave = async () => (leave.current ? leave.current() : true);
  const go = async (to: SettingsSection) => {
    if (to !== section && (await canLeave())) useSettingsWindow.setState({ section: to });
  };
  const close = async () => {
    if (await canLeave()) closeSettings();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector(".dialog")) {
        e.preventDefault();
        e.stopPropagation();
        void close();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  return (
    <div className="dialog-backdrop">
      <div className="settings-window" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <h2 id="settings-title" className="sr-only">Configuración</h2>
        <div className="settings-layout">
          <nav className="settings-nav" aria-label="Secciones">
            <div className="settings-nav-title" aria-hidden="true">Configuración</div>
            <ul role="tablist" aria-orientation="vertical">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <button type="button" role="tab" aria-selected={id === section} className={id === section ? "selected" : ""} onClick={() => void go(id)}>
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="settings-content" role="tabpanel">
            {section === "general" ? (
              <GeneralSection />
            ) : (
              <Suspense fallback={null}>
                <ThemesPanel leaveRef={leave} />
              </Suspense>
            )}
          </div>
        </div>
        <div className="dialog-actions settings-actions">
          <button type="button" onClick={() => void close()}>
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
