// Names of new documents (spec 019) and their numbering (specs 018, 019).
// Template: free text plus {N} (number, required), {fecha:FORMAT} and {hora:FORMAT} in any order.
// Date tokens: AAAA (or YYYY), AA (YY), MM, DD. Time tokens: hh (or HH), mm, ss. Anything else is kept as is.

export const DEFAULT_NAME_TEMPLATE = "Sin título {N}";
export const MAX_NAME_LENGTH = 100;
/** Characters Windows does not allow in file names (the name is proposed by "Guardar como"). */
const FORBIDDEN = /[\\/:*?"<>|]/;

type Part = { kind: "text"; text: string } | { kind: "date"; format: string } | { kind: "time"; format: string } | { kind: "n" };

const TOKEN = /\{(N|fecha:[^{}]*|hora:[^{}]*)\}/g;

export function parseTemplate(template: string): Part[] {
  const parts: Part[] = [];
  let last = 0;
  for (const m of template.matchAll(TOKEN)) {
    if (m.index! > last) parts.push({ kind: "text", text: template.slice(last, m.index) });
    const t = m[1];
    if (t === "N") parts.push({ kind: "n" });
    else if (t.startsWith("fecha:")) parts.push({ kind: "date", format: t.slice(6) });
    else parts.push({ kind: "time", format: t.slice(5) });
    last = m.index! + m[0].length;
  }
  if (last < template.length) parts.push({ kind: "text", text: template.slice(last) });
  return parts;
}

const pad = (v: number, n = 2) => String(v).padStart(n, "0");

export function formatDate(format: string, d: Date): string {
  return format.replace(/AAAA|YYYY|AA|YY|MM|DD/g, (t) =>
    t === "AAAA" || t === "YYYY" ? String(d.getFullYear()) : t === "AA" || t === "YY" ? pad(d.getFullYear() % 100) : t === "MM" ? pad(d.getMonth() + 1) : pad(d.getDate()),
  );
}

export function formatTime(format: string, d: Date): string {
  return format.replace(/hh|HH|mm|ss/g, (t) => (t === "mm" ? pad(d.getMinutes()) : t === "ss" ? pad(d.getSeconds()) : pad(d.getHours())));
}

/** The name around the number: everything before it and after it, with date and time resolved. */
function frame(template: string, now: Date): { before: string; after: string } {
  let before = "";
  let after = "";
  let seen = false;
  for (const p of parseTemplate(template)) {
    if (p.kind === "n") {
      seen = true;
      continue;
    }
    const text = p.kind === "text" ? p.text : p.kind === "date" ? formatDate(p.format, now) : formatTime(p.format, now);
    if (seen) after += text;
    else before += text;
  }
  return { before, after };
}

/** Number with at least 3 digits; grows on its own past 999 (spec 019 FR-003). */
export const formatNumber = (n: number) => String(n).padStart(3, "0");

/** Why a template cannot be used, or null when it is fine (spec 019 FR-006). */
export function templateProblem(template: string, now = new Date()): string | null {
  const count = parseTemplate(template).filter((p) => p.kind === "n").length;
  if (count === 0) return "La plantilla debe incluir el número";
  if (count > 1) return "La plantilla debe incluir el número una sola vez";
  const { before, after } = frame(template, now);
  const sample = `${before}${formatNumber(1)}${after}`;
  const bad = sample.match(FORBIDDEN);
  if (bad) return `El nombre no puede contener el carácter ${bad[0]}`;
  if (sample.length > MAX_NAME_LENGTH) return `El nombre no puede pasar de ${MAX_NAME_LENGTH} caracteres`;
  if (!sample.trim()) return "El nombre no puede quedar vacío";
  return null;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Next free name for `template` at `now`: the number follows the highest one in use among `used` names with
 * the same text around the number (so each prefix, and each day when the date is part of it, counts apart).
 */
export function nextName(template: string, now: Date, used: Iterable<string>): string {
  const t = templateProblem(template, now) ? DEFAULT_NAME_TEMPLATE : template;
  const { before, after } = frame(t, now);
  const re = new RegExp(`^${escape(before)}(\\d+)${escape(after)}$`);
  let max = 0;
  for (const name of used) {
    const m = re.exec(name);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${before}${formatNumber(max + 1)}${after}`;
}
