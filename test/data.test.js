import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBackup, parseBackup } from "../src/data/backup.js";
import { buildExample } from "../src/data/example.js";
import { groupExercises, kindOf } from "../src/data/exercises.js";
import { barTotal, platesPerSide } from "../src/data/plates.js";
import { displayToKg, kgToDisplay } from "../src/data/sessions.js";
import {
  estimateMax,
  getHistory,
  getRecords,
  getRepBests,
  getSessionTotals,
} from "../src/data/stats.js";
import { applyTemplate, TEMPLATES } from "../src/data/templates.js";

const session = (id, date, sets, exerciseId = "bench") => ({
  id,
  date,
  weekday: "mon",
  entries: [{ exerciseId, sets }],
});

test("plates: loads the fewest plates per side", () => {
  assert.deepEqual(platesPerSide(110, "kg", 20).plates, [25, 20]);
  assert.deepEqual(platesPerSide(62.5, "kg", 20).plates, [20, 1.25]);
  assert.deepEqual(platesPerSide(225, "lb", 45).plates, [45, 45]);
  assert.deepEqual(platesPerSide(20, "kg", 20), { plates: [], leftover: 0 });
  assert.deepEqual(platesPerSide(12, "kg", 20).plates, []);
  assert.deepEqual(platesPerSide(NaN, "kg", 20).plates, []);
});

test("plates: reports what it can't load, and totals round-trip", () => {
  assert.equal(platesPerSide(61, "kg", 20).leftover, 1);
  for (let kg = 20; kg <= 300; kg += 2.5) {
    assert.equal(barTotal(platesPerSide(kg, "kg", 20).plates, 20), kg);
  }
});

test("weights survive the kg and lb round trip", () => {
  assert.equal(kgToDisplay(61.25, "kg"), 61.25);
  for (const lb of [45, 135, 137.5, 225, 315, 402.5]) {
    const kg = Math.round(displayToKg(lb, "lb") * 100) / 100;
    assert.equal(kgToDisplay(kg, "lb"), lb);
  }
});

test("records: first session sets the mark, ties and warmups don't count", () => {
  const records = getRecords([
    session("c", "2026-01-03", [{ kg: 80, reps: 5 }]),
    session("a", "2026-01-01", [{ kg: 80, reps: 5 }]),
    session("d", "2026-01-04", [
      { kg: 80, reps: 6 },
      { kg: 200, reps: 1, warmup: true },
    ]),
  ]);
  assert.deepEqual([...records.keys()], ["d"]);
  assert.equal(records.get("d")[0].set.reps, 6);
  assert.equal(records.get("d")[0].previous.reps, 5);
});

test("records: the same lift under two ids shares one record", () => {
  const sessions = [
    session("a", "2026-01-01", [{ kg: 100, reps: 5 }], "x"),
    session("b", "2026-01-02", [{ kg: 90, reps: 5 }], "y"),
  ];
  assert.equal(getRecords(sessions, () => "bench").size, 0);
});

test("unilateral sets count per side", () => {
  const s = session("a", "2026-01-01", [
    { left: { kg: 10, reps: 8 }, right: { kg: 12, reps: 6 } },
  ]);
  assert.equal(getHistory([s], "bench")[0].kg, 12);
  assert.equal(getHistory([s], "bench", "left")[0].kg, 10);
  assert.deepEqual(getSessionTotals(s), { sets: 1, kg: 152 });
});

test("rep bests and one-rep max", () => {
  const bests = getRepBests(
    [
      session("a", "2026-01-01", [
        { kg: 80, reps: 5 },
        { kg: 90, reps: 3 },
      ]),
      session("b", "2026-01-05", [{ kg: 85, reps: 5 }]),
    ],
    ["bench"],
  );
  assert.deepEqual(
    bests.map((b) => [b.reps, b.kg]),
    [
      [3, 90],
      [5, 85],
    ],
  );
  assert.equal(estimateMax({ kg: 100, reps: 1 }), 100);
  assert.equal(Math.round(estimateMax({ kg: 100, reps: 6 })), 120);
  assert.equal(estimateMax({ kg: 100, reps: 20 }), null);
});

test("kind is guessed from the name until the user picks one", () => {
  assert.equal(kindOf({ name: "Back squat" }), "bar");
  assert.equal(kindOf({ name: "Dumbbell bench press" }), "stack");
  assert.equal(kindOf({ name: "Hack squat" }), "stack");
  assert.equal(kindOf({ name: "Leg press", loaded: "bar" }), "bar");
  assert.equal(kindOf({ name: "Pull-up", bodyweight: true }), "bodyweight");
});

test("duplicate exercises merge, the one in the split wins", () => {
  const split = { mon: { name: "Push", exerciseIds: ["b"] } };
  const [group] = groupExercises(
    [
      { id: "a", name: "bench  press" },
      { id: "b", name: "Bench press" },
    ],
    split,
  );
  assert.deepEqual(group.ids, ["a", "b"]);
  assert.equal(group.linkId, "b");
  assert.equal(group.name, "Bench press");
});

test("backup restores what it saved and rejects anything else", () => {
  const example = buildExample(new Date(2026, 5, 10));
  const text = buildBackup({ ...example, unit: "kg", bar: "standard" });
  assert.deepEqual(parseBackup(text).data.sessions, example.sessions);
  assert.ok(parseBackup("nope").error);
  assert.ok(parseBackup("null").error);
  assert.ok(parseBackup('{"sessions":[]}').error);
  const broken = JSON.parse(text);
  broken.sessions[0].entries[0].sets[0].kg = "heavy";
  assert.ok(parseBackup(JSON.stringify(broken)).error);
});

test("templates reuse exercises by name", () => {
  let n = 0;
  const { split, exercises } = applyTemplate(
    TEMPLATES[1],
    [{ id: "mine", name: "bench press" }],
    () => `new-${n++}`,
  );
  assert.equal(split.mon.exerciseIds[0], "mine");
  assert.equal(split.wed.name, "Rest");
  assert.equal(
    new Set(exercises.map((e) => e.name.toLowerCase())).size,
    exercises.length,
  );
});
