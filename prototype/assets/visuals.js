/* Teaching visuals: one small diagram per class and topic, and a few that a
   learner can step through. No dependencies, no network, no raw colour —
   everything is styled from tokens.css in app.css. */
(function () {
  "use strict";

  function el(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
  }

  function button(label, className) {
    var node = el("button", className || "btn btn-secondary btn-sm", label);
    node.type = "button";
    return node;
  }

  function makeFigure(id, caption, label) {
    var figure = el("figure", "viz");
    figure.setAttribute("data-viz-figure", id);
    var stage = el("div", "viz__stage");
    stage.setAttribute("role", "group");
    if (label) stage.setAttribute("aria-label", label);
    var foot = el("div", "viz__foot");
    figure.appendChild(stage);
    figure.appendChild(foot);
    figure.appendChild(el("figcaption", "viz__caption", caption));
    return { fig: figure, stage: stage, foot: foot };
  }

  function codeBox(kicker, text, note, variant) {
    var wrap = el("div", "viz-node viz-node--code" + (variant ? " viz-node--" + variant : ""));
    if (kicker) wrap.appendChild(el("p", "viz-node__kicker", kicker));
    var pre = el("pre", "viz-code");
    pre.appendChild(el("code", null, text));
    wrap.appendChild(pre);
    if (note) wrap.appendChild(el("p", "viz-node__note", note));
    return wrap;
  }

  function textBox(kicker, title, note, variant) {
    var wrap = el("div", "viz-node" + (variant ? " viz-node--" + variant : ""));
    if (kicker) wrap.appendChild(el("p", "viz-node__kicker", kicker));
    if (title) wrap.appendChild(el("p", "viz-node__title", title));
    if (note) wrap.appendChild(el("p", "viz-node__note", note));
    return wrap;
  }

  function arrow(label, right) {
    var wrap = el("div", "viz-arrow" + (right ? " viz-arrow--right" : ""));
    wrap.setAttribute("aria-hidden", "true");
    wrap.appendChild(el("span", "viz-arrow__glyph", right ? "→" : "↓"));
    if (label) wrap.appendChild(el("span", "viz-arrow__label", label));
    return wrap;
  }

  function readout() {
    var node = el("p", "viz__readout");
    node.setAttribute("role", "status");
    node.setAttribute("aria-live", "polite");
    return node;
  }

  /* One stepper for every step-through figure. It owns the index, buttons,
     progress track and step count; `paint(step, index)` draws the figure. */
  function stepper(figure, steps, paint) {
    var prev = button("Back", "btn btn-secondary btn-sm");
    var next = button("Next step", "btn btn-primary btn-sm");
    var restart = button("Restart", "btn btn-ghost btn-sm");
    var counter = el("p", "viz__counter");
    var progress = el("div", "viz__progress");
    progress.setAttribute("aria-hidden", "true");
    var segments = steps.map(function () {
      var segment = el("span", "viz__progress-seg");
      progress.appendChild(segment);
      return segment;
    });

    var row = el("div", "viz__controls");
    [prev, next, restart, counter, progress].forEach(function (part) {
      row.appendChild(part);
    });
    figure.foot.appendChild(row);

    var at = 0;

    function show() {
      paint(steps[at], at);
      counter.textContent = "Step " + (at + 1) + " of " + steps.length;
      prev.disabled = at === 0;
      next.disabled = at === steps.length - 1;
      next.textContent = at === steps.length - 1 ? "End of trace" : "Next step";
      segments.forEach(function (segment, index) {
        segment.classList.toggle("is-done", index <= at);
      });
    }

    prev.addEventListener("click", function () {
      if (at > 0) { at -= 1; show(); }
    });
    next.addEventListener("click", function () {
      if (at < steps.length - 1) { at += 1; show(); }
    });
    restart.addEventListener("click", function () {
      at = 0;
      show();
    });
    show();
  }

  /* ---------- Class 1: your first program ---------- */

  function createStart(opts) {
    opts = opts || {};
    var lines = Array.isArray(opts.code) ? opts.code
      : typeof opts.code === "string" ? opts.code.split("\n") : null;
    var snippet = lines && lines.length ? lines.slice(0, 3) : ["print(\"Hello, world\")"];
    if (lines && lines.length > 3) snippet.push("…");
    var f = makeFigure("start",
      "The quotes mark where the text starts and stops. They are not printed — only what sits between them reaches the screen.",
      "From one line to text on the screen");

    var isSql = String(opts.language || "").toLowerCase() === "sql";
    var flow = el("div", "viz-flow");
    flow.appendChild(codeBox("1 · your line", snippet.join("\n")));
    flow.appendChild(arrow("the runtime runs it"));
    flow.appendChild(isSql
      ? textBox("2 · what it does",
        "Returns that text as a single result row.",
        "SQL asks a database for data rather than printing; the client shows you what came back.")
      : textBox("2 · what it does",
        "Hands the text between the quotes to the screen.",
        "Every language on this site has its own spelling of this one instruction."));
    flow.appendChild(arrow(isSql ? "returns" : "prints"));
    flow.appendChild(codeBox("3 · the screen", "Hello, world", null, "output"));
    f.stage.appendChild(flow);
    return f.fig;
  }

  /* ---------- Class 2: variables (stepper) ---------- */

  function valueCard(value) {
    var card = el("div", "viz-value");
    var slot = el("div", "viz-value__slot");
    slot.appendChild(el("span", "viz-value__empty", "no name"));
    card.appendChild(slot);
    card.appendChild(el("p", "viz-value__value", value));
    card.appendChild(el("p", "viz-value__note"));
    card.__slot = slot;
    card.__note = card.lastChild;
    return card;
  }

  function createVariables() {
    var f = makeFigure("variables",
      "The name is a label, not the number. Line 2 moves the label to 12; the 10 is still there, but nothing points at it any more.",
      "A label that moves from one value to another");

    var split = el("div", "viz-vars");
    var codeList = el("ol", "viz-lines");
    var items = ["score = 10", "score = 12", "print(score)"].map(function (line) {
      var item = el("li", null, line);
      codeList.appendChild(item);
      return item;
    });

    var panel = el("div", "viz-vars__panel");
    var say = el("div", "viz-vars__say");
    say.setAttribute("role", "status");
    say.setAttribute("aria-live", "polite");
    var title = el("p", "viz-vars__title");
    var note = el("p", "viz-node__note");
    say.appendChild(title);
    say.appendChild(note);

    var cards = el("div", "viz-vars__cards");
    var card10 = valueCard("10");
    var card12 = valueCard("12");
    cards.appendChild(card10);
    cards.appendChild(card12);
    var output = el("p", "viz-vars__result");
    panel.appendChild(say);
    panel.appendChild(cards);
    panel.appendChild(output);
    split.appendChild(codeList);
    split.appendChild(panel);
    f.stage.appendChild(split);

    var steps = [
      {
        title: "Line 1 · score = 10",
        note: "The right side is evaluated first: 10. Then the name score is attached to it.",
        chip: 0, past: -1, line: 0, prints: ""
      },
      {
        title: "Line 2 · score = 12",
        note: "The name moves to 12. The 10 is not edited — it is simply not reachable through score now.",
        chip: 1, past: 0, line: 1, prints: ""
      },
      {
        title: "Line 3 · print(score)",
        note: "print looks up the name, finds 12, and shows it. Nothing remembers the 10.",
        chip: 1, past: 0, line: 2, prints: "prints 12"
      }
    ];

    function paint(step) {
      items.forEach(function (item, i) {
        item.classList.toggle("is-active", i === step.line);
      });
      [card10, card12].forEach(function (card, i) {
        card.classList.toggle("is-target", i === step.chip);
        card.classList.toggle("is-past", i === step.past);
        card.__slot.textContent = "";
        card.__slot.appendChild(i === step.chip
          ? el("span", "viz-value__chip", "score")
          : el("span", "viz-value__empty", "no name"));
      });
      card10.__note.textContent = step.past === 0
        ? "still 10 — untouched"
        : step.chip === 0 ? "the name points here" : "";
      card12.__note.textContent = step.chip === 1 ? "the name points here" : "";
      title.textContent = step.title;
      note.textContent = step.note;
      output.textContent = step.prints;
      output.hidden = !step.prints;
    }

    stepper(f, steps, paint);
    return f.fig;
  }

  /* ---------- Class 3: decisions (a slider on the boundary) ---------- */

  function createDecisions() {
    var f = makeFigure("decisions",
      "Start at 60, then try 59. The question is asked once, and exactly one branch runs. Switch >= to > and the same 60 now fails — one character moves the boundary.",
      "One condition, two branches, one winner");

    var slider = el("div", "viz-slider");
    var label = el("label", "viz-slider__label", "score");
    label.setAttribute("for", "viz-score-input");
    var input = el("input", "viz-slider__input");
    input.type = "range";
    input.id = "viz-score-input";
    input.min = "0";
    input.max = "100";
    input.step = "1";
    input.value = "60";
    var value = el("output", "viz-slider__value", "60");
    value.setAttribute("for", "viz-score-input");
    slider.appendChild(label);
    slider.appendChild(input);
    slider.appendChild(value);
    f.stage.appendChild(slider);

    var quick = el("div", "viz-quick");
    [
      ["59", "just below the boundary"],
      ["60", "exactly on the boundary"],
      ["61", "just above the boundary"]
    ].forEach(function (pair) {
      var jump = button(pair[0]);
      jump.setAttribute("aria-label", "Score " + pair[0] + " — " + pair[1]);
      jump.addEventListener("click", function () {
        input.value = pair[0];
        paint();
      });
      quick.appendChild(jump);
    });
    f.stage.appendChild(quick);

    var test = el("div", "viz-test");
    var question = el("code", null, "if score >= 60:");
    var operator = ">=";
    var ops = el("div", "viz-op");
    ops.setAttribute("role", "group");
    ops.setAttribute("aria-label", "Comparison operator");
    var opButtons = [">=", ">"].map(function (symbol) {
      var opButton = button(symbol);
      opButton.setAttribute("aria-pressed", symbol === operator ? "true" : "false");
      opButton.addEventListener("click", function () {
        operator = symbol;
        opButtons.forEach(function (peer) {
          peer.setAttribute("aria-pressed", peer === opButton ? "true" : "false");
        });
        paint();
      });
      ops.appendChild(opButton);
      return opButton;
    });
    var verdict = el("span", "pill", "true");
    test.appendChild(question);
    test.appendChild(ops);
    test.appendChild(verdict);
    f.stage.appendChild(test);

    var branches = el("div", "viz-branches");

    function branch(tag, body) {
      var card = el("div", "viz-branch");
      card.appendChild(el("span", "viz-branch__tag", tag));
      card.appendChild(el("span", "viz-branch__body", body));
      card.appendChild(el("span", "viz-branch__state"));
      card.__state = card.lastChild;
      branches.appendChild(card);
      return card;
    }

    var pass = branch("then · runs if true", "print(\"pass\")");
    var fail = branch("else · runs if false", "print(\"try again\")");
    f.stage.appendChild(branches);

    var reads = readout();
    f.foot.appendChild(reads);

    function paint() {
      var score = Number(input.value);
      var ok = operator === ">=" ? score >= 60 : score > 60;
      question.textContent = "if score " + operator + " 60:";
      value.textContent = String(score);
      verdict.textContent = ok ? "true" : "false";
      verdict.className = "pill" + (ok ? "" : " viz-pill--false");
      pass.classList.toggle("is-live", ok);
      fail.classList.toggle("is-live", !ok);
      pass.__state.textContent = ok ? "runs" : "skipped";
      fail.__state.textContent = ok ? "skipped" : "runs";
      reads.textContent = "score is " + score + ". " + score + " " + operator + " 60 is " +
        (ok ? "true" : "false") + ", so " +
        (ok ? "the then branch runs and else is skipped." : "the then branch is skipped and else runs.");
    }

    input.addEventListener("input", paint);
    paint();
    return f.fig;
  }

  /* ---------- Class 4: loops (stepper over passes) ---------- */

  function createLoops() {
    var f = makeFigure("loops",
      "The number 5 is reached, not run. The body executes for 1, 2, 3 and 4 only, so the total is 10 — not 15.",
      "Four passes, then the boundary");

    f.stage.appendChild(codeBox(null, "total = 0\nfor i in range(1, 5):\n    total += i"));

    var track = el("div", "viz-track");
    var cells = [1, 2, 3, 4, 5].map(function (value) {
      var cell = el("div", "viz-cell");
      cell.appendChild(el("span", "viz-cell__value", String(value)));
      cell.appendChild(el("span", "viz-cell__tag", value === 5 ? "stop" : "i"));
      track.appendChild(cell);
      return cell;
    });
    f.stage.appendChild(track);

    function stat(label, initial) {
      var wrap = el("div", "viz-stat");
      wrap.appendChild(el("span", "viz-stat__label", label));
      var value = el("span", "viz-stat__value", initial);
      wrap.appendChild(value);
      return { wrap: wrap, value: value };
    }

    var stats = el("div", "viz-stats");
    var passStat = stat("pass", "0");
    var iStat = stat("i", "—");
    var totalStat = stat("total", "0");
    [passStat, iStat, totalStat].forEach(function (item) {
      stats.appendChild(item.wrap);
    });
    f.stage.appendChild(stats);

    var stepText = el("p", "viz-step-text");
    stepText.setAttribute("role", "status");
    stepText.setAttribute("aria-live", "polite");
    f.stage.appendChild(stepText);

    var steps = [
      { pass: "0", i: "—", total: "0", active: -1, text: "Before the first pass: total is 0. The range will hand over 1, 2, 3 and 4, then stop." },
      { pass: "1", i: "1", total: "1", active: 0, text: "Pass 1: i is 1, so total becomes 0 + 1 = 1." },
      { pass: "2", i: "2", total: "3", active: 1, text: "Pass 2: i is 2, so total becomes 1 + 2 = 3." },
      { pass: "3", i: "3", total: "6", active: 2, text: "Pass 3: i is 3, so total becomes 3 + 3 = 6." },
      { pass: "4", i: "4", total: "10", active: 3, text: "Pass 4: i is 4, so total becomes 6 + 4 = 10." },
      { pass: "4", i: "5", total: "10", active: 4, text: "The loop asks again: i is 5. 5 < 5 is false, so the body is skipped. total stays 10 — four passes, not five." }
    ];

    function paint(step, index) {
      var last = index === steps.length - 1;
      cells.forEach(function (cell, i) {
        cell.classList.toggle("is-active", i === step.active && !last);
        cell.classList.toggle("is-done", i < step.active || (last && i < 4));
        cell.classList.toggle("is-stop", last && i === 4);
        cell.querySelector(".viz-cell__tag").textContent =
          i === 4 ? (last ? "not run" : "stop") : "i";
      });
      passStat.value.textContent = step.pass;
      iStat.value.textContent = step.i;
      totalStat.value.textContent = step.total;
      stepText.textContent = step.text;
    }

    stepper(f, steps, paint);
    return f.fig;
  }

  /* ---------- Class 5: functions (two lanes) ---------- */

  function row(parts) {
    var rowNode = el("div", "viz-row");
    parts.forEach(function (part) {
      rowNode.appendChild(part);
    });
    return rowNode;
  }

  function createFunctions() {
    var f = makeFigure("functions",
      "Both functions show 5. Only the first one proves it with total = add(2, 3) + 1 — the second one has nothing to hand back.",
      "Returning a value is not the same as printing it");

    var returns = el("div", "viz-lane");
    returns.appendChild(el("p", "viz-lane__label", "returns · the value comes back to the caller"));
    returns.appendChild(row([
      codeBox(null, "add(2, 3)"),
      arrow("call", true),
      textBox(null, "a = 2, b = 3", "The arguments fill the parameters in order.")
    ]));
    returns.appendChild(arrow("add returns 5 to whoever called it"));
    returns.appendChild(row([
      codeBox("the returned value", "5"),
      arrow("+ 1", true),
      codeBox("the result", "6", "The caller can keep working with it.")
    ]));
    f.stage.appendChild(returns);

    var prints = el("div", "viz-lane viz-lane--muted");
    prints.appendChild(el("p", "viz-lane__label", "prints only · the value goes to the screen"));
    prints.appendChild(row([
      codeBox(null, "printOnly(2, 3)"),
      arrow("prints", true),
      codeBox("the screen", "5")
    ]));
    prints.appendChild(arrow("nothing comes back to the caller"));
    prints.appendChild(textBox("back at the caller", "nothing",
      "total = printOnly(2, 3) + 1 has no value to add. Printing is not returning."));
    f.stage.appendChild(prints);
    return f.fig;
  }

  /* ---------- Class 6: collections (index picker) ---------- */

  function createCollections() {
    var f = makeFigure("collections",
      "Indexes count from 0, so the last item of a three-item list is at index 2. Index 3 is one past the end.",
      "Three items, indexes 0 to 2, and one step past the end");

    var items = el("div", "viz-coll__items");
    var cards = [["0", "10"], ["1", "12"], ["2", "9"]].map(function (pair) {
      var card = el("div", "viz-item");
      card.appendChild(el("span", "viz-item__index", "index " + pair[0]));
      card.appendChild(el("span", "viz-item__value", pair[1]));
      items.appendChild(card);
      return card;
    });
    var ghost = el("div", "viz-item viz-item--ghost");
    ghost.appendChild(el("span", "viz-item__index", "index 3"));
    ghost.appendChild(el("span", "viz-item__value", "?"));
    items.appendChild(ghost);
    cards.push(ghost);
    f.stage.appendChild(items);
    f.stage.appendChild(el("p", "viz-coll__meta", "length = 3 · last valid index = length − 1 = 2"));

    var slider = el("div", "viz-slider");
    var label = el("label", "viz-slider__label", "ask for index");
    label.setAttribute("for", "viz-index-input");
    var input = el("input", "viz-slider__input");
    input.type = "range";
    input.id = "viz-index-input";
    input.min = "0";
    input.max = "3";
    input.step = "1";
    input.value = "2";
    var value = el("output", "viz-slider__value", "2");
    value.setAttribute("for", "viz-index-input");
    slider.appendChild(label);
    slider.appendChild(input);
    slider.appendChild(value);
    f.stage.appendChild(slider);

    var quick = el("div", "viz-quick");
    [
      ["0", "first item"],
      ["2", "last valid index"],
      ["3", "one past the end"]
    ].forEach(function (pair) {
      var jump = button("index " + pair[0]);
      jump.setAttribute("aria-label", "Look up index " + pair[0] + " — " + pair[1]);
      jump.addEventListener("click", function () {
        input.value = pair[0];
        paint();
      });
      quick.appendChild(jump);
    });
    quick.appendChild(el("span", "viz-quick__note", "or drag the slider"));
    f.stage.appendChild(quick);

    var reads = readout();
    f.foot.appendChild(reads);

    function paint() {
      var index = Number(input.value);
      value.textContent = String(index);
      cards.forEach(function (card, i) {
        card.classList.toggle("is-selected", i === index);
      });
      reads.textContent = index === 3
        ? "scores[3] is past the end. Python and Java raise an error, JavaScript gives undefined, and C++ gives undefined behaviour. The last valid index is 2."
        : "scores[" + index + "] is " + ["10", "12", "9"][index] + ". The length is 3, so the last valid index is 2.";
    }

    input.addEventListener("input", paint);
    paint();
    return f.fig;
  }

  /* ---------- Topics ---------- */

  function panel(title, rows, variant) {
    var wrap = el("div", "viz-panel" + (variant ? " viz-panel--" + variant : ""));
    wrap.appendChild(el("p", "viz-panel__title", title));
    (rows || []).forEach(function (line) {
      wrap.appendChild(el("p", "viz-panel__row", line));
    });
    return wrap;
  }

  function createDocker() {
    var f = makeFigure("docker",
      "The Dockerfile is the recipe. Building it makes a read-only image; running the image makes a container.",
      "From a recipe to a running container");

    var stack = el("div", "viz-stack");
    stack.appendChild(panel("Dockerfile · the recipe", [
      "FROM python:3.12-slim",
      "COPY requirements.txt .",
      "RUN pip install -r requirements.txt",
      "COPY . ."
    ]));
    stack.appendChild(arrow("docker build -t myapp ."));

    var image = panel("image · read-only layers", [], "brand");
    var layers = el("div", "viz-layers");
    ["your code", "dependencies", "base image"].forEach(function (layer) {
      layers.appendChild(el("div", "viz-layer", layer));
    });
    image.appendChild(layers);
    stack.appendChild(image);
    stack.appendChild(arrow("docker run --rm -p 3000:3000 myapp"));
    stack.appendChild(panel("container · one running copy", [
      "An isolated process with its own view of the filesystem — not a virtual machine."
    ]));
    f.stage.appendChild(stack);
    return f.fig;
  }

  function createKubernetes() {
    var f = makeFigure("kubernetes",
      "You write the state you want. The Deployment keeps three pods alive; the Service gives them one stable address.",
      "Desired state, kept true by controllers");

    var stack = el("div", "viz-stack");
    stack.appendChild(panel("app.yaml · what you ask for", ["replicas: 3", "image: myapp:latest"]));
    stack.appendChild(arrow("kubectl apply -f app.yaml"));
    stack.appendChild(panel("Deployment · keeps 3 pods alive", [
      "A pod stops: the Deployment starts another one in its place."
    ], "brand"));
    stack.appendChild(row([1, 2, 3].map(function (n) {
      return textBox("pod " + n, "running", "myapp:latest", "muted");
    })));
    stack.appendChild(arrow("one address in front of all three"));
    stack.appendChild(panel("Service · a stable name and port", ["Your app calls the Service, never a pod directly."]));
    f.stage.appendChild(stack);
    return f.fig;
  }

  function createGit() {
    var f = makeFigure("git",
      "Each commit points at the one before it. A branch is only a movable label, so trying an idea costs one command.",
      "A chain of commits and a branch label");

    var chain = el("div", "viz-commit-chain");
    ["a3f", "9c1", "5d7"].forEach(function (id, i) {
      if (i > 0) chain.appendChild(arrow(null, true));
      var dot = el("span", "viz-commit", id);
      dot.setAttribute("aria-hidden", "true");
      chain.appendChild(dot);
    });
    f.stage.appendChild(chain);

    f.stage.appendChild(row([
      textBox("main", "5d7 · Fix loop bound", "The label main sits on the newest commit.", "brand"),
      textBox("try-a-new-idea", "d2e · Experiment", "A second label on a new commit. main is untouched until you merge.")
    ]));
    f.stage.appendChild(el("p", "viz-node__note",
      "git switch -c try-a-new-idea moves the new label; it does not copy the project."));
    return f.fig;
  }

  function createHttp() {
    var f = makeFigure("http",
      "The client asks; the server answers with a status code and a body. Knowing the status family tells you whose problem it is.",
      "A request and its response");

    var stack = el("div", "viz-stack");
    stack.appendChild(row([
      textBox("client", "your app", "It knows the path and the method."),
      textBox("server", "another program", "It owns the data and decides the answer.")
    ]));
    stack.appendChild(arrow("GET /users →  · request: path, method, headers", true));
    stack.appendChild(panel("server work", ["Find the data, decide whether the caller may see it."]));
    stack.appendChild(arrow("← 200 OK · response: status, headers, JSON body", true));
    stack.appendChild(panel("what the status says", [
      "2xx worked · 4xx your request · 5xx the server"
    ], "brand"));
    f.stage.appendChild(stack);
    return f.fig;
  }

  function createTesting() {
    var f = makeFigure("testing",
      "Arrange, act, assert. A test that fails tells you which of the three beats broke — a check by hand forgets by tomorrow.",
      "One test, three beats");

    f.stage.appendChild(row([
      textBox("1 · arrange", "Set up the inputs", "Make the state the test needs."),
      textBox("2 · act", "Call the code once", "One action, so a failure has one suspect."),
      textBox("3 · assert", "State what must be true", "Expected value vs actual value.")
    ]));
    f.stage.appendChild(panel("the result", [
      "pass → the behaviour is locked in, and the next change cannot break it quietly",
      "fail → you learn which beat broke, before your users do"
    ], "brand"));
    return f.fig;
  }

  var builders = {
    start: createStart,
    variables: createVariables,
    decisions: createDecisions,
    loops: createLoops,
    functions: createFunctions,
    collections: createCollections,
    docker: createDocker,
    kubernetes: createKubernetes,
    git: createGit,
    http: createHttp,
    testing: createTesting
  };

  function has(id) {
    return Object.prototype.hasOwnProperty.call(builders, id);
  }

  function create(id, opts) {
    return has(id) ? builders[id](opts || {}) : null;
  }

  /* Fill any static mount: <div data-viz="loops"></div> */
  function mount(root) {
    Array.prototype.forEach.call(
      (root || document).querySelectorAll("[data-viz]:not([data-viz-mounted])"),
      function (host) {
        var figure = create(host.getAttribute("data-viz"), {});
        if (!figure) return;
        host.appendChild(figure);
        host.setAttribute("data-viz-mounted", "true");
      }
    );
  }

  window.WHYLINE_VISUALS = { has: has, create: create, mount: mount };
})();
