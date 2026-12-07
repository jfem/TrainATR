import { describe, expect, it } from "vitest";
import { canonicalJson, parseWeekFile, serializeWeekFile, WeekFileError } from "../src";
import { sampleWeek } from "./fixture";

describe("canonicalJson", () => {
  it("ordena las claves y omite undefined", () => {
    expect(canonicalJson({ b: 1, a: { d: undefined, c: [2, 1] } })).toBe('{"a":{"c":[2,1]},"b":1}');
  });
});

describe("archivo .atrw", () => {
  it("hace el viaje de ida y vuelta con resultados del móvil", async () => {
    const exported = await serializeWeekFile(sampleWeek());
    const onPhone = JSON.parse(exported);
    onPhone.results = {
      s1: { status: "done", actualDate: "2026-12-15", sessionRpe: 7, durationMin: 62, blocks: { b1: [{ load_kg: 80, reps: 6, rpe: 7 }] } },
      s2: { status: "skipped", skipReason: "Lluvia" },
    };
    onPhone.wellness = { "2026-12-15": { sleep: 4, fatigue: 2, soreness: 3, mood: 4 } };
    // Mover una sesión de día no toca el plan, solo actualDate.
    const back = await parseWeekFile(JSON.stringify(onPhone), { programId: "prg_jose_2026", weekId: "w01" });
    expect(back.results.s1?.blocks.b1?.[0]?.load_kg).toBe(80);
    expect(back.results.s2?.status).toBe("skipped");
  });

  it("detecta un plan modificado", async () => {
    const file = JSON.parse(await serializeWeekFile(sampleWeek()));
    file.plan.sessions[0].blocks[0].reps = 3;
    await expect(parseWeekFile(JSON.stringify(file))).rejects.toThrow(/planHash/);
  });

  it("rechaza otro programa u otra semana", async () => {
    const text = await serializeWeekFile(sampleWeek());
    await expect(parseWeekFile(text, { programId: "otro" })).rejects.toThrow(/otro programa/);
    await expect(parseWeekFile(text, { weekId: "w02" })).rejects.toThrow(/w02/);
  });

  it("rechaza resultados de sesiones o bloques inexistentes", async () => {
    const file = JSON.parse(await serializeWeekFile(sampleWeek()));
    file.results = { s9: { status: "done" }, s1: { status: "done", blocks: { b9: [] } } };
    const err = await parseWeekFile(JSON.stringify(file)).catch((e) => e);
    expect(err).toBeInstanceOf(WeekFileError);
    expect(err.issues.join("\n")).toMatch(/s9/);
    expect(err.issues.join("\n")).toMatch(/b9/);
  });

  it("rechaza versiones de formato desconocidas y JSON inválido", async () => {
    await expect(parseWeekFile('{"schemaVersion":99}')).rejects.toThrow(/Versión/);
    await expect(parseWeekFile("no es json")).rejects.toThrow(/JSON/);
  });
});
