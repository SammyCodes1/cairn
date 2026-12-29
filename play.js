(function () {
  var SAVE = "cairn-trail-v1";
  var scenes = [
    {
      key: "shelf",
      title: "The shelf",
      body: "A crate sits under a drift. Inside it: a lamp, a coil of rope, and a fish frozen in paper. The lodge is still a rumor past the ridge.",
      choices: ["Take the lamp", "Take the rope", "Take the fish"],
    },
    {
      key: "cut",
      title: "The cut",
      body: "The path stops at a black cut in the ice. A pale cairn stands on the far side. The long way follows the rim and spends a point of warmth.",
      choices: ["Cross on the rope", "Walk the long rim", "Jump the cut"],
    },
    {
      key: "cave",
      title: "The cave",
      body: "Something large is breathing behind a curtain of ice. The path runs along its shoulder. The fish would keep it busy. A quiet step spends warmth. A touch spends the night.",
      choices: ["Leave the fish", "Sneak past", "Touch the ice"],
    },
    {
      key: "mast",
      title: "The mast",
      body: "A radio mast ticks in the wind. A tin cache is lashed halfway up. Each of these spends a point of warmth. The cache gives two back, if you reach it.",
      choices: ["Call the lodge", "Climb for the cache", "Keep walking"],
    },
    {
      key: "door",
      title: "The door",
      body: "The lodge door is shut. Snow has covered the step. They open for a lamp, a call, or the cache tin. Otherwise a knock only spends warmth, and dawn costs two.",
      choices: ["Knock", "Wait for dawn"],
    },
  ];

  var endings = {
    1: {
      scene: "lodge",
      title: "The lodge",
      body: "The door opens on yellow light. Someone takes the satchel. You made the ridge.",
    },
    2: {
      scene: "frozen",
      title: "Whiteout",
      body: "The warmth goes out of your hands. The snow keeps your shape until morning.",
    },
    3: {
      scene: "fell",
      title: "The cut",
      body: "The gap takes the satchel first, then you. The cairn on the far side stays unstacked.",
    },
    4: {
      scene: "woke",
      title: "The cave",
      body: "It was not asleep. The cave forgets the path behind you.",
    },
  };

  var needCopy = {
    1: "The rope is still in the crate.",
    2: "The fish is still in the crate.",
  };

  var sky = document.getElementById("sky");
  var where = document.getElementById("where");
  var titleBlock = document.getElementById("title-block");
  var play = document.getElementById("play");
  var map = document.getElementById("map");
  var warmth = document.getElementById("warmth");
  var carry = document.getElementById("carry");
  var heading = document.getElementById("heading");
  var prose = document.getElementById("prose");
  var note = document.getElementById("note");
  var choices = document.getElementById("choices");
  var again = document.getElementById("again");
  var state = null;

  function render() {
    if (!state) {
      sky.dataset.scene = "title";
      where.textContent = "The ridge";
      titleBlock.hidden = false;
      play.hidden = true;
      again.hidden = true;
      return;
    }
    titleBlock.hidden = true;
    play.hidden = false;
    again.hidden = false;
    var ended = endings[state.ending];
    var scene = ended || scenes[state.chapter];
    sky.dataset.scene = scene.scene || scene.key;
    where.textContent = ended ? "Morning" : Cairn.PLACES[state.chapter];
    heading.textContent = scene.title;
    prose.textContent = scene.body;
    warmth.textContent = "Warmth " + state.warmth + " / 5";
    var item = Cairn.carried(state.flags);
    var extra = "";
    if (state.flags & Cairn.CALLED) extra = " · lodge called";
    if (state.flags & Cairn.CACHE) extra = " · cache taken";
    carry.textContent = item ? "Carrying the " + item + extra : extra.replace(" · ", "");
    map.innerHTML = "";
    Cairn.PLACES.forEach(function (name, index) {
      var li = document.createElement("li");
      li.textContent = name;
      if (index === state.chapter) li.className = "on";
      else if (index < state.chapter) li.className = "done";
      map.appendChild(li);
    });
    choices.innerHTML = "";
    if (ended) return;
    scene.choices.forEach(function (label, index) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.innerHTML = "<kbd>" + (index + 1) + "</kbd>" + label;
      button.addEventListener("click", function () { act(index); });
      choices.appendChild(button);
    });
  }

  function act(choice) {
    var result = Cairn.choose(state, choice);
    if (!result.ok) {
      note.textContent = result.error === "need"
        ? (needCopy[state.chapter] || "You don't have it.")
        : "That step is closed.";
      return;
    }
    note.textContent = "";
    state = result.state;
    save();
    render();
  }

  function save() {
    localStorage.setItem(SAVE, JSON.stringify(state));
  }

  function begin() {
    state = Cairn.start();
    note.textContent = "";
    save();
    render();
  }

  document.getElementById("begin").addEventListener("click", begin);
  again.addEventListener("click", function () {
    localStorage.removeItem(SAVE);
    state = null;
    note.textContent = "";
    render();
  });

  document.addEventListener("keydown", function (event) {
    if (!state || state.ending || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "1" || event.key === "2" || event.key === "3") {
      act(Number(event.key) - 1);
    }
  });

  try {
    var saved = JSON.parse(localStorage.getItem(SAVE) || "null");
    if (saved && typeof saved.chapter === "number" && typeof saved.warmth === "number") {
      state = saved;
    }
  } catch (error) {
    state = null;
  }
  var chain = document.getElementById("chain");
  if (chain && typeof CAIRN_CHAIN === "object") {
    var pkg = CAIRN_CHAIN.packageId;
    var shortPkg = pkg.slice(0, 8) + "…" + pkg.slice(-6);
    chain.innerHTML = 'Testnet package <a href="https://suiscan.xyz/testnet/object/' + pkg + '">' + shortPkg + "</a>. Three finished trails are on chain.";
  }
  render();
})();
