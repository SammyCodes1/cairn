(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Cairn = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var LAMP = 1;
  var ROPE = 2;
  var FISH = 4;
  var CACHE = 8;
  var CALLED = 16;
  var LODGE = 1;
  var FROZEN = 2;
  var FELL = 3;
  var WOKE = 4;

  var PLACES = ["Shelf", "Cut", "Cave", "Mast", "Door"];

  function start() {
    return { chapter: 0, warmth: 5, flags: 0, ending: 0 };
  }

  function has(flags, bit) {
    return (flags & bit) === bit;
  }

  function seen(flags) {
    return has(flags, LAMP) || has(flags, CALLED) || has(flags, CACHE);
  }

  function lose(state, cost) {
    if (state.warmth <= cost) {
      state.warmth = 0;
      state.ending = FROZEN;
      return true;
    }
    state.warmth -= cost;
    return false;
  }

  function choose(state, choice) {
    if (state.ending !== 0) return { ok: false, error: "done" };
    var next = {
      chapter: state.chapter,
      warmth: state.warmth,
      flags: state.flags,
      ending: state.ending,
    };
    var chapter = next.chapter;
    if (chapter === 0) {
      if (choice > 2) return { ok: false, error: "bad" };
      next.flags = choice === 0 ? LAMP : choice === 1 ? ROPE : FISH;
      next.warmth -= 1;
      next.chapter = 1;
    } else if (chapter === 1) {
      if (choice === 0) {
        if (!has(next.flags, ROPE)) return { ok: false, error: "need" };
        next.chapter = 2;
      } else if (choice === 1) {
        if (!lose(next, 1)) next.chapter = 2;
      } else if (choice === 2) {
        next.ending = FELL;
      } else return { ok: false, error: "bad" };
    } else if (chapter === 2) {
      if (choice === 0) {
        if (!has(next.flags, FISH)) return { ok: false, error: "need" };
        if (next.warmth < 5) next.warmth += 1;
        next.chapter = 3;
      } else if (choice === 1) {
        if (!lose(next, 1)) next.chapter = 3;
      } else if (choice === 2) {
        next.ending = WOKE;
      } else return { ok: false, error: "bad" };
    } else if (chapter === 3) {
      if (choice === 0) {
        if (!lose(next, 1)) {
          next.flags |= CALLED;
          next.chapter = 4;
        }
      } else if (choice === 1) {
        if (!lose(next, 1)) {
          next.warmth = Math.min(5, next.warmth + 2);
          next.flags |= CACHE;
          next.chapter = 4;
        }
      } else if (choice === 2) {
        if (!lose(next, 1)) next.chapter = 4;
      } else return { ok: false, error: "bad" };
    } else if (chapter === 4) {
      if (choice === 0) {
        if (seen(next.flags)) next.ending = LODGE;
        else lose(next, 1);
      } else if (choice === 1) {
        if (!lose(next, 2)) next.ending = LODGE;
      } else return { ok: false, error: "bad" };
    } else return { ok: false, error: "bad" };
    return { ok: true, state: next };
  }

  function carried(flags) {
    if (has(flags, LAMP)) return "lamp";
    if (has(flags, ROPE)) return "rope";
    if (has(flags, FISH)) return "fish";
    return "";
  }

  return {
    LAMP: LAMP,
    ROPE: ROPE,
    FISH: FISH,
    CACHE: CACHE,
    CALLED: CALLED,
    LODGE: LODGE,
    FROZEN: FROZEN,
    FELL: FELL,
    WOKE: WOKE,
    PLACES: PLACES,
    start: start,
    choose: choose,
    carried: carried,
    seen: seen,
  };
});
