import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";

const state = { window: {} };
vm.createContext(state);
for (const file of ["data.js", "learning.js", "challenges.js"]) {
  const url = new URL(file, import.meta.url);
  vm.runInContext(readFileSync(url, "utf8"), state, { filename: file });
}
const ids = ["backend", "fde", "ai", "data", "platform", "security", "embedded"];
const data = state.window.FieldChallenges.paths;
const fixtureTerms = {
  backend: ["T-17", "request ID", "final owner"],
  fde: ["T1", "T2", "T3"],
  ai: ["12 IDs", "denominator", "refer"],
  data: ["day 1 = 2", "day 1 = 3", "day 2 = 1"],
  platform: ["100 ms", "110 ms", "200 ms"],
  security: ["grant", "denied", "audit"],
  embedded: ["t=299", "t=300", "340"]
};

test("each curriculum path has one immutable capstone rehearsal", () => {
  assert.deepEqual(Object.keys(data), ids);
  assert.deepEqual(Array.from(state.window.TRACKS, (t) => t.id), ids);
  assert.equal(Object.isFrozen(data), true);
  const tasks = Object.values(data);
  assert.equal(new Set(tasks.map(t => t.name)).size, ids.length);
  for (const task of tasks) {
    assert.ok(Object.isFrozen(task));
    assert.ok(Object.isFrozen(task.criteria));
    assert.ok(Object.isFrozen(task.review));
    assert.ok(Object.isFrozen(task.reference));
    assert.deepEqual(Object.keys(task), ["name", "brief", "deliverable", "criteria", "review", "reference"]);
    assert.ok(task.name.length > 14 && task.brief.length > 100 && task.deliverable.length > 55);
  }
});

test("every rehearsal has three distinct evidence criteria and two reflection prompts", () => {
  for (const [id, task] of Object.entries(data)) {
    assert.equal(task.criteria.length, 3, id);
    assert.equal(new Set(task.criteria).size, 3, id);
    for (const check of task.criteria) assert.ok(check.trim().length >= 75, id);
    assert.equal(task.review.length, 2, id);
    assert.ok(task.review.every(q => q.endsWith("?")), id);
    for (const term of fixtureTerms[id]) assert.ok(JSON.stringify(task).includes(term), id + ": " + term);
  }
});

test("each reference uses an exact primary-source link already associated with that path", () => {
  const allowed = new Set([
    "www.postgresql.org", "json-schema.org", "scikit-learn.org", "duckdb.org",
    "prometheus.io", "cheatsheetseries.owasp.org", "docs.zephyrproject.org"
  ]);
  for (const [id, task] of Object.entries(data)) {
    const url = new URL(task.reference.url);
    assert.equal(url.protocol, "https:", id);
    assert.ok(allowed.has(url.hostname), id);
    assert.ok(state.window.LEARNING[id].lessons.some(l => l.resource.url === task.reference.url), id);
    assert.ok(task.reference.title.length > 12, id);
  }
});
