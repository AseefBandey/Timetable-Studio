// Unit tests for the scheduler (src/js/01-planner.js).
// The source files are classic browser scripts, so we load them into a Node `vm` sandbox.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const ctx = vm.createContext({ console });
for (const f of ["00-core", "01-planner"]) {
  const file = new URL(`../src/js/${f}.js`, import.meta.url);
  vm.runInContext(readFileSync(file, "utf8"), ctx, { filename: f });
}

/** Fresh settings object, optionally overridden. */
const settings = (over = {}) => Object.assign(JSON.parse(JSON.stringify(ctx.DEF)), over);
/** Run the planner and return plain data (avoids cross-realm prototype issues). */
const plan = (s, seed = 0, pins = []) => JSON.parse(JSON.stringify(ctx.plan(s, seed, pins)));
const mins = (q) => q.e - q.s;
const overlaps = (list) =>
  list.some((a) => list.some((b) => a !== b && a.d === b.d && a.s < b.e && a.e > b.s));

const subs = (...a) => a.map(([n, h, p = 2, u = "w"]) => ({ n, h, p, u }));

test("sessions never overlap each other", () => {
  const r = plan(settings({ subs: subs(["Maths", 6, 3], ["Biology", 5], ["History", 4, 1]) }));
  assert.ok(r.out.length > 0);
  assert.equal(overlaps(r.out), false);
});

test("sessions never overlap fixed commitments", () => {
  const s = settings({
    subs: subs(["Maths", 8]),
    com: [{ t: "Classes", d: "wk", s: "09:00", e: "15:00" }],
  });
  const r = plan(s);
  for (const q of r.out.filter((x) => x.d < 5)) {
    assert.ok(q.e <= 540 || q.s >= 900, `session ${q.s}-${q.e} hits classes`);
  }
});

test("weekdays only: nothing is placed on Saturday or Sunday", () => {
  const r = plan(settings({ wkend: false, subs: subs(["Maths", 10]) }));
  assert.ok(r.out.every((q) => q.d < 5));
  assert.equal(r.D, 5);
});

test("the daily study limit is respected", () => {
  const r = plan(settings({ cap: 3, subs: subs(["A", 10], ["B", 10]) }));
  for (let d = 0; d < 7; d++) {
    const total = r.out.filter((q) => q.d === d).reduce((a, q) => a + mins(q), 0);
    assert.ok(total <= 180, `day ${d} has ${total} minutes`);
  }
});

test("an unfittable workload is reported as left over, not silently dropped", () => {
  const r = plan(settings({ from: "09:00", to: "10:00", wkend: false, subs: subs(["A", 40]) }));
  assert.ok(r.left > 0);
});

test("study every day gives each day a session when hours allow", () => {
  const r = plan(settings({ every: true, subs: subs(["Maths", 7], ["Biology", 7]) }));
  for (let d = 0; d < 7; d++)
    assert.ok(
      r.out.some((q) => q.d === d),
      `day ${d} is empty`,
    );
});

test("hours per day: one session on every active day", () => {
  const r = plan(settings({ wkend: false, subs: subs(["Reading", 1, 2, "d"]) }));
  assert.equal(r.out.length, 5);
  assert.ok(r.out.every((q) => mins(q) === 60));
});

test("sequence by list order puts subjects in the user's order within a day", () => {
  const s = settings({
    seq: "order",
    subs: subs(["Biology", 7, 1], ["History", 7, 2], ["Maths", 7, 3]),
    com: [],
  });
  const r = plan(s);
  const order = ["Biology", "History", "Maths"];
  for (let d = 0; d < 7; d++) {
    const day = r.out.filter((q) => q.d === d).sort((a, b) => a.s - b.s);
    const idx = day.map((q) => order.indexOf(q.n));
    assert.deepEqual(
      idx,
      [...idx].sort((a, b) => a - b),
      `day ${d} breaks the sequence`,
    );
  }
});

test("pinned (hand-edited) sessions are kept and count toward the subject's hours", () => {
  const s = settings({ subs: subs(["Maths", 3]), com: [] });
  const pin = { id: 1, d: 6, s: 600, e: 720, i: 0, n: "Maths", pin: true, done: false };
  const r = plan(s, 0, [pin]);
  assert.ok(r.out.some((q) => q.d === 6 && q.s === 600 && q.e === 720));
  const total = r.out.filter((q) => q.n === "Maths").reduce((a, q) => a + mins(q), 0);
  assert.ok(total <= 180 + 5, `placed ${total} min for a 3 h target`);
});

test("different seeds give different arrangements but still no overlaps", () => {
  const s = settings({ subs: subs(["Maths", 4], ["Biology", 3], ["History", 2]) });
  const a = plan(s, 0);
  const b = plan(s, 3);
  assert.equal(overlaps(a.out) || overlaps(b.out), false);
  assert.notDeepEqual(
    a.out.map((q) => [q.d, q.s, q.n]),
    b.out.map((q) => [q.d, q.s, q.n]),
  );
});

test("time helpers round-trip", () => {
  assert.equal(ctx.m("09:30"), 570);
  assert.equal(ctx.f(570), "09:30");
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.daysOf("wk"))), [0, 1, 2, 3, 4]);
});
