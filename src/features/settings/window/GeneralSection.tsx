// Configuración > General (spec 017): every change is saved and applied at once.
import { useEffect, useState, type ReactNode } from "react";
import { useDocuments } from "../../documents/store";
import { DEFAULT_NAME_TEMPLATE, nextName, templateProblem } from "../../documents/newName";
import { useStyleCatalog } from "../../themes/catalog";
import { setEditorStyle } from "../appearance";
import { EDITOR_STYLES } from "../editorStyles";
import { useSettings } from "../store";
import { ZOOM_MAX, ZOOM_MIN, percent, setContentZoom } from "../zoom";

const update = (p: Parameters<ReturnType<typeof useSettings.getState>["update"]>[0]) => void useSettings.getState().update(p);

function Row({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="settings-row">
      <span className="settings-label">{label}</span>
      <div className="settings-control">
        {children}
        {hint}
      </div>
    </div>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange(v: boolean): void }) {
  return (
    <label className="settings-check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Spec 019: template for the names of new documents, with a live example and the reason it cannot be used. */
function NameTemplate() {
  const saved = useSettings((s) => s.prefs.newDocNameTemplate);
  const [text, setText] = useState(saved);
  const docs = useDocuments((s) => s.docs);
  const issued = useDocuments((s) => s.issued);
  // the example follows the clock (time in the template)
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const problem = templateProblem(text, now);
  const example = problem ? null : nextName(text, now, [...issued, ...Object.values(docs).map((d) => d.fileName)]);
  const change = (v: string) => {
    setText(v);
    if (!templateProblem(v)) update({ newDocNameTemplate: v });
  };
  return (
    <Row
      label="Nombre de los documentos nuevos"
      hint={
        <>
          {problem ? (
            <p className="settings-error" role="alert">
              {problem}
            </p>
          ) : (
            <p className="settings-example" aria-live="polite">
              Próximo: <strong>{example}</strong>
            </p>
          )}
          <p className="settings-help">
            {"{N}"} número (001, 002… obligatorio) · {"{fecha:AAAA-MM-DD}"} fecha (AAAA, AA, MM, DD) · {"{hora:hh-mm}"} hora (hh, mm, ss). Con la fecha en la plantilla, la numeración empieza de nuevo cada día.
          </p>
        </>
      }
    >
      <div className="settings-inline">
        <input type="text" aria-label="Plantilla del nombre" aria-invalid={!!problem} maxLength={200} value={text} onChange={(e) => change(e.target.value)} />
        <button type="button" onClick={() => change(DEFAULT_NAME_TEMPLATE)} disabled={text === DEFAULT_NAME_TEMPLATE}>
          Restablecer
        </button>
      </div>
    </Row>
  );
}

export function GeneralSection() {
  const p = useSettings((s) => s.prefs);
  const custom = useStyleCatalog((s) => s.custom);
  const styles = [...EDITOR_STYLES.map((s) => ({ id: s.id, label: s.label })), ...custom.map((s) => ({ id: s.id, label: s.label }))];
  return (
    <section className="settings-general" aria-labelledby="settings-general-title">
      <h3 id="settings-general-title">General</h3>
      <Row label="Estilo del editor">
        <select aria-label="Estilo del editor" value={p.editorStyle} onChange={(e) => void setEditorStyle(e.target.value)}>
          {styles.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </Row>
      <Row label="Editor">
        <Check label="Historial de versiones" checked={p.editorHistory} onChange={(v) => update({ editorHistory: v })} />
        <Check label="Desactivar corrector ortográfico" checked={p.spellcheckDisabled} onChange={(v) => update({ spellcheckDisabled: v })} />
      </Row>
      <Row label="Ventana">
        <Check label="Mostrar barra de herramientas" checked={p.editorToolbarVisible} onChange={(v) => update({ editorToolbarVisible: v })} />
        <Check label="Mostrar barra de estado" checked={p.statusBarVisible} onChange={(v) => update({ statusBarVisible: v })} />
      </Row>
      <Row label="Zoom del contenido">
        <div className="settings-inline">
          <input
            type="range"
            aria-label="Zoom del contenido"
            min={ZOOM_MIN * 100}
            max={ZOOM_MAX * 100}
            step={5}
            value={Math.round(p.contentZoom * 100)}
            aria-valuetext={percent(p.contentZoom)}
            onChange={(e) => void setContentZoom(Number(e.target.value) / 100)}
          />
          <span className="settings-value">{percent(p.contentZoom)}</span>
          <button type="button" onClick={() => void setContentZoom(1)} disabled={p.contentZoom === 1}>
            100 %
          </button>
        </div>
      </Row>
      <Row label="Margen del contenido" hint={<p className="settings-help">Espacio a los lados del texto, sumando ambos lados. No cambia las exportaciones.</p>}>
        <div className="settings-inline">
          <input
            type="range"
            aria-label="Margen del contenido"
            min={0}
            max={50}
            step={1}
            value={p.contentMargin}
            aria-valuetext={`${p.contentMargin} %`}
            onChange={(e) => update({ contentMargin: Number(e.target.value) })}
          />
          <span className="settings-value">{p.contentMargin} %</span>
          <button type="button" onClick={() => update({ contentMargin: 0 })} disabled={p.contentMargin === 0}>
            0 %
          </button>
        </div>
      </Row>
      <NameTemplate />
    </section>
  );
}
