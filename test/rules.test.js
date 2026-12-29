const test = require("node:test");
const assert = require("node:assert/strict");
const Cairn = require("../rules.js");

function play(steps) {
  let state = Cairn.start();
  for (const choice of steps) {
    const result = Cairn.choose(state, choice);
    assert.equal(result.ok, true, "step " + choice + " from " + JSON.stringify(state));
    state = result.state;
  }
  return state;
}

test("start is the shelf with five warmth", () => {
  assert.deepEqual(Cairn.start(), { chapter: 0, warmth: 5, flags: 0, ending: 0 });
});

test("the lamp is seen at the door", () => {
  const state = play([0, 1, 1, 2, 0]);
  assert.equal(state.chapter, 4);
  assert.equal(state.warmth, 1);
  assert.equal(state.flags, Cairn.LAMP);
  assert.equal(state.ending, Cairn.LODGE);
});

test("the rope wins by calling", () => {
  const state = play([1, 0, 1, 0, 0]);
  assert.equal(state.warmth, 2);
  assert.equal(state.flags, Cairn.ROPE + Cairn.CALLED);
  assert.equal(state.ending, Cairn.LODGE);
});

test("the rope wins by climbing", () => {
  const state = play([1, 0, 1, 1, 0]);
  assert.equal(state.warmth, 4);
  assert.equal(state.flags, Cairn.ROPE + Cairn.CACHE);
  assert.equal(state.ending, Cairn.LODGE);
});

test("the fish can outwait the night", () => {
  const state = play([2, 1, 0, 2, 1]);
  assert.equal(state.warmth, 1);
  assert.equal(state.flags, Cairn.FISH);
  assert.equal(state.ending, Cairn.LODGE);
});

test("jumping the cut ends the run", () => {
  const state = play([1, 2]);
  assert.equal(state.chapter, 1);
  assert.equal(state.warmth, 4);
  assert.equal(state.ending, Cairn.FELL);
});

test("poking the cave wakes it", () => {
  const state = play([1, 0, 2]);
  assert.equal(state.chapter, 2);
  assert.equal(state.ending, Cairn.WOKE);
});

test("rope and a quiet walk freeze at the door", () => {
  const state = play([1, 0, 1, 2, 1]);
  assert.equal(state.chapter, 4);
  assert.equal(state.warmth, 0);
  assert.equal(state.ending, Cairn.FROZEN);
});

test("a knock without a signal stays on the step", () => {
  const state = play([1, 0, 1, 2, 0]);
  assert.equal(state.chapter, 4);
  assert.equal(state.warmth, 1);
  assert.equal(state.ending, 0);
});

test("the rope cross needs the rope", () => {
  const state = Cairn.choose(play([0]), 0);
  assert.equal(state.ok, false);
  assert.equal(state.error, "need");
});

test("the fish needs the fish", () => {
  const state = Cairn.choose(play([1, 0]), 0);
  assert.equal(state.ok, false);
  assert.equal(state.error, "need");
});

test("a fourth thing is not in the crate", () => {
  const state = Cairn.choose(Cairn.start(), 3);
  assert.equal(state.ok, false);
  assert.equal(state.error, "bad");
});

test("a finished trail rejects another step", () => {
  const state = Cairn.choose(play([1, 2]), 0);
  assert.equal(state.ok, false);
  assert.equal(state.error, "done");
});
