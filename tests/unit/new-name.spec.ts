// Spec 019: names of new documents from a template; spec 018: numbering after restored names.
import { beforeEach, describe, expect, it } from "vitest";
import { formatDate, formatTime, nextName, templateProblem } from "../../src/features/documents/newName";
import { useDocuments } from "../../src/features/documents/store";
import { DEFAULT_PREFS, useSettings } from "../../src/features/settings/store";

const at = new Date(2026, 11, 6, 9, 5, 7); // 2026-12-06 09:05:07

describe("name template (spec 019)", () => {
  it("default gives 'Sin título 001' and the number grows past 999", () => {
    expect(nextName("Sin título {N}", at, [])).toBe("Sin título 001");
    expect(nextName("Sin título {N}", at, ["Sin título 041", "otro.md"])).toBe("Sin título 042");
    expect(nextName("Sin título {N}", at, ["Sin título 999"])).toBe("Sin título 1000");
  });

  it("mixes text, date, time and number in any order and format", () => {
    expect(nextName("NN_{N}", at, [])).toBe("NN_001");
    expect(nextName("{fecha:AAAA-MM-DD}_{hora:hh.mm}_{N}", at, [])).toBe("2026-12-06_09.05_001");
    expect(nextName("{N} - nota {fecha:DD-MM-AA}", at, [])).toBe("001 - nota 06-12-26");
    expect(formatDate("YYYYMMDD", at)).toBe("20261206");
    expect(formatTime("HH:mm:ss", at)).toBe("09:05:07");
  });

  it("numbers per prefix and restarts each day when the date is part of the name", () => {
    const used = ["A_005", "B_009", "2026-12-05 003"];
    expect(nextName("A_{N}", at, used)).toBe("A_006");
    expect(nextName("C_{N}", at, used)).toBe("C_001");
    expect(nextName("{fecha:AAAA-MM-DD} {N}", at, used)).toBe("2026-12-06 001");
    expect(nextName("{fecha:AAAA-MM-DD} {N}", at, [...used, "2026-12-06 001"])).toBe("2026-12-06 002");
  });

  it("rejects templates without the number, with forbidden characters or too long; falls back to the default", () => {
    expect(templateProblem("Sin título")).toMatch(/debe incluir el número/);
    expect(templateProblem("{N}{N}")).toMatch(/una sola vez/);
    expect(templateProblem("a/b {N}")).toMatch(/carácter \//);
    expect(templateProblem("{fecha:DD/MM} {N}")).toMatch(/carácter \//);
    expect(templateProblem(`${"x".repeat(98)}{N}`)).toMatch(/100 caracteres/);
    expect(templateProblem("Nota {N}")).toBeNull();
    expect(nextName("sin numero", at, [])).toBe("Sin título 001");
  });
});

describe("new documents use the template from Configuración", () => {
  beforeEach(() => {
    useDocuments.setState({ docs: {}, order: [], activeId: null, issued: [] });
    useSettings.setState({ prefs: { ...DEFAULT_PREFS } });
  });

  it("names new documents from the saved template and does not reuse a number in the session", () => {
    const s = useDocuments.getState();
    const a = s.newDocument();
    expect(useDocuments.getState().docs[a].fileName).toBe("Sin título 001");
    useSettings.setState({ prefs: { ...DEFAULT_PREFS, newDocNameTemplate: "NN_{N}" } });
    const b = useDocuments.getState().newDocument();
    const c = useDocuments.getState().newDocument();
    expect([b, c].map((id) => useDocuments.getState().docs[id].fileName)).toEqual(["NN_001", "NN_002"]);
    useDocuments.getState().close(c);
    const d = useDocuments.getState().newDocument();
    expect(useDocuments.getState().docs[d].fileName).toBe("NN_003");
  });
});
