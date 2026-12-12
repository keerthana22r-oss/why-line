/* Static prototype behaviour. No framework, no network, demo data only. */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "cl-theme";
  var live = document.getElementById("announcer");

  /* delay lets a message land after the page has settled, for changes that are
     noticed on arrival (screen readers ignore live text set while loading). */
  function announce(message, delay) {
    if (!live) return;
    live.textContent = "";
    window.setTimeout(function () {
      live.textContent = message;
    }, 60 + (delay || 0));
  }

  function node(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
  }

  /* ---------- Code colouring ----------
     A short scanner paints comments, strings, numbers, keywords and call
     names. Colour is decoration only: the text is unchanged, so copy-paste
     and a screen reader still get the same code. */
  var CODE_WORDS = ("and as assert async await break case catch class const continue def default defn delete do done elif else esac except export extends false final finally fi fn for from func function global go if impl implements import in instanceof interface is lambda let local loop match mod module new nil None not null of or pass private protected public pub raise rescue return self static struct switch then this throw true try type undefined unless until use val var void when where while with yield end").split(" ");

  var CODE_MARKERS = {
    hash: { python: 1, ruby: 1, r: 1, julia: 1, elixir: 1, perl: 1, crystal: 1, bash: 1, powershell: 1, nim: 1 },
    dash: { sql: 1, haskell: 1, lua: 1, ada: 1 },
    semi: { assembly: 1, clojure: 1, scheme: 1 },
    percent: { erlang: 1, matlab: 1, prolog: 1 }
  };

  function codeMarkers(langId) {
    if (CODE_MARKERS.hash[langId]) return ["#"];
    if (CODE_MARKERS.dash[langId]) return ["--"];
    if (CODE_MARKERS.semi[langId]) return [";"];
    if (CODE_MARKERS.percent[langId]) return ["%"];
    return ["//", "/*"];
  }

  function paintCode(host, text, langId) {
    var markers = codeMarkers(langId);
    var length = text.length;
    var i = 0;
    var plain = "";

    function flush() {
      if (plain) {
        host.appendChild(document.createTextNode(plain));
        plain = "";
      }
    }

    function paint(className, value) {
      flush();
      host.appendChild(node("span", className, value));
    }

    function markerAt(position) {
      for (var m = 0; m < markers.length; m += 1) {
        if (text.substr(position, markers[m].length) === markers[m]) return markers[m];
      }
      return "";
    }

    while (i < length) {
      var ch = text.charAt(i);
      var before = i === 0 ? " " : text.charAt(i - 1);
      var marker = /[\s()\[\]{},;:=]/.test(before) ? markerAt(i) : "";

      if (marker === "/*") {
        var close = text.indexOf("*/", i + 2);
        close = close === -1 ? length : close + 2;
        paint("tok-com", text.slice(i, close));
        i = close;
        continue;
      }
      if (marker) {
        var lineEnd = text.indexOf("\n", i);
        lineEnd = lineEnd === -1 ? length : lineEnd;
        paint("tok-com", text.slice(i, lineEnd));
        i = lineEnd;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        var j = i + 1;
        while (j < length) {
          var inside = text.charAt(j);
          if (inside === "\\") { j += 2; continue; }
          if (inside === ch) { j += 1; break; }
          if (inside === "\n" && ch !== "`") break;
          j += 1;
        }
        paint("tok-str", text.slice(i, j));
        i = j;
        continue;
      }
      if (ch >= "0" && ch <= "9") {
        var number = /^(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.substr(i, 24));
        paint("tok-num", number[0]);
        i += number[0].length;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        var word = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(text.substr(i, 64))[0];
        if (CODE_WORDS.indexOf(word) !== -1) paint("tok-key", word);
        else if (text.charAt(i + word.length) === "(") paint("tok-fn", word);
        else plain += word;
        i += word.length;
        continue;
      }
      plain += ch;
      i += 1;
    }
    flush();
  }

  function codePre(text, langId) {
    var pre = node("pre", "code");
    paintCode(pre, text, langId);
    return pre;
  }

  function calloutBox(kind, title, text) {
    var box = node("div", "callout callout--" + kind);
    box.appendChild(node("p", "callout__title", title));
    box.appendChild(node("p", null, text));
    return box;
  }

  /* The two-minute task that ends the reading on a class page and a topic
     page, so the heading and caption are written once. */
  function tryItSection(text) {
    var section = node("section", "stack");
    section.appendChild(node("h2", "section-title", "Try it"));
    section.appendChild(calloutBox("info", "Two minutes with your hands", text));
    return section;
  }

  /* Orientation line. Pages write it once in HTML; a page whose state can
     contradict it rewrites only the sentence, keeping the bold label. */
  function setIntent(text) {
    var intent = document.querySelector(".page-intent");
    if (!intent) return;
    var label = intent.querySelector("strong");
    intent.textContent = "";
    if (label) {
      intent.appendChild(label);
      intent.appendChild(document.createTextNode(" "));
    }
    intent.appendChild(document.createTextNode(text));
  }

  function readIntent() {
    var intent = document.querySelector(".page-intent");
    if (!intent) return "";
    var label = intent.querySelector("strong");
    var text = intent.textContent;
    return (label ? text.slice(label.textContent.length) : text).trim();
  }

  /* ---------- Theme ---------- */

  var toggle = document.getElementById("theme-toggle");
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function effectiveTheme() {
    return root.getAttribute("data-theme") || (prefersDark.matches ? "dark" : "light");
  }

  function paintTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
    }
    if (toggle) {
      var dark = theme === "dark";
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.textContent = dark ? "Light mode" : "Dark mode";
    }
  }

  try {
    var saved = localStorage.getItem(THEME_KEY);
    paintTheme(saved || (prefersDark.matches ? "dark" : "light"), false);
  } catch (e) {
    paintTheme(prefersDark.matches ? "dark" : "light", false);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = effectiveTheme() === "dark" ? "light" : "dark";
      paintTheme(next, true);
      announce(next === "dark" ? "Dark theme on" : "Light theme on");
    });
  }

  /* ---------- Local store (on-device persistence) ---------- */

  var RESULTS_KEY = "cl-results";
  var DASH_LANG_KEY = "cl-dash-lang";
  var SESSIONS_KEY = "cl-sessions";
  var PLACEMENT_KEY = "cl-placement";
  var STORE_CAP = 300;

  function readList(key) {
    try {
      var raw = localStorage.getItem(key);
      var value = raw ? JSON.parse(raw) : [];
      return Array.isArray(value) ? value : [];
    } catch (e) { return []; }
  }

  function writeList(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list.slice(0, STORE_CAP))); }
    catch (e) { /* private mode */ }
  }

  function dayKey(value) {
    var date = new Date(value);
    return date.getFullYear() + "-" + (date.getMonth() + 1) + "-" + date.getDate();
  }

  function monthKey(value) {
    var date = new Date(value);
    return date.getFullYear() + "-" + (date.getMonth() + 1);
  }

  function readResults() { return readList(RESULTS_KEY); }

  /* The language the dashboard last showed, so a change of language is not
     silent for someone who cannot see the card change. */
  function readDashLang() {
    try { return localStorage.getItem(DASH_LANG_KEY); } catch (e) { return null; }
  }

  function writeDashLang(id) {
    try { localStorage.setItem(DASH_LANG_KEY, id); } catch (e) { /* private mode */ }
  }

  function saveResult(entry) {
    var results = readResults();
    results.unshift(entry);
    writeList(RESULTS_KEY, results);
    document.dispatchEvent(new CustomEvent("prototype:results", { detail: { result: entry } }));
  }

  function readSessionRecords() { return readList(SESSIONS_KEY); }

  function saveSessionRecord(record) {
    var records = readSessionRecords();
    records.unshift(record);
    writeList(SESSIONS_KEY, records);
  }

  function minutesThisMonth(now) {
    var key = monthKey(now || Date.now());
    var total = 0;
    readSessionRecords().forEach(function (record) {
      if (monthKey(record.startedAt) === key) total += Number(record.minutes) || 0;
    });
    return total;
  }

  function formatDuration(minutes) {
    var total = Math.max(0, Math.round(minutes));
    var hours = Math.floor(total / 60);
    var rest = total % 60;
    if (!hours) return rest + " min";
    return hours + " h " + (rest < 10 ? "0" : "") + rest + " m";
  }

  function masteryFor(concept, lang, results) {
    var list = results || readResults();
    var correct = list.filter(function (result) {
      return result.concept === concept && (!lang || result.lang === lang) && result.correct;
    });
    var days = {};
    correct.forEach(function (result) { days[dayKey(result.at)] = true; });
    return { correct: correct.length, days: Object.keys(days).length };
  }

  /* One sentence stating what was decided, that it is now stored, and what the
     class still needs — the same facts the on-screen attempt note shows. */
  function savedAnswerMessage(lesson, lang, correct, unsure, mastery) {
    var verdict = unsure ? "marked not sure" : correct ? "correct" : "not correct";
    var next = mastery.days >= 2
      ? "Class " + lesson.n + " is cleared."
      : unsure
        ? "Class " + lesson.n + " stays open, so the next session starts here."
        : correct
          ? "Class " + lesson.n + " needs a second correct answer on another day."
          : "Class " + lesson.n + " stays open and joins your review queue.";
    return "Answer saved on this device in " + lang.name + ": " + verdict + ". " + next;
  }

  /* The reasoning behind one saved answer. It travels with the record so the
     dashboard can still explain a wrong answer after the learner leaves the
     page, without reading the curriculum again. */
  function answerExplanation(check, chosen) {
    var correct = check.options.filter(function (option) { return option.correct; })[0] || null;
    return {
      question: check.q || "",
      /* No chosen answer means the learner said “not sure”. */
      why: chosen ? chosen.why : (check.unsure.blocks || []).map(function (item) { return item.text; }).join(" "),
      /* What is true instead — only when the answer was wrong. */
      truth: chosen && !chosen.correct && correct ? correct.why : ""
    };
  }

  function setTextIn(root, selector, value) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), function (element) {
      element.textContent = value;
    });
  }

  /* The dashboard shows one language at a time — the language of the most
     recent saved answer — and both of its cards read this one calculation, so
     “classes cleared” and “Mastered” can never disagree. */
  /* The newest answer by timestamp, not by position in the stored list: a list
     written by an older build (or hand-made test data) can be oldest-first, and
     the dashboard still has to name the language of the last answer given. */
  function latestResult(results) {
    var newest = null;
    var newestAt = -Infinity;
    results.forEach(function (result) {
      var at = Date.parse(result.at);
      var when = isFinite(at) ? at : -Infinity;
      if (!newest || when > newestAt) { newest = result; newestAt = when; }
    });
    return newest;
  }

  function masteryOverview(lessons, results) {
    var newest = latestResult(results);
    var lang = langById(newest ? newest.lang : storedLangId()) || langById("python");
    var mine = results.filter(function (result) { return result.lang === lang.id; });
    var states = lessons.map(function (lesson) {
      var attempts = mine.filter(function (result) { return result.concept === lesson.id; });
      var cleared = masteryFor(lesson.id, lang.id, results).days >= 2;
      return {
        lesson: lesson,
        attempts: attempts.length,
        cleared: cleared,
        needsWork: !cleared && attempts.some(function (result) { return !result.correct; })
      };
    });
    var due = states.filter(function (state) { return state.needsWork; });
    return {
      lang: lang,
      states: states,
      mastered: states.filter(function (state) { return state.cleared; }).length,
      mine: mine.length,
      due: due,
      next: due[0] ||
        states.filter(function (state) { return state.attempts && !state.cleared; })[0] ||
        states.filter(function (state) { return !state.cleared; })[0] || null
    };
  }

  /* ---------- Tabs (language, depth) ---------- */

  function initTabs() {
    var groups = document.querySelectorAll("[data-tabs]");
    Array.prototype.forEach.call(groups, function (group) {
      var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;

      function panelFor(tab) {
        return document.getElementById(tab.getAttribute("aria-controls"));
      }

      function activate(tab, moveFocus) {
        tabs.forEach(function (t) {
          var selected = t === tab;
          t.setAttribute("aria-selected", String(selected));
          t.tabIndex = selected ? 0 : -1;
          var panel = panelFor(t);
          if (panel) panel.hidden = !selected;
        });
        if (moveFocus) tab.focus();
        announce((tab.getAttribute("data-announce") || tab.textContent.trim()) + " selected");
        document.dispatchEvent(new CustomEvent("prototype:tabchange", { detail: { tab: tab } }));
      }

      tabs.forEach(function (tab, index) {
        tab.addEventListener("click", function () { activate(tab, false); });
        tab.addEventListener("keydown", function (event) {
          var next = null;
          if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
          else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = tabs.length - 1;
          if (next !== null) {
            event.preventDefault();
            activate(tabs[next], true);
          }
        });
      });

      var initial = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
      activate(initial, false);
    });
  }

  /* ---------- Language note for the lab ---------- */

  function initLanguageNote() {
    var note = document.getElementById("lab-readonly");
    document.addEventListener("prototype:tabchange", function (event) {
      var tab = event.detail && event.detail.tab;
      if (!tab || !note) return;
      if (tab.getAttribute("role") !== "tab" || !tab.closest('[data-tabs="languages"]')) return;
      var lang = tab.getAttribute("data-lang");
      var readOnly = lang === "java" || lang === "cpp";
      note.hidden = !readOnly;
      if (readOnly) {
        note.textContent = "Reading mode: the code is shown in " + tab.textContent.trim() +
          ". The step-through lab runs Python in this prototype.";
      }
    });
  }

  /* ---------- Trace lab ---------- */

  function initLab() {
    var lab = document.getElementById("trace-lab");
    if (!lab) return;

    var steps = [
      { line: 2, i: "—", total: 0, iterations: 0, output: "", note: "Before the loop: total is 0." },
      { line: 2, i: 1, total: 0, iterations: 0, output: "", note: "i = 1. Is 1 < 5? Yes." },
      { line: 3, i: 1, total: 1, iterations: 1, output: "", note: "total becomes 1." },
      { line: 2, i: 2, total: 1, iterations: 1, output: "", note: "i = 2. Is 2 < 5? Yes." },
      { line: 3, i: 2, total: 3, iterations: 2, output: "", note: "total becomes 3." },
      { line: 2, i: 3, total: 3, iterations: 2, output: "", note: "i = 3. Is 3 < 5? Yes." },
      { line: 3, i: 3, total: 6, iterations: 3, output: "", note: "total becomes 6." },
      { line: 2, i: 4, total: 6, iterations: 3, output: "", note: "i = 4. Is 4 < 5? Yes." },
      { line: 3, i: 4, total: 10, iterations: 4, output: "", note: "total becomes 10." },
      { line: 2, i: 5, total: 10, iterations: 4, output: "", note: "i = 5. Is 5 < 5? No — the loop exits. It ran 4 times." },
      { line: 4, i: 5, total: 10, iterations: 4, output: "10", note: "print(total) writes 10." }
    ];

    var index = 0;
    var timer = null;

    var cells = {
      line: lab.querySelector('[data-cell="line"]'),
      i: lab.querySelector('[data-cell="i"]'),
      total: lab.querySelector('[data-cell="total"]'),
      iterations: lab.querySelector('[data-cell="iterations"]'),
      output: lab.querySelector('[data-cell="output"]')
    };
    var note = lab.querySelector('[data-cell="note"]');
    var rows = lab.querySelectorAll("[data-row]");
    var input = document.getElementById("prediction");
    var banner = document.getElementById("divergence");
    var stepBtn = document.getElementById("lab-step");
    var backBtn = document.getElementById("lab-back");
    var resetBtn = document.getElementById("lab-reset");
    var playBtn = document.getElementById("lab-play");
    var checkBtn = document.getElementById("lab-check");

    function render() {
      var state = steps[index];
      Object.keys(cells).forEach(function (key) {
        if (cells[key]) cells[key].textContent = String(state[key]);
      });
      if (note) note.textContent = state.note;
      Array.prototype.forEach.call(rows, function (row) {
        row.classList.remove("is-changed");
      });
      if (index > 0 && rows[index]) rows[index].classList.add("is-changed");
      if (stepBtn) stepBtn.disabled = index >= steps.length - 1;
      if (backBtn) backBtn.disabled = index === 0;
    }

    function stopPlay() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
      if (playBtn) playBtn.textContent = "Play";
    }

    if (stepBtn) {
      stepBtn.addEventListener("click", function () {
        stopPlay();
        index = Math.min(index + 1, steps.length - 1);
        render();
        announce("Step " + index + " of " + (steps.length - 1) + ". " + steps[index].note);
      });
    }
    if (backBtn) {
      backBtn.addEventListener("click", function () {
        stopPlay();
        index = Math.max(index - 1, 0);
        render();
        announce("Step " + index + " of " + (steps.length - 1) + ".");
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        stopPlay();
        index = 0;
        render();
        if (banner) {
          banner.hidden = true;
          banner.textContent = "";
          banner.removeAttribute("data-tone");
        }
        announce("Lab reset to step 0.");
      });
    }
    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (timer) {
          stopPlay();
          announce("Paused.");
          return;
        }
        playBtn.textContent = "Pause";
        timer = window.setInterval(function () {
          if (index >= steps.length - 1) {
            stopPlay();
            return;
          }
          index += 1;
          render();
        }, 700);
      });
    }
    if (checkBtn && input && banner) {
      checkBtn.addEventListener("click", function () {
        if (input.value === "") {
          banner.hidden = false;
          banner.setAttribute("data-tone", "warning");
          banner.textContent = "Enter a number first.";
          announce("Enter a number first.");
          return;
        }
        var guess = Number(input.value);
        banner.hidden = false;
        if (guess === 4) {
          banner.setAttribute("data-tone", "success");
          banner.textContent = "Correct — the body runs 4 times: i takes the values 1, 2, 3 and 4. Step through to see where 5 stops it.";
          announce("Correct. The body runs 4 times.");
        } else {
          banner.setAttribute("data-tone", "warning");
          banner.textContent = "Your prediction: " + guess + " · Actual: 4 · They diverge at line 2: range(1, 5) stops at 4.";
          announce("Not quite. Your prediction " + guess + ", actual 4. Diverged at line 2.");
        }
      });
    }

    render();
  }

  /* ---------- Practice: one drill for the class in the address ---------- */

  /* Every class can carry the same depth without page code: per-option blocks,
     an optional unsure answer, hints, and a solution note shown with the
     resolved snippet. Practice only lays them out and saves the attempt. */
  function initPractice() {
    var host = document.querySelector("[data-practice-body]");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data || !Array.isArray(data.classes)) return;

    var lessons = data.classes;
    var lang = langById(languageFromUrl() || storedLangId()) || langById("python");
    var wanted = queryParam("concept");
    var lesson = lessonById(lessons, wanted) || lessonById(lessons, "loops") || lessons[0];

    var resolved = resolveCheck(lesson, lang);
    var check = resolved.check;
    var code = resolved.code;
    var hints = check.hints || [];
    var next = lessons[lessons.indexOf(lesson) + 1] || null;

    document.title = "Practice: " + lesson.short + " · Whyline prototype";
    var pill = document.querySelector("[data-practice-pill]");
    if (pill) pill.textContent = "Class " + lesson.n + " · " + lesson.short;
    var titleNode = document.querySelector("[data-practice-title]");
    if (titleNode) titleNode.textContent = "Practice: " + lesson.short;
    var leadNode = document.querySelector("[data-practice-lead]");
    if (leadNode) leadNode.textContent = "One question in " + lang.name + ", then the reason behind your answer.";
    setIntent("answer one reasoning question from class " + lesson.n + " · " + lesson.short +
      " in " + lang.name + ", then read why the answer you pick works or fails. The attempt is saved on this device — never scored.");

    var crumb = document.querySelector("[data-practice-crumb]");
    if (crumb) {
      crumb.textContent = "";
      var parts = [
        { text: lang.name + " classes", href: courseHref(lang.id) },
        { text: lesson.short, href: courseHref(lang.id, lesson.id) },
        { text: "Practice" }
      ];
      parts.forEach(function (part, index) {
        if (index) {
          var sep = node("span", null, " / ");
          sep.setAttribute("aria-hidden", "true");
          crumb.appendChild(sep);
        }
        if (!part.href) {
          var here = node("span", null, part.text);
          here.setAttribute("aria-current", "page");
          crumb.appendChild(here);
          return;
        }
        var link = node("a", null, part.text);
        link.setAttribute("href", part.href);
        crumb.appendChild(link);
      });
    }

    host.textContent = "";
    if (wanted && wanted !== lesson.id) {
      host.appendChild(calloutBox("info", "Showing class " + lesson.n + " · " + lesson.short,
        "“" + wanted + "” is not one of the six classes, so this page opened the " + lesson.short.toLowerCase() + " check instead."));
    }
    var note = checkNote(resolved, lang);
    if (note) host.appendChild(note);

    function block(title, text, link) {
      var wrap = node("div", "feedback__block");
      wrap.appendChild(node("h3", null, title));
      wrap.appendChild(node("p", null, text));
      if (link) {
        var linkNode = node("a", null, link.label);
        /* An authored link should open in the language the learner is reading. */
        var href = link.href.indexOf("://") === -1
          ? link.href + (link.href.indexOf("?") === -1 ? "?" : "&") + "lang=" + encodeURIComponent(lang.id)
          : link.href;
        linkNode.setAttribute("href", href);
        var line = node("p");
        line.appendChild(linkNode);
        wrap.appendChild(line);
      }
      return wrap;
    }

    var form = node("form", "card card--pad-lg stack");
    form.id = "practice-form";
    form.setAttribute("novalidate", "");
    var group = node("fieldset", "option-group");
    group.appendChild(node("legend", null, check.q));
    if (code) group.appendChild(codePre(code.join("\n"), lang.id));

    check.options.forEach(function (option, index) {
      optionRow(group, "answer", option.label, String(index), { correct: option.correct === true });
    });
    if (check.unsure) optionRow(group, "answer", check.unsure.label, "unsure", { unsure: true });
    form.appendChild(group);

    var hintNodes = [];
    var hintBtn = null;
    var hintsUsed = 0;
    var solutionBtn = null;
    var solutionPanel = null;
    var lastSaved = "";

    var actions = node("div", "spread");
    if (hints.length) {
      hintBtn = node("button", "btn btn-ghost", "Need a hint? (1 of " + hints.length + ")");
      hintBtn.type = "button";
      hintBtn.id = "hint-btn";
      actions.appendChild(hintBtn);
    }
    var submit = node("button", "btn btn-primary", "Check answer");
    submit.type = "submit";
    actions.appendChild(submit);
    form.appendChild(actions);
    host.appendChild(form);

    if (hints.length) {
      var hintWrap = node("section", "hints");
      hintWrap.setAttribute("aria-label", "Hints");
      hints.forEach(function (text, index) {
        var hint = node("div", "hint");
        hint.hidden = true;
        hint.appendChild(node("span", "hint__label", "Hint " + (index + 1)));
        hint.appendChild(document.createTextNode(" " + text));
        hintWrap.appendChild(hint);
        hintNodes.push(hint);
      });
      host.appendChild(hintWrap);
    }

    var feedback = node("section", "feedback stack");
    feedback.id = "feedback";
    feedback.hidden = true;
    var heading = node("h3", "feedback__heading");
    heading.setAttribute("tabindex", "-1");
    feedback.appendChild(heading);
    var body = node("div", "stack");
    feedback.appendChild(body);

    var retry = node("button", "btn btn-secondary", "Try this one again");
    retry.type = "button";
    var feedbackActions = node("div", "feedback__actions");
    feedbackActions.appendChild(retry);
    var review = node("a", "btn btn-ghost", "Review this class");
    review.setAttribute("href", courseHref(lang.id, lesson.id));
    feedbackActions.appendChild(review);
    feedback.appendChild(feedbackActions);

    if (check.solution) {
      solutionBtn = node("button", "btn btn-ghost",
        "Show the full solution" + (hints.length ? " (after " + hints.length + " hints)" : ""));
      solutionBtn.type = "button";
      solutionBtn.id = "solution-btn";
      solutionBtn.disabled = hints.length > 0;
      solutionBtn.setAttribute("aria-disabled", String(hints.length > 0));
      var solutionRow = node("div", "feedback__actions");
      solutionRow.appendChild(solutionBtn);
      feedback.appendChild(solutionRow);

      solutionPanel = node("div", "stack");
      solutionPanel.id = "solution";
      solutionPanel.tabIndex = -1;
      solutionPanel.hidden = true;
      solutionPanel.appendChild(node("h3", "subsection-title", code ? "Full solution" : "The full reasoning"));
      if (code) {
        solutionPanel.appendChild(codePre(code.join("\n"), lang.id));
      }
      solutionPanel.appendChild(node("p", "muted", check.solution.note));
      feedback.appendChild(solutionPanel);
    }

    var attemptNote = node("p", "attempt-note");
    attemptNote.id = "attempt-note";
    attemptNote.hidden = true;
    feedback.appendChild(attemptNote);

    var nextStage = node("div", "next-stage");
    nextStage.id = "next-stage";
    nextStage.hidden = true;
    nextStage.appendChild(node("p", "eyebrow", "Next stage"));
    nextStage.appendChild(node("h3", "subsection-title", next ? next.title : "All six classes"));
    nextStage.appendChild(node("p", "muted", next
      ? "Class " + next.n + " in " + lang.name + ", with its own check. This attempt is saved either way."
      : "That was the last class. The course page lists all six in order."));
    var nextActions = node("div", "cluster");
    var nextLink = node("a", "btn btn-primary", next ? "Open class " + next.n + " · " + next.short : "Back to the six classes");
    nextLink.setAttribute("href", next ? courseHref(lang.id, next.id) : courseHref(lang.id));
    nextLink.setAttribute("data-next-stage-link", "");
    nextActions.appendChild(nextLink);
    nextStage.appendChild(nextActions);
    feedback.appendChild(nextStage);
    host.appendChild(feedback);

    var marks = markSheet(form, "answer");

    if (hintBtn) {
      hintBtn.addEventListener("click", function () {
        if (hintsUsed >= hintNodes.length) return;
        hintNodes[hintsUsed].hidden = false;
        hintsUsed += 1;
        var done = hintsUsed >= hintNodes.length;
        hintBtn.textContent = done ? "All hints shown" : "Need a hint? (" + (hintsUsed + 1) + " of " + hintNodes.length + ")";
        if (done) {
          hintBtn.disabled = true;
          if (solutionBtn) {
            solutionBtn.disabled = false;
            solutionBtn.removeAttribute("aria-disabled");
          }
          /* The solution lives in the feedback panel, which opens on submit,
             so the next action is answering, not a button nobody can see. */
          submit.focus();
        }
        announce("Hint " + hintsUsed + " of " + hintNodes.length + " shown.");
      });
    }

    retry.addEventListener("click", function () {
      form.reset();
      marks.clear();
      feedback.hidden = true;
      body.textContent = "";
      attemptNote.hidden = true;
      var firstInput = form.querySelector("input");
      if (firstInput) firstInput.focus();
      announce("Question reset.");
    });

    if (solutionBtn && solutionPanel) {
      solutionBtn.addEventListener("click", function () {
        solutionPanel.hidden = false;
        solutionBtn.disabled = true;
        announce("Full solution shown.");
        solutionPanel.focus();
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var chosen = form.querySelector('input[name="answer"]:checked');
      if (!chosen) {
        announce("Choose an answer to continue.");
        var firstInput = form.querySelector("input");
        if (firstInput) firstInput.focus();
        return;
      }

      var unsure = chosen.getAttribute("data-unsure") === "true";
      var option = unsure ? null : check.options[Number(chosen.value)];
      var correct = !!(option && option.correct);
      var blocks = unsure ? (check.unsure.blocks || []) : (option.blocks || []);
      var explanation = answerExplanation(check, option);

      if (unsure) marks.clear();
      else marks.mark(chosen, correct);

      heading.textContent = unsure
        ? "No problem — “not sure” is a useful answer"
        : correct ? "✓ Correct — and here's why" : "✕ Not quite — here's what that answer tells us";
      body.textContent = "";
      if (!unsure) body.appendChild(node("p", null, option.why));
      blocks.forEach(function (item) {
        body.appendChild(block(item.title, item.text, item.link));
      });
      if (!blocks.length) body.appendChild(block("The rule", check.takeaway));

      feedback.hidden = false;
      feedback.setAttribute("data-tone", unsure ? "info" : correct ? "success" : "danger");
      nextStage.hidden = !correct;
      heading.focus();
      feedback.scrollIntoView({ block: "nearest" });

      /* Re-submitting the same answer must not inflate the saved attempts. */
      var saveKey = lesson.id + "|" + (unsure ? "unsure" : option.label);
      var justSaved = lastSaved !== saveKey;
      if (justSaved) {
        lastSaved = saveKey;
        saveResult({
          v: 1,
          at: new Date().toISOString(),
          lang: lang.id,
          concept: lesson.id,
          conceptTitle: lesson.short,
          item: lesson.n,
          answer: unsure ? "unsure" : option.label,
          correct: correct,
          unsure: unsure,
          hintsUsed: hintsUsed,
          /* Kept in the record so the dashboard can repeat it later. */
          question: explanation.question,
          why: explanation.why,
          truth: explanation.truth
        });
      }

      var mastery = masteryFor(lesson.id, lang.id);
      attemptNote.hidden = false;
      attemptNote.textContent = mastery.days >= 2
        ? "Saved on this device · mastery cleared — two correct answers on different days."
        : correct
          ? "Saved on this device · 1 of 2 correct for mastery. A second correct on another day clears it."
          : unsure
            ? "Saved on this device · marked “not sure”, so the next session starts here."
            : "Saved on this device · added to your review queue. No penalty, no score.";

      /* Feedback is visual and takes focus, but the save itself is otherwise
         silent: say it, and say what the class still needs. */
      /* The heading holds focus and is read on its own, so the live region adds
         only what focus does not say. */
      announce(justSaved
        ? savedAnswerMessage(lesson, lang, correct, unsure, mastery)
        : "This answer is already saved on this device.");
    });
  }

  /* ---------- Dashboard demo states ---------- */

  function initDashboard() {
    var toggleEmpty = document.getElementById("empty-toggle");
    var full = document.getElementById("dashboard-full");
    var empty = document.getElementById("dashboard-empty");
    if (!toggleEmpty || !full || !empty) return;

    /* The demo cards are a fictional learner; the orientation line says which
       cards are real in both views, so neither view can overclaim. */
    var returningIntent = readIntent();

    /* The demo cards name Range boundaries, so their practice buttons open that
       class in the language this device last chose. */
    function paintPracticeLinks() {
      var langId = storedLangId();
      Array.prototype.forEach.call(document.querySelectorAll("[data-practice-concept]"), function (link) {
        link.setAttribute("href", practiceHref(langId, link.getAttribute("data-practice-concept")));
      });
    }

    function updateView() {
      var showEmpty = toggleEmpty.getAttribute("aria-pressed") === "true";
      setIntent(showEmpty
        ? "the demo learner cards are hidden here. Your next step, counts and review come from answers saved in this browser; nothing is uploaded."
        : returningIntent);
    }

    updateView();
    paintPracticeLinks();
    document.addEventListener("prototype:language", paintPracticeLinks);

    toggleEmpty.addEventListener("click", function () {
      var showEmpty = toggleEmpty.getAttribute("aria-pressed") !== "true";
      toggleEmpty.setAttribute("aria-pressed", String(showEmpty));
      toggleEmpty.textContent = showEmpty ? "Show returning learner" : "Show new learner";
      full.hidden = showEmpty;
      empty.hidden = !showEmpty;
      updateView();
      announce(showEmpty ? "Showing new learner state." : "Showing returning learner state.");
    });
  }

  /* ---------- Language catalog ---------- */

  var LANGUAGES = [
    { id: "python", name: "Python", tier: "run" },
    { id: "javascript", name: "JavaScript", tier: "sample" },
    { id: "java", name: "Java", tier: "sample" },
    { id: "cpp", name: "C++", tier: "sample" },
    { id: "c", name: "C", tier: "soon" },
    { id: "csharp", name: "C#", tier: "sample" },
    { id: "typescript", name: "TypeScript", tier: "sample" },
    { id: "sql", name: "SQL", tier: "soon" },
    { id: "go", name: "Go", tier: "sample" },
    { id: "rust", name: "Rust", tier: "sample" },
    { id: "kotlin", name: "Kotlin", tier: "sample" },
    { id: "swift", name: "Swift", tier: "sample" },
    { id: "php", name: "PHP", tier: "sample" },
    { id: "ruby", name: "Ruby", tier: "sample" },
    { id: "r", name: "R", tier: "soon" },
    { id: "julia", name: "Julia", tier: "soon" },
    { id: "matlab", name: "MATLAB", tier: "soon" },
    { id: "dart", name: "Dart", tier: "soon" },
    { id: "scala", name: "Scala", tier: "soon" },
    { id: "haskell", name: "Haskell", tier: "soon" },
    { id: "elixir", name: "Elixir", tier: "soon" },
    { id: "clojure", name: "Clojure", tier: "soon" },
    { id: "fsharp", name: "F#", tier: "soon" },
    { id: "lua", name: "Lua", tier: "soon" },
    { id: "perl", name: "Perl", tier: "soon" },
    { id: "objectivec", name: "Objective-C", tier: "soon" },
    { id: "ada", name: "Ada", tier: "soon" },
    { id: "assembly", name: "Assembly", tier: "soon" },
    { id: "solidity", name: "Solidity", tier: "soon" },
    { id: "zig", name: "Zig", tier: "soon" },
    { id: "nim", name: "Nim", tier: "soon" },
    { id: "groovy", name: "Groovy", tier: "soon" },
    { id: "vbnet", name: "Visual Basic", tier: "soon" },
    { id: "fortran", name: "Fortran", tier: "soon" },
    { id: "cobol", name: "COBOL", tier: "soon" },
    { id: "prolog", name: "Prolog", tier: "soon" },
    { id: "scheme", name: "Scheme", tier: "soon" },
    { id: "ocaml", name: "OCaml", tier: "soon" },
    { id: "erlang", name: "Erlang", tier: "soon" },
    { id: "crystal", name: "Crystal", tier: "soon" },
    { id: "bash", name: "Bash", tier: "soon" },
    { id: "powershell", name: "PowerShell", tier: "soon" }
  ];

  var LANG_KEY = "cl-lang";

  var TIERS = [
    { id: "run", title: "Interactive today", note: "Six classes, the step-through lab and the practice question are authored in Python — the one language this prototype walks through line by line." },
    { id: "sample", title: "Reading mode", note: "All six classes written, with code samples up to functions — and collections in Python, JavaScript, Java and C++." },
    { id: "soon", title: "First program only", note: "All six classes written and a first program authored; later samples are not invented." }
  ];

  function langById(id) {
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].id === id) return LANGUAGES[i];
    }
    return null;
  }

  function lessonById(lessons, id) {
    if (!id) return null;
    for (var i = 0; i < lessons.length; i++) {
      if (lessons[i].id === id) return lessons[i];
    }
    return null;
  }

  function storedLangId() {
    try { return localStorage.getItem(LANG_KEY) || "python"; } catch (e) { return "python"; }
  }

  function queryParam(name) {
    var match = new RegExp("[?&]" + name + "=([^&]+)").exec(window.location.search);
    return match ? decodeURIComponent(match[1]) : "";
  }

  function languageFromUrl() {
    return queryParam("lang") || null;
  }

  function setLang(id, announceIt) {
    var lang = langById(id);
    if (!lang) return;
    try { localStorage.setItem(LANG_KEY, id); } catch (e) { /* private mode */ }
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang-chip]"), function (chip) {
      if (chip.tagName === "BUTTON") chip.setAttribute("aria-pressed", String(chip.getAttribute("data-lang") === id));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang-current]"), function (node) {
      node.textContent = lang.name;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lang-status]"), function (node) {
      node.textContent = lang.tier === "run"
        ? lang.name + " selected · six classes, lab and practice here today."
        : lang.tier === "sample"
          ? lang.name + " selected · reading mode: six classes, code through functions."
          : lang.name + " selected · six classes, first program only. No fake code.";
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-start-cta]"), function (link) {
      var href = link.getAttribute("href");
      var parts = href.split("?");
      var params = new URLSearchParams(parts[1] || "");
      params.set("lang", id);
      link.setAttribute("href", parts[0] + "?" + params.toString());
    });
    document.dispatchEvent(new CustomEvent("prototype:language", { detail: { lang: lang } }));
    if (announceIt) announce(lang.name + " selected.");
  }

  function chipMarkup(lang, compact) {
    var tier = lang.tier === "run" ? '<span class="lang-chip__tier">interactive</span>'
      : lang.tier === "sample" ? '<span class="lang-chip__tier">reading</span>' : "";
    var inner = '<span>' + lang.name + '</span>' + tier;
    if (!compact) {
      return '<a class="lang-chip" data-lang-chip data-lang="' + lang.id + '" href="language.html?lang=' +
        encodeURIComponent(lang.id) + '">' + inner + "</a>";
    }
    return '<button type="button" class="lang-chip" data-lang-chip data-lang="' + lang.id + '" aria-pressed="false">' +
      inner + "</button>";
  }

  function groupMarkup(compact) {
    var html = "";
    TIERS.forEach(function (tier) {
      var items = LANGUAGES.filter(function (l) { return l.tier === tier.id; });
      html += '<div class="lang-group" data-lang-group>' +
        '<div class="lang-group__head"><h3 class="lang-group__title">' + tier.title +
        ' <span class="pill">' + items.length + '</span></h3>' +
        (compact ? "" : '<p class="caption">' + tier.note + "</p>") +
        '</div><div class="lang-chips">' +
        items.map(function (lang) { return chipMarkup(lang, compact); }).join("") +
        "</div></div>";
    });
    return html;
  }

  function wireCatalogFilter(input, scope) {
    if (!input || !scope) return;
    input.addEventListener("input", function () {
      var q = input.value.trim().toLowerCase();
      var groups = scope.querySelectorAll("[data-lang-group]");
      Array.prototype.forEach.call(groups, function (group) {
        var visible = 0;
        Array.prototype.forEach.call(group.querySelectorAll("[data-lang-chip]"), function (chip) {
          var match = !q || chip.textContent.toLowerCase().indexOf(q) !== -1;
          chip.hidden = !match;
          if (match) visible += 1;
        });
        group.hidden = visible === 0;
      });
      var status = scope.querySelector("[data-lang-filter-status]");
      if (status) status.textContent = q ? "Filtering by “" + input.value.trim() + "”." : "Showing all " + LANGUAGES.length + " languages.";
      var empty = scope.querySelector("[data-lang-empty]");
      if (empty) empty.hidden = !(q && scope.querySelector("[data-lang-chip]:not([hidden])") === null);
    });
  }

  function mountCatalogGrids() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-language-catalog="grid"]'), function (host) {
      var groups = host.querySelector("[data-lang-groups]");
      if (!groups) return;
      groups.innerHTML = groupMarkup(false);
      wireCatalogFilter(host.querySelector("[data-lang-filter]"), host);
      var count = host.querySelector("[data-lang-count]");
      if (count) count.textContent = String(LANGUAGES.length);
    });
  }

  function mountCompactPickers() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-language-catalog="compact"]'), function (host) {
      host.classList.add("lang-picker");
      host.innerHTML = '<button type="button" class="btn btn-secondary btn-sm lang-picker__trigger" aria-haspopup="true" aria-expanded="false">' +
        '<span class="lang-picker__current" data-lang-current>Python</span>' +
        '<span class="caption">· ' + LANGUAGES.length + ' languages</span>' +
        '<span aria-hidden="true">▾</span></button>' +
        '<div class="popover lang-picker__panel" hidden>' +
        '<label class="sr-only" for="lang-picker-filter">Find a language</label>' +
        '<input class="input input--block" id="lang-picker-filter" type="search" placeholder="Find a language" data-lang-filter autocomplete="off">' +
        '<div class="lang-picker__list" data-lang-groups>' + groupMarkup(true) + '</div>' +
        '<p class="caption" data-lang-empty hidden>No language matches that name yet.</p>' +
        "</div>";
      wireCatalogFilter(host.querySelector("[data-lang-filter]"), host);
      var trigger = host.querySelector(".lang-picker__trigger");
      var panel = host.querySelector(".lang-picker__panel");
      trigger.addEventListener("click", function () {
        var open = panel.hidden;
        panel.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
        if (open) {
          var filter = panel.querySelector("input");
          if (filter) filter.focus();
        }
      });
      panel.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          panel.hidden = true;
          trigger.setAttribute("aria-expanded", "false");
          trigger.focus();
        }
      });
      document.addEventListener("click", function (event) {
        if (panel.hidden || host.contains(event.target)) return;
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      });
    });
  }

  function initCatalog() {
    mountCatalogGrids();
    mountCompactPickers();

    document.addEventListener("click", function (event) {
      var chip = event.target.closest ? event.target.closest("[data-lang-chip]") : null;
      if (!chip) return;
      setLang(chip.getAttribute("data-lang"), true);
      if (chip.tagName === "A") return;
      var panel = chip.closest(".lang-picker__panel");
      if (panel) {
        panel.hidden = true;
        var trigger = chip.closest(".lang-picker").querySelector(".lang-picker__trigger");
        if (trigger) {
          trigger.setAttribute("aria-expanded", "false");
          trigger.focus();
        }
      }
    });

    document.addEventListener("prototype:language", function (event) {
      var lang = event.detail.lang;
      var tab = document.querySelector('[data-tabs="languages"] [data-lang="' + lang.id + '"]');
      var note = document.getElementById("code-note");
      if (tab) {
        if (tab.getAttribute("aria-selected") !== "true") tab.click();
        if (note) { note.hidden = true; note.textContent = ""; }
      } else if (note) {
        if (lang.tier === "soon") {
          note.hidden = false;
          note.innerHTML = "<p><strong>" + lang.name + "</strong> has its six classes and a first program written, but not this snippet, " +
            "so the page shows Python. Nothing is invented.</p>";
        } else {
          note.hidden = true;
          note.textContent = "";
        }
      }
    });

    var initial = languageFromUrl() || storedLangId();
    setLang(initial, false);
  }

  /* ---------- Global search ---------- */

  var LANG_ALIASES = {
    python: "py",
    javascript: "js ecmascript browser",
    typescript: "ts",
    java: "jvm",
    cpp: "c++",
    csharp: "c# cs dotnet",
    go: "golang",
    rust: "cargo",
    ruby: "rb rails",
    kotlin: "kt android",
    swift: "ios apple",
    php: "laravel wordpress",
    r: "rstats statistics",
    julia: "scientific",
    matlab: "octave",
    dart: "flutter",
    scala: "spark jvm",
    haskell: "ghc functional",
    elixir: "phoenix beam",
    clojure: "clj lisp",
    fsharp: "f# dotnet",
    lua: "game scripting embedded",
    perl: "regexp text",
    objectivec: "objc cocoa",
    ada: "safety critical",
    assembly: "asm nasm x86",
    solidity: "ethereum contract blockchain",
    zig: "systems",
    nim: "native",
    groovy: "gradle jenkins",
    vbnet: "vb visual basic dotnet",
    fortran: "f90 numerical",
    cobol: "mainframe banking",
    prolog: "logic rules",
    scheme: "lisp teaching",
    ocaml: "ml functional",
    erlang: "beam telecom",
    crystal: "ruby-like native",
    bash: "sh shell unix terminal",
    powershell: "pwsh windows azure",
    c: "systems",
    sql: "database query tables"
  };

  function practiceHref(langId, classId) {
    var href = "practice.html?concept=" + encodeURIComponent(classId);
    return langId ? href + "&lang=" + encodeURIComponent(langId) : href;
  }

  function courseHref(langId, classId) {
    return "course.html?lang=" + encodeURIComponent(langId) +
      (classId ? "&class=" + encodeURIComponent(classId) : "");
  }

  function withParam(href, key, value) {
    return href + (href.indexOf("?") === -1 ? "?" : "&") + key + "=" + encodeURIComponent(value);
  }

  function languageTierLabel(lang) {
    return lang.tier === "run" ? "Interactive today"
      : lang.tier === "sample" ? "Reading mode" : "Reading mode · first program only";
  }

  function searchItems() {
    var items = [];
    var curriculum = window.WHYLINE_CURRICULUM;
    var lessons = curriculum && curriculum.classes ? curriculum.classes : [];

    LANGUAGES.forEach(function (lang) {
      var alias = LANG_ALIASES[lang.id] || "";
      items.push({
        title: lang.name + " — introduction",
        phrase: lang.name,
        kind: "Language",
        href: "language.html?lang=" + encodeURIComponent(lang.id),
        keywords: lang.name + " " + lang.id + " " + alias + " language introduction primer intro code " + lang.tier
      });
      lessons.forEach(function (lesson) {
        items.push({
          title: lesson.short + " in " + lang.name,
          phrase: lesson.short + " in " + lang.name,
          kind: "Class",
          href: courseHref(lang.id, lesson.id),
          keywords: [lesson.short, lesson.title, lesson.kicker, lang.name, lang.id, alias, "class lesson tutor"].join(" ")
        });
      });
    });

    var topics = window.WHYLINE_TOPICS || {};
    Object.keys(topics).forEach(function (id) {
      var topic = topics[id];
      items.push({
        title: topic.title + " — topic",
        phrase: topic.title,
        kind: "Topic",
        href: "topic.html?topic=" + encodeURIComponent(id),
        keywords: [topic.title, id, topic.aliases || "", topic.tagline || "", "topic tool guide"].join(" ")
      });
    });

    return items.concat([
      { title: "How Whyline works", kind: "Guide", href: "index.html#how", keywords: "what is this how to use guide start help beginner tour" },
      { title: "The six classes", kind: "Course", href: "course.html", keywords: "classes course syllabus order curriculum lessons path skip ahead" },
      { title: "Variables and values — primer", kind: "Concept", href: "variables.html", keywords: "variables assignment rebinding naming values primer" },
      { title: "Range boundaries — primer", kind: "Concept", href: "intro.html?concept=loops", keywords: "loops range off by one for while iteration boundary primer" },
      { title: "Step-through lab", kind: "Screen", href: "lesson.html", keywords: "lesson lab trace step debug interactive" },
      { title: "Placement: six questions", kind: "Screen", href: "placement.html", keywords: "diagnostic placement test quiz check what you know skip ahead six questions" },
      { title: "Your starting point", kind: "Screen", href: "start-result.html", keywords: "placement result starting point strengths shaky not covered" },
      { title: "Practice feedback", kind: "Screen", href: "practice.html", keywords: "practice hint solution misconception why wrong answer" },
      { title: "Dashboard: what next", kind: "Screen", href: "dashboard.html", keywords: "progress mastery review next" },
      { title: "Pick a language", kind: "Screen", href: "start.html", keywords: "start languages picker 42" }
    ]);
  }

  var SEARCH_STOPWORDS = ["in", "the", "a", "an", "of", "for", "to", "with", "and", "about"];

  function rankResults(query) {
    var tokens = query.split(/\s+/).filter(function (token) {
      return token && SEARCH_STOPWORDS.indexOf(token) === -1;
    });
    if (!tokens.length) tokens = query.split(/\s+/).filter(Boolean);

    function pattern(text, anchored) {
      var safe = text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("(^|[^a-z0-9])" + safe + (anchored ? "($|[^a-z0-9])" : ""));
    }

    var filters = tokens.map(function (token) { return pattern(token, false); });
    var ranked = [];
    var seen = {};

    searchItems().forEach(function (item) {
      if (seen[item.href]) return;
      var title = item.title.toLowerCase();
      var haystack = title + " " + item.keywords.toLowerCase();
      for (var i = 0; i < filters.length; i++) {
        if (!filters[i].test(haystack)) return;
      }
      var score = 0;
      if (item.phrase && item.phrase.toLowerCase() === query) score += 10;
      if (title === query) score += 14;
      else if (title.indexOf(query) === 0) score += 8;
      else if (title.indexOf(query) !== -1) score += 5;
      for (var t = 0; t < tokens.length; t++) {
        if (tokens[t].length < 3) continue;
        if (pattern(tokens[t], true).test(title)) score += 3;
      }
      seen[item.href] = true;
      ranked.push({ item: item, score: score });
    });

    ranked.sort(function (a, b) { return b.score - a.score; });
    // A multi-word query is a specific request: keep the strong matches only, so
    // “variables in java” does not trail off into “Variables in JavaScript”.
    if (tokens.length > 1 && ranked.length) {
      var top = ranked[0].score;
      ranked = ranked.filter(function (entry) { return entry.score >= top * 0.75; });
    }
    return ranked.slice(0, 8).map(function (entry) { return entry.item; });
  }

  function initSearch() {
    var input = document.getElementById("site-search");
    var panel = document.getElementById("search-panel");
    if (!input || !panel) return;
    var list = panel.querySelector(".search__list");
    var empty = panel.querySelector(".search__empty");
    var hint = panel.querySelector(".search__hint");
    var active = -1;

    function close() {
      panel.hidden = true;
      input.setAttribute("aria-expanded", "false");
      active = -1;
    }

    function setActive(links) {
      Array.prototype.forEach.call(links, function (link, i) {
        link.classList.toggle("is-active", i === active);
      });
      if (links[active]) links[active].focus();
    }

    function render() {
      var q = input.value.trim().toLowerCase();
      var results = q ? rankResults(q) : [];
      list.innerHTML = results.map(function (item, i) {
        return '<li><a class="search__result" href="' + item.href + '" data-result="' + i + '">' +
          "<span>" + item.title + '</span><span class="pill">' + item.kind + "</span></a></li>";
      }).join("");
      empty.hidden = results.length > 0;
      hint.hidden = results.length === 0;
      active = -1;
      if (q) {
        panel.hidden = false;
        input.setAttribute("aria-expanded", "true");
      } else {
        close();
      }
    }

    input.addEventListener("input", render);
    input.addEventListener("focus", function () { if (input.value.trim()) render(); });
    input.addEventListener("keydown", function (event) {
      var links = list.querySelectorAll("a");
      if (event.key === "Escape") {
        close();
        input.blur();
      } else if (event.key === "ArrowDown" && links.length) {
        event.preventDefault();
        active = (active + 1) % links.length;
        setActive(links);
      } else if (event.key === "ArrowUp" && links.length) {
        event.preventDefault();
        active = (active - 1 + links.length) % links.length;
        setActive(links);
      } else if (event.key === "Enter" && links.length) {
        event.preventDefault();
        window.location.href = links[active < 0 ? 0 : active].getAttribute("href");
      }
    });

    document.addEventListener("click", function (event) {
      if (panel.hidden) return;
      if (panel.contains(event.target) || event.target === input) return;
      close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      var target = event.target;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      event.preventDefault();
      input.focus();
    });
  }

  /* ---------- Chrome mounts ---------- */

  function mountSearch() {
    var host = document.querySelector("[data-search-mount]");
    if (!host) return;
    host.innerHTML = '<div class="search">' +
      '<label class="sr-only" for="site-search">Search languages, classes and topics</label>' +
      '<input id="site-search" class="search__input" type="search" placeholder="Search — “variables in Java”, Docker…" autocomplete="off" aria-controls="search-panel" aria-expanded="false">' +
      '<kbd class="search__kbd" aria-hidden="true">/</kbd>' +
      '<div class="popover search__panel" id="search-panel" hidden>' +
      '<ul class="search__list"></ul>' +
      '<p class="search__empty caption" hidden>No matches. Try “variables in Java”, “Docker” or “loops”.</p>' +
      '<p class="search__hint caption">↑↓ move · Enter opens · Esc closes</p>' +
      "</div></div>";
  }

  function mountAccount() {
    var host = document.querySelector("[data-account-mount]");
    if (!host) return;
    host.className = "account";
    host.innerHTML = '<button class="account__btn" type="button" aria-haspopup="true" aria-expanded="false">' +
      '<span class="avatar" aria-hidden="true">G</span><span class="account__label">Guest</span></button>' +
      '<div class="popover account__panel" hidden>' +
      '<p class="card__title">Browsing as a guest</p>' +
      '<p class="caption">Accounts arrive with the app. This prototype keeps every choice on your device — no email, no password, no tracking.</p>' +
      '<a class="link-quiet" href="index.html#notes">What is real vs demo</a>' +
      "</div>";
    var trigger = host.querySelector(".account__btn");
    var panel = host.querySelector(".account__panel");
    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = panel.hidden;
      panel.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        var link = panel.querySelector("a");
        if (link) link.focus();
      }
    });
    panel.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (panel.hidden || host.contains(event.target)) return;
      panel.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Focus session (lock-in) ---------- */

  var SESSION_KEY = "cl-session";

  function readSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeSession(session) {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (e) { /* private mode */ }
  }

  function finishSession(session, endedAt, status) {
    if (!session) return;
    var planned = Number(session.minutes) || Math.round((session.endsAt - (session.startedAt || session.endsAt)) / 60000);
    var startedAt = Number(session.startedAt) || (session.endsAt - planned * 60000);
    var elapsed = Math.max(1, Math.min(planned, Math.ceil((endedAt - startedAt) / 60000)));
    saveSessionRecord({
      v: 1,
      startedAt: startedAt,
      endedAt: endedAt,
      plannedMinutes: planned,
      minutes: elapsed,
      status: status
    });
    document.dispatchEvent(new CustomEvent("prototype:sessions"));
  }

  function mountSession() {
    var host = document.querySelector("[data-session-mount]");
    if (!host) return;
    host.innerHTML = '<button class="btn btn-secondary btn-sm session-btn" type="button" id="lockin-open" aria-haspopup="dialog">' +
      '<span class="session-btn__dot" aria-hidden="true"></span><span data-session-label>Lock in</span></button>';

    var dialog = document.createElement("dialog");
    dialog.className = "dialog";
    dialog.id = "lockin";
    dialog.setAttribute("aria-labelledby", "lockin-title");
    dialog.innerHTML = '<div class="dialog__panel">' +
      '<button class="dialog__close" type="button" aria-label="Close" data-lockin-close>✕</button>' +
      '<p class="eyebrow">Focus session</p>' +
      '<h2 class="section-title" id="lockin-title">How long are you going to lock in?</h2>' +
      '<p class="muted">One concept, one tab, no notifications. The timer is a nudge — you can stop any time.</p>' +
      '<div class="lockin-options" role="radiogroup" aria-label="Session length">' +
      '<label class="lockin-option"><input type="radio" name="locklen" value="15"><span class="lockin-option__time">15 min</span><span class="caption">A quick review</span></label>' +
      '<label class="lockin-option"><input type="radio" name="locklen" value="30" checked><span class="lockin-option__time">30 min</span><span class="caption">One concept</span></label>' +
      '<label class="lockin-option"><input type="radio" name="locklen" value="60"><span class="lockin-option__time">1 hr</span><span class="caption">Deep dive</span></label>' +
      "</div>" +
      '<p class="callout callout--info" data-session-state hidden></p>' +
      '<p class="caption" data-session-month></p>' +
      '<div class="cluster">' +
      '<button class="btn btn-primary" type="button" id="lockin-start">Lock in · 30 min</button>' +
      '<button class="btn btn-ghost" type="button" id="lockin-end" hidden>End session</button>' +
      '<button class="btn btn-ghost" type="button" data-lockin-close>Not now</button>' +
      "</div></div>";
    document.body.appendChild(dialog);
  }

  function initSession() {
    var openBtn = document.getElementById("lockin-open");
    var dialog = document.getElementById("lockin");
    if (!openBtn || !dialog) return;
    var label = openBtn.querySelector("[data-session-label]");
    var startBtn = dialog.querySelector("#lockin-start");
    var endBtn = dialog.querySelector("#lockin-end");
    var state = dialog.querySelector("[data-session-state]");
    var radios = dialog.querySelectorAll('input[name="locklen"]');
    var timer = null;

    function fmt(ms) {
      var seconds = Math.max(0, Math.ceil(ms / 1000));
      var minutes = Math.floor(seconds / 60);
      var rest = seconds % 60;
      return minutes + ":" + (rest < 10 ? "0" : "") + rest;
    }

    function selectedMinutes() {
      var checked = dialog.querySelector('input[name="locklen"]:checked');
      return checked ? Number(checked.value) : 30;
    }

    function paint() {
      var session = readSession();
      var monthLine = dialog.querySelector("[data-session-month]");
      if (monthLine) {
        var activeMinutes = session ? Math.max(0, (Date.now() - (session.startedAt || Date.now())) / 60000) : 0;
        monthLine.textContent = "This month: " + formatDuration(minutesThisMonth() + activeMinutes) + " locked in on this device.";
      }
      if (session && session.endsAt <= Date.now()) {
        finishSession(session, session.endsAt, "completed");
        writeSession(null);
        session = null;
        announce("Focus session complete. Nice work.");
      }
      if (!session) {
        openBtn.classList.remove("is-running");
        if (label) label.textContent = "Lock in";
        openBtn.setAttribute("aria-label", "Start a focus session");
        if (timer) { window.clearInterval(timer); timer = null; }
        if (state) { state.hidden = true; state.textContent = ""; }
        if (endBtn) endBtn.hidden = true;
        if (startBtn) { startBtn.hidden = false; startBtn.textContent = "Lock in · " + selectedMinutes() + " min"; }
        Array.prototype.forEach.call(radios, function (radio) { radio.disabled = false; });
        return;
      }
      var left = fmt(session.endsAt - Date.now());
      openBtn.classList.add("is-running");
      if (label) label.textContent = left;
      openBtn.setAttribute("aria-label", "Focus session running, " + left + " left. Open options.");
      if (state) { state.hidden = false; state.textContent = "Session running — " + left + " left. End it any time; nothing is locked."; }
      if (endBtn) endBtn.hidden = false;
      if (startBtn) startBtn.hidden = true;
      Array.prototype.forEach.call(radios, function (radio) { radio.disabled = true; });
      if (!timer) timer = window.setInterval(paint, 1000);
    }

    openBtn.addEventListener("click", function () {
      paint();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });

    Array.prototype.forEach.call(dialog.querySelectorAll("[data-lockin-close]"), function (btn) {
      btn.addEventListener("click", function () {
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
        openBtn.focus();
      });
    });

    Array.prototype.forEach.call(radios, function (radio) {
      radio.addEventListener("change", function () {
        if (startBtn && !startBtn.hidden) startBtn.textContent = "Lock in · " + selectedMinutes() + " min";
      });
    });

    if (startBtn) {
      startBtn.addEventListener("click", function () {
        var minutes = selectedMinutes();
        writeSession({ startedAt: Date.now(), endsAt: Date.now() + minutes * 60000, minutes: minutes });
        paint();
        if (typeof dialog.close === "function") dialog.close();
        announce("Locked in for " + minutes + " minutes.");
      });
    }

    if (endBtn) {
      endBtn.addEventListener("click", function () {
        finishSession(readSession(), Date.now(), "ended");
        writeSession(null);
        paint();
        announce("Session ended. Time still counts toward this month.");
      });
    }

    document.addEventListener("click", function (event) {
      var opener = event.target.closest ? event.target.closest("[data-open-lockin]") : null;
      if (!opener) return;
      event.preventDefault();
      paint();
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });

    paint();
  }

  function initLiveStats() {
    var host = document.getElementById("dashboard-live");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data || !Array.isArray(data.classes)) return;

    var results = readResults();
    var month = minutesThisMonth();
    var monthSessions = readSessionRecords().filter(function (record) {
      return monthKey(record.startedAt) === monthKey(Date.now());
    });
    var overview = masteryOverview(data.classes, results);
    /* One language per card: the same one the mastery number uses. */
    var mine = results.filter(function (result) { return result.lang === overview.lang.id; });
    var correct = mine.filter(function (result) { return result.correct; });

    setTextIn(host, "[data-live-month]", formatDuration(month));
    setTextIn(host, "[data-live-sessions]", String(monthSessions.length));
    setTextIn(host, "[data-live-attempts]", String(mine.length));
    setTextIn(host, "[data-live-correct]", String(correct.length));
    setTextIn(host, "[data-live-mastered]", String(overview.mastered));
    setTextIn(host, "[data-live-mastered-word]", overview.mastered === 1 ? "class" : "classes");
    setTextIn(host, "[data-live-mastered-lang]", "in " + overview.lang.name);
    setTextIn(host, "[data-live-attempts-lang]", overview.lang.name);

    var recent = host.querySelector("[data-live-recent]");
    if (!recent) return;
    /* Same language as the counts above, so the card tells one story. */
    var recentNote = host.querySelector("[data-live-recent-note]");
    if (!mine.length) {
      recent.innerHTML = "";
      if (recentNote) {
        recentNote.textContent = "No answers saved in " + overview.lang.name +
          " yet. Answer one in a class or in practice and it appears here.";
      }
      return;
    }
    if (recentNote) recentNote.textContent = "Latest answers in " + overview.lang.name + ".";
    var newestFirst = mine.slice().sort(function (a, b) {
      return (Date.parse(b.at) || 0) - (Date.parse(a.at) || 0);
    });
    recent.innerHTML = newestFirst.slice(0, 3).map(function (result) {
      var when = result.at ? new Date(result.at).toLocaleDateString(undefined, { day: "numeric", month: "short" }) : "—";
      var verdict = result.correct ? "correct" : result.unsure ? "not sure" : "saved for review";
      return '<li><span class="pill">' + when + '</span> ' +
        (result.conceptTitle || result.concept) + " · " + verdict + "</li>";
    }).join("");
  }

  /* The six-question check is evidence too: with no saved answers, start at the
     first class it left shaky, then at the first it left blank. */
  function placementStart(lessons, record) {
    if (!record) return null;
    var lang = langById(record.lang) || langById("python");
    var answered = {};
    (record.answers || []).forEach(function (answer) {
      if (answer && lessonById(lessons, answer.class)) answered[answer.class] = answer.correct === true;
    });
    var shaky = lessons.filter(function (lesson) { return answered[lesson.id] === false; })[0];
    var blank = lessons.filter(function (lesson) { return !(lesson.id in answered); })[0];
    if (shaky) {
      return { lesson: shaky, lang: lang, why: "The six-question check flagged class " + shaky.n + " · " + shaky.short + ". Start there; the rest of the course comes after it." };
    }
    if (blank) {
      return { lesson: blank, lang: lang, why: "The six-question check left class " + blank.n + " unanswered, so it is the first thing to meet. Nothing is scored." };
    }
    return { lesson: lessons[0], lang: lang, why: "The six-question check found nothing shaky. Class 1 is where the course starts; skip ahead to any class you like." };
  }

  /* ---------- Dashboard: real progress from saved answers ---------- */

  function initDashboardProgress() {
    var host = document.getElementById("dashboard-real");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data || !Array.isArray(data.classes)) return;
    var lessons = data.classes;
    var shownLangId = readDashLang();
    function setText(selector, value) { setTextIn(host, selector, value); }

    function render() {
      var results = readResults();
      var overview = masteryOverview(lessons, results);
      var lang = overview.lang;
      var mastered = overview.mastered;
      var due = overview.due;
      var states = overview.states;
      var next = overview.next;

      /* The counts, path and next step all switch language with no visible cue;
         say it once, when it actually changes. */
      if (shownLangId && shownLangId !== lang.id) {
        announce("Dashboard now shows " + lang.name + ", " +
          (overview.mine ? "the language of your most recent answer" : "the language you chose") + ".",
          document.readyState === "complete" ? 0 : 400);
      }
      if (shownLangId !== lang.id) {
        shownLangId = lang.id;
        writeDashLang(lang.id);
      }

      var lead = document.querySelector("[data-dash-lead]");
      if (lead) {
        lead.textContent = !results.length
          ? "No answers saved yet in " + lang.name + ". Here is where to start."
          : mastered === lessons.length
            ? "All " + lessons.length + " classes mastered in " + lang.name + ". Nothing is due."
            : mastered + " of " + lessons.length + " classes mastered in " + lang.name + ". Here is the one thing worth doing next.";
      }

      var placed = results.length ? null : placementStart(lessons, readPlacement());
      var start = placed || {
        lesson: lessons[0],
        lang: lang,
        why: "No answers saved yet. Open class " + lessons[0].n + ", or take the six-question check to skip what you know."
      };
      var target = next ? next.lesson : lessons[lessons.length - 1];
      setText("[data-real-next-title]", !results.length
        ? "Start with class " + start.lesson.n + " · " + start.lesson.short
        : next ? "Class " + next.lesson.n + " · " + next.lesson.short : "All six classes cleared");
      setText("[data-real-next-why]", !results.length
        ? start.why
        : next
          ? (next.needsWork
            ? "Your last answer here was off or “not sure”. A correct answer now, then another on a later day, clears it."
            : "Not cleared yet. One correct answer, then another on a later day, clears it.")
          : "Nothing is due. Re-open any class or re-take a check whenever you want.");
      setText("[data-real-lang]", (!results.length ? start.lang : lang).name);

      var nextLink = host.querySelector("[data-real-next]");
      if (nextLink) {
        nextLink.setAttribute("href", !results.length
          ? courseHref(start.lang.id, start.lesson.id)
          : next ? courseHref(lang.id, target.id) : courseHref(lang.id));
        nextLink.textContent = !results.length
          ? "Open class " + start.lesson.n
          : next ? "Open class " + target.n : "Back to the six classes";
      }
      var practiceLink = host.querySelector("[data-real-practice]");
      if (practiceLink) {
        practiceLink.setAttribute("href", practiceHref(!results.length ? start.lang.id : lang.id,
          !results.length ? start.lesson.id : target.id));
        practiceLink.textContent = "Practise class " + (!results.length ? start.lesson.n : target.n);
      }

      setText("[data-real-mastered]", String(mastered));
      var bar = host.querySelector("[data-real-progress]");
      if (bar) {
        bar.setAttribute("aria-valuenow", String(mastered));
        bar.setAttribute("aria-valuetext", mastered + " of " + lessons.length + " classes mastered");
        var fill = bar.querySelector(".progress__fill");
        if (fill) fill.style.width = Math.round((mastered / lessons.length) * 100) + "%";
      }

      setText("[data-real-review-count]", String(due.length));
      setText("[data-real-review-note]", due.length
        ? (due.length === 1 ? "class with an answer to redo" : "classes with an answer to redo")
        : "nothing to redo right now");
      var reviewLink = host.querySelector("[data-real-review]");
      if (reviewLink) {
        reviewLink.hidden = !due.length;
        if (due.length) {
          reviewLink.setAttribute("href", practiceHref(lang.id, due[0].lesson.id));
          reviewLink.textContent = "Review class " + due[0].lesson.n;
        }
      }

      var last = latestResult(results);
      var resumeLine = host.querySelector("[data-real-resume-line]");
      if (resumeLine) {
        resumeLine.hidden = !last;
        if (last) {
          var lastLesson = lessonById(lessons, last.concept);
          var when = host.querySelector("[data-real-resume-when]");
          if (when) {
            when.textContent = last.at
              ? new Date(last.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })
              : "earlier";
          }
          var resume = host.querySelector("[data-real-resume]");
          if (resume) {
            resume.setAttribute("href", courseHref(last.lang || "python", last.concept));
            resume.textContent = lastLesson ? "resume class " + lastLesson.n + " · " + lastLesson.short : "resume";
          }
        }
      }

      /* The reasoning travels with the record, so a learner who left the page
         can still read why their last answer was wrong. A record from an older
         build has none; the card says so and does not guess a reason. */
      var explain = host.querySelector("[data-real-last]");
      if (explain) {
        explain.hidden = !last || last.correct;
        if (!explain.hidden) {
          var explainLesson = lessonById(lessons, last.concept);
          setTextIn(explain, "[data-real-last-where]", explainLesson
            ? "Class " + explainLesson.n + " · " + explainLesson.short
            : (last.conceptTitle || "Your last class"));
          setTextIn(explain, "[data-real-last-title]", last.why
            ? (last.unsure ? "Why “not sure” was a fair answer" : "Why your last answer was wrong")
            : "Your last answer");
          var lastQuestion = explain.querySelector("[data-real-last-question]");
          lastQuestion.hidden = !last.question;
          lastQuestion.textContent = last.question || "";
          setTextIn(explain, "[data-real-last-answer]", last.unsure
            ? "You marked this one not sure"
            : "You answered: " + last.answer);
          /* “Not sure” gave no answer to fail, so the heading must not say one
             did. */
          setTextIn(explain, "[data-real-last-why-title]", last.unsure
            ? "Why waiting was fair"
            : "Why that answer fails");
          explain.querySelector("[data-real-last-why-wrap]").hidden = !last.why;
          setTextIn(explain, "[data-real-last-why]", last.why || "");
          explain.querySelector("[data-real-last-truth-wrap]").hidden = !last.truth;
          setTextIn(explain, "[data-real-last-truth]", last.truth || "");
          explain.querySelector("[data-real-last-missing]").hidden = !!last.why;
          var again = explain.querySelector("[data-real-last-practice]");
          if (again && explainLesson) again.setAttribute("href", practiceHref(last.lang || lang.id, explainLesson.id));
        }
      }

      var path = host.querySelector("[data-real-path]");
      if (path) {
        path.textContent = "";
        states.forEach(function (state) {
          var row = node("div", "module-row");
          var label = node("span", null, "Class " + state.lesson.n);
          label.setAttribute("style", "min-width: 5.5rem; font-weight: 600");
          row.appendChild(label);
          var cluster = node("span", "cluster");
          cluster.setAttribute("aria-hidden", "true");
          cluster.appendChild(node("span", state.cleared ? "dot dot--done" : state.attempts ? "dot dot--part" : "dot"));
          row.appendChild(cluster);
          row.appendChild(node("span", "sr-only", state.lesson.short + ": " +
            (state.cleared ? "mastered" : state.attempts ? "in progress" : "not started")));
          row.appendChild(node("span", "caption", state.lesson.short));
          path.appendChild(row);
        });
      }

      var emptyNote = host.querySelector("[data-real-empty]");
      if (emptyNote) emptyNote.hidden = results.length > 0;
    }

    render();
    document.addEventListener("prototype:results", render);
  }

  /* ---------- Export or clear the on-device record ---------- */

  function initDataControls() {
    var exportBtn = document.querySelector("[data-export]");
    var resetBtn = document.querySelector("[data-reset]");
    if (!exportBtn || !resetBtn) return;

    exportBtn.addEventListener("click", function () {
      var dump = {
        exportedAt: new Date().toISOString(),
        results: readResults(),
        sessions: readSessionRecords(),
        placement: readPlacement()
      };
      var url = URL.createObjectURL(new Blob([JSON.stringify(dump, null, 2)], { type: "application/json" }));
      var link = node("a");
      link.href = url;
      link.download = "whyline-data.json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
      announce("Data exported as a JSON file.");
    });

    /* Clearing cannot be undone, so ask before it happens. */
    resetBtn.addEventListener("click", function () {
      var sure = window.confirm("Clear all saved data in this browser? This removes your answers, focus time and placement. It cannot be undone.");
      if (!sure) return;
      [RESULTS_KEY, SESSIONS_KEY, SESSION_KEY, PLACEMENT_KEY, DASH_LANG_KEY].forEach(function (key) {
        try { localStorage.removeItem(key); } catch (e) { /* private mode */ }
      });
      window.location.reload();
    });
  }

  /* ---------- Start: continue where this device left off ---------- */

  function initStartResume() {
    var cta = document.querySelector("[data-start-cta]");
    var note = document.querySelector("[data-start-resume]");
    var data = window.WHYLINE_CURRICULUM;
    if (!cta || !data || !Array.isArray(data.classes)) return;
    var last = latestResult(readResults());
    var lesson = last ? lessonById(data.classes, last.concept) : null;
    if (!lesson) return;
    var lastLang = langById(last.lang) || langById("python");

    function paint(chosen) {
      var label = cta.querySelector("[data-start-label]");
      if (chosen.id !== lastLang.id) {
        if (label) label.textContent = "Start with " + chosen.name + " · introduction first";
        cta.setAttribute("href", "language.html?lang=" + encodeURIComponent(chosen.id));
        if (note) note.hidden = true;
        return;
      }
      if (label) label.textContent = "Continue class " + lesson.n + " · " + lastLang.name;
      cta.setAttribute("href", courseHref(lastLang.id, lesson.id));
      if (note) {
        note.hidden = false;
        note.textContent = "Your last answer was class " + lesson.n + " · " + lesson.short +
          " in " + lastLang.name + ". Pick another language below to start there instead.";
      }
    }

    paint(langById(storedLangId()) || lastLang);
    document.addEventListener("prototype:language", function (event) { paint(event.detail.lang); });
  }

  /* ---------- Language introduction page ---------- */

  function initLanguageIntro() {
    var host = document.querySelector("[data-language-intro]");
    if (!host) return;
    var data = window.WHYLINE_LANGUAGE_INTROS || {};

    function setText(selector, value) {
      Array.prototype.forEach.call(host.querySelectorAll(selector), function (node) {
        node.textContent = value;
      });
    }

    function render(lang) {
      if (!lang) return;
      var intro = data[lang.id];
      if (!intro) return;

      var tierLabel = languageTierLabel(lang);
      var runsText = lang.tier === "run" ? "Six classes, the step-by-step lab and the practice question are authored here."
        : lang.tier === "sample" ? "Six classes written, with code samples up to functions."
          : "Six classes and a first program written; later samples are not authored yet.";

      setText("[data-intro-name]", lang.name);
      setText("[data-intro-tagline]", intro.tagline);
      setText("[data-intro-what]", intro.what);
      setText("[data-intro-tier]", tierLabel);
      setText("[data-intro-tier-note]", "Beginner-friendly");
      setText("[data-intro-runs]", runsText);
      var curriculum = window.WHYLINE_CURRICULUM;
      var fallback = curriculum && curriculum.samples && curriculum.samples[lang.id]
        ? curriculum.samples[lang.id].start : null;
      var sample = intro.sample ? { code: intro.sample, note: intro.sampleNote || "" } : fallback;

      setText("[data-intro-sample-status]", sample ? "Included — first program" : "Not yet — no fake code");

      var uses = host.querySelector("[data-intro-uses]");
      if (uses) {
        uses.textContent = "";
        (intro.uses || []).forEach(function (use) {
          var pill = document.createElement("span");
          pill.className = "pill";
          pill.textContent = use;
          uses.appendChild(pill);
        });
      }

      var codeWrap = host.querySelector("[data-intro-code-wrap]");
      var code = host.querySelector("[data-intro-code]");
      var codeNote = host.querySelector("[data-intro-code-note]");
      var noCode = host.querySelector("[data-intro-no-code]");
      if (sample && codeWrap && code) {
        code.textContent = "";
        paintCode(code, Array.isArray(sample.code) ? sample.code.join("\n") : sample.code, lang.id);
        codeWrap.hidden = false;
        if (codeNote) codeNote.textContent = sample.note || "";
        if (noCode) noCode.hidden = true;
      } else {
        if (codeWrap) codeWrap.hidden = true;
        if (noCode) noCode.hidden = false;
      }

      var vizHost = host.querySelector("[data-intro-viz]");
      if (vizHost && window.WHYLINE_VISUALS) {
        vizHost.textContent = "";
        var viz = window.WHYLINE_VISUALS.create("start", {
          code: sample && sample.code
            ? (Array.isArray(sample.code) ? sample.code : [sample.code])
            : null,
          language: lang.name
        });
        if (viz) vizHost.appendChild(viz);
      }

      renderClasses(lang);

      Array.prototype.forEach.call(host.querySelectorAll("[data-intro-path-lang], [data-intro-start]"), function (link) {
        var parts = link.getAttribute("href").split("?");
        var params = new URLSearchParams(parts[1] || "");
        params.set("lang", lang.id);
        link.setAttribute("href", parts[0] + "?" + params.toString());
      });

      document.title = lang.name + " · language introduction · Whyline prototype";
      try { history.replaceState(null, "", "?lang=" + encodeURIComponent(lang.id)); } catch (e) { /* file URL */ }
    }

    function renderClasses(lang) {
      var list = host.querySelector("[data-intro-classes]");
      var data = window.WHYLINE_CURRICULUM;
      if (!list || !data) return;
      list.textContent = "";
      data.classes.forEach(function (lesson) {
        var link = node("a", "card card__link");
        link.setAttribute("href", courseHref(lang.id, lesson.id));
        var spread = node("div", "spread");
        var body = node("div", "stack");
        body.setAttribute("style", "gap: var(--space-1)");
        body.appendChild(node("span", "pill", "Class " + lesson.n + " · " + lesson.minutes + " min"));
        body.appendChild(node("h3", "card__title", lesson.title));
        body.appendChild(node("p", "muted", lesson.goal));
        spread.appendChild(body);
        var arrow = node("span", null, "→");
        arrow.setAttribute("aria-hidden", "true");
        arrow.setAttribute("style", "font-size: 1.5rem");
        spread.appendChild(arrow);
        link.appendChild(spread);
        list.appendChild(link);
      });
    }

    var initial = langById(languageFromUrl() || storedLangId()) || langById("python");
    setLang(initial.id, false);
    render(initial);

    document.addEventListener("prototype:language", function (event) {
      render(event.detail.lang);
      announce(event.detail.lang.name + " introduction shown.");
    });
  }

  function initIntro() {
    var note = document.getElementById("intro-scope");
    if (!note) return;
    var match = /[?&]concept=([^&]+)/.exec(window.location.search);
    var concept = match ? decodeURIComponent(match[1]) : "loops";
    var authored = ["loops", "range-boundaries", "loops.range_boundaries"];
    if (authored.indexOf(concept) === -1) {
      note.hidden = false;
      note.textContent = "This prototype authors the Range boundaries primer only. The “" + concept +
        "” primer uses the same template and is not written yet.";
    }
  }

  /* ---------- Course page: six classes, any language ---------- */

  /* ---------- Reasoning check (course pages and primers) ---------- */

  function feedbackBlock(title, text) {
    var block = node("div", "feedback__block");
    block.appendChild(node("h3", null, title));
    block.appendChild(node("p", null, text));
    return block;
  }

  /* One radio row, shared by the class check, the practice drill and the topic
     check: hidden radio, drawn mark, option text. `flags` become data
     attributes so a submit handler can find the correct and unsure answers. */
  function optionRow(group, name, text, value, flags) {
    flags = flags || {};
    var label = node("label", "option");
    var input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    if (flags.correct) input.setAttribute("data-correct", "true");
    if (flags.unsure) input.setAttribute("data-unsure", "true");
    var mark = node("span", "option-mark");
    mark.setAttribute("aria-hidden", "true");
    label.appendChild(input);
    label.appendChild(mark);
    label.appendChild(node("span", "option-text", text));
    group.appendChild(label);
  }

  /* Practice and the topic check mark the chosen answer, show the right one
     when the choice was wrong, and clear the marks when the learner retries.
     A class check saves its answer instead of offering a retry, so it does not
     use this. */
  function markSheet(form, name) {
    function clear() {
      Array.prototype.forEach.call(form.querySelectorAll(".option"), function (label) {
        label.classList.remove("is-correct", "is-wrong");
        var old = label.querySelector(".option-verdict");
        if (old) old.remove();
      });
    }
    function mark(chosen, correct) {
      clear();
      Array.prototype.forEach.call(form.querySelectorAll('input[name="' + name + '"]'), function (input) {
        var label = input.closest(".option");
        if (!label) return;
        var isCorrect = input.getAttribute("data-correct") === "true";
        if (input === chosen) label.classList.add(correct ? "is-correct" : "is-wrong");
        else if (isCorrect) label.classList.add("is-correct");
        if (input === chosen || isCorrect) {
          label.appendChild(node("span", "option-verdict", isCorrect ? "✓ Correct" : "✕ Your answer"));
        }
      });
    }
    return { clear: clear, mark: mark };
  }

  /* The same check is used on the class page and in placement, so resolving the
     language-specific variant happens once, here. `shared` says the wording is
     not this language's; `neutral` says the shown variant makes no language
     claim at all, so nothing needs captioned as somebody else's words. */
  function resolveCheck(lesson, lang) {
    var base = lesson.check;
    var own = base.checkBy && lang ? base.checkBy[lang.id] : null;
    if (own) return { check: own, code: own.code, shared: false, neutral: false };
    /* Python is the wording the shared check is written in, so it reads the base
       itself; every other language without its own version gets the neutral one. */
    if (base.shared && lang && lang.id !== "python") {
      return { check: base.shared, code: null, shared: true, neutral: true };
    }
    var ownCode = lang && base.codeBy ? base.codeBy[lang.id] : null;
    return { check: base, code: ownCode || base.code, shared: !ownCode, neutral: false };
  }

  /* Saying it on the question is the honest alternative to inventing a
     language's version: the reader is told which language they are reading. */
  function sharedCheckNote(lang) {
    return node("p", "caption", "Written in Python — this is the Python version of the question, " +
      "code and feedback included. The reasoning carries over to " + lang.name +
      ", though the error looks different there.");
  }

  /* A neutral variant speaks in positions, not error names, and carries its own
     note in the data — that is what the caption has to say about it. */
  function checkNote(resolved, lang) {
    if (resolved.neutral) return node("p", "caption", resolved.check.note);
    if (lang && lang.id !== "python" && resolved.shared) return sharedCheckNote(lang);
    return null;
  }

  function renderCheck(lesson, lang) {
    var resolved = resolveCheck(lesson, lang);
    var check = resolved.check;
    var code = resolved.code;
    var correctIndex = 0;
    check.options.forEach(function (option, index) {
      if (option.correct) correctIndex = index;
    });

    var section = node("section", "stack");
    section.appendChild(node("h2", "section-title", "Check your reasoning — no score"));
    section.appendChild(node("p", "muted", "Pick the answer closest to your thinking — the feedback starts there, not at the right answer."));
    var savedNote = node("p", "caption", "Saved on this device when you submit — you can change your answer any time.");
    var note = checkNote(resolved, lang);
    if (note) section.appendChild(note);

    var form = node("form", "card card--pad-lg stack");
    form.setAttribute("novalidate", "");
    var group = node("fieldset", "option-group");
    group.appendChild(node("legend", null, check.q));
    if (code) group.appendChild(codePre(code.join("\n"), lang.id));
    var name = "reason-" + lesson.id;
    check.options.forEach(function (option, index) {
      optionRow(group, name, option.label, String(index));
    });
    form.appendChild(group);

    var actions = node("div", "spread");
    actions.appendChild(savedNote);
    var submit = node("button", "btn btn-primary", "Check my reasoning");
    submit.type = "submit";
    actions.appendChild(submit);
    form.appendChild(actions);

    var feedback = node("div", "feedback");
    feedback.hidden = true;
    form.appendChild(feedback);
    var lastSaved = "";
    section.appendChild(form);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var chosen = form.querySelector('input[name="' + name + '"]:checked');
      if (!chosen) {
        announce("Choose the answer closest to your thinking.");
        group.querySelector("input").focus();
        return;
      }

      var picked = check.options[Number(chosen.value)];
      var explanation = answerExplanation(check, picked);
      var labels = group.querySelectorAll(".option");
      Array.prototype.forEach.call(labels, function (label) {
        label.className = "option";
      });
      chosen.parentNode.classList.add(picked.correct ? "is-correct" : "is-wrong");
      if (!picked.correct) labels[correctIndex].classList.add("is-correct");

      feedback.textContent = "";
      feedback.hidden = false;
      feedback.setAttribute("data-tone", picked.correct ? "success" : "danger");
      var heading = node("h3", "feedback__heading", picked.correct
        ? "✓ Correct — and here's why"
        : "✕ Not yet — here's the reasoning to fix");
      heading.tabIndex = -1;
      feedback.appendChild(heading);
      feedback.appendChild(feedbackBlock(picked.correct ? "What happens" : "Why that reasoning fails", picked.why));
      if (!picked.correct) {
        feedback.appendChild(feedbackBlock("What actually happens", check.options[correctIndex].why));
      }
      feedback.appendChild(feedbackBlock("The rule to keep", check.takeaway));

      /* A class check is a real attempt, so it feeds mastery and the dashboard. */
      var justSaved = lastSaved !== picked.label;
      if (justSaved) {
        lastSaved = picked.label;
        saveResult({
          v: 1,
          at: new Date().toISOString(),
          lang: lang.id,
          concept: lesson.id,
          conceptTitle: lesson.short,
          item: lesson.n,
          answer: picked.label,
          correct: !!picked.correct,
          unsure: false,
          hintsUsed: 0,
          question: explanation.question,
          why: explanation.why,
          truth: explanation.truth
        });
      }
      var mastery = masteryFor(lesson.id, lang.id);
      feedback.appendChild(node("p", "attempt-note", mastery.days >= 2
        ? "Saved on this device · mastery cleared — two correct answers on different days."
        : picked.correct
          ? "Saved on this device · 1 of 2 correct for mastery. A second correct on another day clears it."
          : "Saved on this device · added to your review queue. No penalty, no score."));

      heading.focus();
      announce(justSaved
        ? savedAnswerMessage(lesson, lang, picked.correct, false, mastery)
        : "This answer is already saved on this device.");
    });

    return section;
  }

  function initCheck() {
    var host = document.querySelector("[data-check]");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data) return;
    var id = host.getAttribute("data-check");
    var lesson = data.classes.filter(function (item) { return item.id === id; })[0];
    if (!lesson) return;
    host.appendChild(renderCheck(lesson, langById(languageFromUrl() || storedLangId()) || langById("python")));
  }

  /* ---------- Placement: six questions, one per class ---------- */

  function readPlacement() {
    try {
      var raw = localStorage.getItem(PLACEMENT_KEY);
      var value = raw ? JSON.parse(raw) : null;
      return value && Array.isArray(value.answers) ? value : null;
    } catch (e) { return null; }
  }

  function savePlacement(record) {
    try { localStorage.setItem(PLACEMENT_KEY, JSON.stringify(record)); }
    catch (e) { /* private mode */ }
  }

  function initPlacement() {
    var host = document.querySelector("[data-placement]");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data || !Array.isArray(data.classes)) return;
    var lessons = data.classes;

    function picksFrom(form) {
      var picks = {};
      lessons.forEach(function (lesson) {
        var chosen = form.querySelector('input[name="placement-' + lesson.id + '"]:checked');
        if (chosen) picks[lesson.id] = Number(chosen.value);
      });
      return picks;
    }

    var lead = document.querySelector("[data-placement-lead]");

    var baseIntent = readIntent();

    function updateIntent() {
      setIntent(baseIntent + (readPlacement()
        ? " A placement saved on an earlier visit is replaced when you submit again." : ""));
    }

    function render(lang, picks) {
      host.textContent = "";
      picks = picks || {};

      if (lead) {
        lead.textContent = "Answer what you already know in " + lang.name +
          ". Leave a question blank if the idea is new to you — a blank is a useful answer here.";
      }

      host.appendChild(calloutBox("info", "Nothing timed, nothing scored",
        "Each question is the reasoning check from that class. A wrong pick only says which class is worth your time first; it never becomes a grade."));

      var form = node("form", "stack");
      form.setAttribute("novalidate", "");

      lessons.forEach(function (lesson) {
        var resolved = resolveCheck(lesson, lang);
        var group = node("fieldset", "option-group");
        group.appendChild(node("legend", null, "Class " + lesson.n + " · " + lesson.short + " — " + resolved.check.q));
        var note = checkNote(resolved, lang);
        if (note) group.appendChild(note);
        if (resolved.code) group.appendChild(codePre(resolved.code.join("\n"), lang.id));
        var name = "placement-" + lesson.id;
        resolved.check.options.forEach(function (option, index) {
          var label = node("label", "option");
          var input = document.createElement("input");
          input.type = "radio";
          input.name = name;
          input.value = String(index);
          if (picks[lesson.id] === index) input.checked = true;
          var mark = node("span", "option-mark");
          mark.setAttribute("aria-hidden", "true");
          label.appendChild(input);
          label.appendChild(mark);
          label.appendChild(node("span", "option-text", option.label));
          group.appendChild(label);
        });
        form.appendChild(group);
      });

      var actions = node("div", "spread");
      actions.appendChild(node("span", "caption", "Answers are saved on this device when you submit."));
      var submit = node("button", "btn btn-primary btn-lg", "See where to start");
      submit.type = "submit";
      actions.appendChild(submit);
      form.appendChild(actions);

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var answers = [];
        lessons.forEach(function (lesson) {
          var chosen = form.querySelector('input[name="placement-' + lesson.id + '"]:checked');
          if (!chosen) return;
          var resolved = resolveCheck(lesson, lang);
          var index = Number(chosen.value);
          answers.push({ class: lesson.id, choice: index, correct: !!resolved.check.options[index].correct });
        });
        if (!answers.length) {
          announce("Answer at least one question, or open the six classes instead.");
          var first = form.querySelector("input");
          if (first) first.focus();
          return;
        }
        savePlacement({ v: 1, at: new Date().toISOString(), lang: lang.id, answers: answers });
        window.location.href = "start-result.html?lang=" + encodeURIComponent(lang.id);
      });

      host.appendChild(form);

      var foot = node("div", "stack");
      var skip = node("a", "link-quiet", "Skip the check — open all six classes");
      skip.setAttribute("href", courseHref(lang.id));
      foot.appendChild(skip);
      foot.appendChild(node("p", "caption", "Nothing is locked. You can skip ahead inside a class and come back later."));
      host.appendChild(foot);
    }

    updateIntent();
    render(langById(languageFromUrl() || storedLangId()) || langById("python"));

    document.addEventListener("prototype:language", function (event) {
      var form = host.querySelector("form");
      render(event.detail.lang, form ? picksFrom(form) : {});
      announce("Questions now in " + event.detail.lang.name);
    });
  }

  /* ---------- Starting point: what the placement record says ---------- */

  function initStartResult() {
    var host = document.querySelector("[data-start-result]");
    var data = window.WHYLINE_CURRICULUM;
    if (!host || !data || !Array.isArray(data.classes)) return;
    var lessons = data.classes;
    var eyebrowNode = document.querySelector("[data-result-eyebrow]");
    var titleNode = document.querySelector("[data-result-title]");
    var leadNode = document.querySelector("[data-result-lead]");
    var emptyIntent = readIntent();

    function setHead(eyebrowText, titleText, leadText) {
      if (eyebrowNode) eyebrowNode.textContent = eyebrowText;
      if (titleNode) titleNode.textContent = titleText;
      if (leadNode) leadNode.textContent = leadText;
    }

    function sorted(record) {
      var answered = {};
      (record.answers || []).forEach(function (answer) {
        if (!answer || !lessonById(lessons, answer.class)) return;
        answered[answer.class] = answer.correct === true;
      });
      var solid = [];
      var shaky = [];
      var blank = [];
      lessons.forEach(function (lesson) {
        if (!(lesson.id in answered)) blank.push(lesson);
        else if (answered[lesson.id]) solid.push(lesson);
        else shaky.push(lesson);
      });
      return { solid: solid, shaky: shaky, blank: blank, count: solid.length + shaky.length };
    }

    function classLink(lang, lesson, text) {
      var link = node("a", null, text || lesson.title);
      link.setAttribute("href", courseHref(lang.id, lesson.id));
      return link;
    }

    function groupSection(title, items, badgeClass, mark, label, lang, starterId) {
      var section = node("section", "stack");
      var headingId = "group-" + badgeClass.replace("badge--", "");
      section.setAttribute("aria-labelledby", headingId);
      var heading = node("h2", "section-title", title);
      heading.id = headingId;
      section.appendChild(heading);
      var list = node("ul", "list-plain");
      items.forEach(function (lesson) {
        var item = document.createElement("li");
        var badge = node("span", "badge " + badgeClass);
        var badgeMark = node("span", "badge__mark", mark);
        badgeMark.setAttribute("aria-hidden", "true");
        badge.appendChild(badgeMark);
        badge.appendChild(document.createTextNode(" " + label));
        item.appendChild(badge);
        item.appendChild(document.createTextNode(" "));
        item.appendChild(classLink(lang, lesson));
        if (starterId && starterId === lesson.id) {
          item.appendChild(document.createTextNode(" — "));
          var here = node("a", null, "start here");
          here.setAttribute("href", courseHref(lang.id, lesson.id));
          item.appendChild(here);
        }
        list.appendChild(item);
      });
      section.appendChild(list);
      return section;
    }

    function renderEmpty(lang) {
      host.textContent = "";
      setIntent(emptyIntent);
      setHead("Placement", "Find your starting class",
        "Six questions, one per class. This page fills in once you answer them — no score, and nothing leaves this device.");

      host.appendChild(calloutBox("info", "No placement saved yet",
        "There are no answers on this device, so there is nothing to report. Take the six-question check, or open the classes and skip to the one you need."));

      var actions = node("div", "stack");
      var start = node("a", "btn btn-primary btn-lg", "Take the six-question check · about 4 minutes");
      start.setAttribute("href", "placement.html?lang=" + encodeURIComponent(lang.id));
      actions.appendChild(start);
      var classes = node("a", "btn btn-secondary", "Open the six classes in " + lang.name);
      classes.setAttribute("href", courseHref(lang.id));
      actions.appendChild(classes);
      var first = node("a", "link-quiet", "Start from class 1 · first program");
      first.setAttribute("href", courseHref(lang.id, lessons[0].id));
      actions.appendChild(first);
      host.appendChild(actions);

      host.appendChild(node("p", "caption", "No score is shown on purpose: placement is a starting point, not a grade."));
    }

    function render(record) {
      host.textContent = "";
      var lang = langById(record.lang) || langById("python");
      var groups = sorted(record);
      if (!groups.count) {
        renderEmpty(lang);
        return;
      }

      var target = groups.shaky[0] || groups.blank[0] || lessons[0];
      if (groups.shaky.length) {
        setIntent("the first class worth checking is named below as the place to start; the other classes can be visited in any order.");
      } else if (groups.blank.length) {
        setIntent("nothing came back shaky. The first class you left blank is named below as the place to start.");
      } else {
        setIntent("every answer came back solid, so there is nothing to correct. The buttons below review a class in full or retake the check.");
      }

      setHead("Placement · " + groups.count + " of " + lessons.length + " answered · " + lang.name,
        "Here's where to start",
        "Based on " + groups.count + (groups.count === 1 ? " answer" : " answers") + " in " + lang.name +
          ". Nothing is scored, and a retake replaces this placement.");

      if (groups.shaky.length) {
        var firstShaky = groups.shaky[0];
        host.appendChild(calloutBox("warning", "One thing worth checking first",
          "Class " + firstShaky.n + " · " + firstShaky.title + ": " + firstShaky.trap.claim + " " + firstShaky.trap.explain));
      } else if (groups.blank.length) {
        var nextUp = groups.blank[0];
        host.appendChild(calloutBox("info", "Nothing came back shaky",
          "You left class " + nextUp.n + " · " + nextUp.title + " blank. Open it next, or start anywhere — class 1 is the only prerequisite for the rest."));
      } else {
        host.appendChild(calloutBox("info", "All six came back solid",
          "There is nothing to correct here. Open a class for the slower read, or take one practice question."));
      }

      if (groups.solid.length) host.appendChild(groupSection("✓ You already know", groups.solid, "badge--solid", "✓", "Solid", lang));
      if (groups.shaky.length) host.appendChild(groupSection("◐ Worth checking", groups.shaky, "badge--shaky", "◐", "Shaky", lang, groups.shaky[0].id));
      if (groups.blank.length) host.appendChild(groupSection("— Not covered yet", groups.blank, "badge--unknown", "—", "Not yet", lang));

      var actions = node("div", "stack");
      var start = node("a", "btn btn-primary btn-lg",
        (groups.shaky.length || groups.blank.length ? "Start at class " : "Review class ") +
        target.n + " · " + target.short);
      start.setAttribute("href", courseHref(lang.id, target.id));
      actions.appendChild(start);
      var retake = node("a", "btn btn-secondary", "Retake the six-question check");
      retake.setAttribute("href", "placement.html?lang=" + encodeURIComponent(lang.id));
      actions.appendChild(retake);
      var all = node("a", "link-quiet", "See all " + lessons.length + " classes in " + lang.name);
      all.setAttribute("href", courseHref(lang.id));
      actions.appendChild(all);
      host.appendChild(actions);

      host.appendChild(node("p", "caption", "No score is shown on purpose. Placement is a starting point, not a grade, and it is corrected as you work through the classes. The answers are saved on this device only — a retake replaces them."));
    }

    var record = readPlacement();
    if (!record) {
      renderEmpty(langById(languageFromUrl() || storedLangId()) || langById("python"));
      return;
    }
    render(record);
  }

  function initCourse() {
    var host = document.querySelector("[data-course]");
    if (!host) return;
    var main = document.getElementById("course-main");
    var data = window.WHYLINE_CURRICULUM;
    if (!main || !data || !Array.isArray(data.classes)) return;

    var lessons = data.classes;
    var samples = data.samples || {};
    var rail = host.querySelector("[data-course-syllabus]");
    var termsWrap = host.querySelector("[data-course-terms-wrap]");
    var termsHost = host.querySelector("[data-course-terms]");
    var crumb = host.querySelector("[data-course-crumb]");
    var introLink = host.querySelector("[data-course-intro-link]");
    var countNode = host.querySelector("[data-course-count]");

    if (countNode) countNode.textContent = String(lessons.length);

    function lessonById(id) {
      for (var i = 0; i < lessons.length; i++) {
        if (lessons[i].id === id) return lessons[i];
      }
      return null;
    }

    function lessonFromUrl() {
      var match = /[?&]class=([^&]+)/.exec(window.location.search);
      return match ? lessonById(decodeURIComponent(match[1])) : null;
    }

    function sampleFor(langId, lesson) {
      var pack = samples[langId];
      return pack && pack[lesson.id] ? pack[lesson.id] : null;
    }

    function codeBlock(sample, lang) {
      var wrap = node("div", "stack");
      wrap.appendChild(codePre(sample.code.join("\n"), lang.id));
      if (sample.note) wrap.appendChild(node("p", "caption", sample.note));
      return wrap;
    }

    function renderRail(lang, active) {
      if (rail) {
        rail.textContent = "";
        lessons.forEach(function (lesson) {
          var link = node("a", "module-row");
          link.setAttribute("href", courseHref(lang.id, lesson.id));
          link.appendChild(node("span", "subgoal__n", String(lesson.n)));
          link.appendChild(node("span", null, lesson.short));
          if (active && active.id === lesson.id) link.setAttribute("aria-current", "page");
          rail.appendChild(link);
        });
      }
      Array.prototype.forEach.call(host.querySelectorAll("[data-course-lang-name]"), function (nameNode) {
        nameNode.textContent = lang.name;
      });
      if (introLink) introLink.setAttribute("href", "language.html?lang=" + encodeURIComponent(lang.id));
    }

    function renderTerms(lesson) {
      var has = !!(lesson && lesson.terms && lesson.terms.length);
      if (termsHost) {
        termsHost.textContent = "";
        if (has) {
          lesson.terms.forEach(function (pair) {
            termsHost.appendChild(node("dt", null, pair[0]));
            termsHost.appendChild(node("dd", null, pair[1]));
          });
        }
      }
      if (termsWrap) termsWrap.hidden = !has;
    }

    function renderSyllabus(lang) {
      main.textContent = "";

      var head = node("header", "stack");
      var pills = node("div", "cluster");
      pills.appendChild(node("span", "pill", "Course · " + lessons.length + " classes"));
      pills.appendChild(node("span", "pill", languageTierLabel(lang)));
      head.appendChild(pills);
      head.appendChild(node("h1", "page-title", lang.name + ", class by class"));
      head.appendChild(node("p", "page-lead", "The same six classes in the order a tutor would teach them: first program, variables, decisions, loops, functions, collections. Start at class 1, or skip straight to the one you need."));
      head.appendChild(node("p", "page-intent", "What you'll do: pick a class from the list, read it, and answer the one no-score check at the end. Each class takes about two to three minutes and uses only what the earlier classes introduced."));
      main.appendChild(head);

      main.appendChild(calloutBox("info", "Why this order",
        "Each class uses only what the classes before it introduced. Skipping ahead is allowed — if a term is still new, come back to the class that explains it."));

      var list = node("div", "stack");
      lessons.forEach(function (lesson) {
        var link = node("a", "card card__link");
        link.setAttribute("href", courseHref(lang.id, lesson.id));
        var spread = node("div", "spread");
        var body = node("div", "stack");
        body.setAttribute("style", "gap: var(--space-1)");
        body.appendChild(node("span", "pill", "Class " + lesson.n + " · " + lesson.minutes + " min"));
        body.appendChild(node("h2", "card__title", lesson.title));
        body.appendChild(node("p", "muted", lesson.goal));
        body.appendChild(node("p", "caption", sampleFor(lang.id, lesson)
          ? "Code in " + lang.name + " included"
          : "Written explanation · no " + lang.name + " sample yet"));
        spread.appendChild(body);
        var arrow = node("span", null, "→");
        arrow.setAttribute("aria-hidden", "true");
        arrow.setAttribute("style", "font-size: 1.5rem");
        spread.appendChild(arrow);
        link.appendChild(spread);
        list.appendChild(link);
      });
      main.appendChild(list);

      var foot = node("div", "stack");
      var start = node("a", "btn btn-primary btn-lg", "Start with class 1 · " + lessons[0].short.toLowerCase());
      start.setAttribute("href", courseHref(lang.id, lessons[0].id));
      foot.appendChild(start);
      var quiet = node("a", "link-quiet", "I already code — check what I know instead");
      quiet.setAttribute("href", "placement.html");
      foot.appendChild(quiet);
      foot.appendChild(node("p", "caption", "No account, no score, nothing locked. Your place in a class is not tracked in this prototype."));
      main.appendChild(foot);
    }

    function renderClass(lang, lesson) {
      main.textContent = "";
      var sample = sampleFor(lang.id, lesson);

      var head = node("header", "stack");
      var pills = node("div", "cluster");
      pills.appendChild(node("span", "pill", "Class " + lesson.n + " of " + lessons.length));
      pills.appendChild(node("span", "pill", lesson.minutes + " min"));
      pills.appendChild(node("span", "pill", languageTierLabel(lang)));
      head.appendChild(pills);
      head.appendChild(node("h1", "page-title", lesson.title));
      head.appendChild(node("p", "page-lead", lesson.goal));
      head.appendChild(node("p", "caption", lesson.kicker));
      head.appendChild(node("p", "page-intent", "What you'll do: read the class (about " + lesson.minutes + " min), try the two-minute task, then answer one no-score check at the end. Your answer is saved on this device, and you can change it any time."));
      main.appendChild(head);

      var teach = node("section", "stack");
      teach.appendChild(node("h2", "section-title", "The class"));
      var prose = node("div", "prose stack");
      lesson.teach.forEach(function (paragraph) {
        prose.appendChild(node("p", null, paragraph));
      });
      teach.appendChild(prose);
      main.appendChild(teach);

      if (window.WHYLINE_VISUALS && window.WHYLINE_VISUALS.has(lesson.id)) {
        var vizSection = node("section", "stack");
        vizSection.appendChild(node("h2", "section-title", "See it"));
        var visual = window.WHYLINE_VISUALS.create(lesson.id, {
          code: sample ? sample.code : null,
          language: lang.name
        });
        if (visual) vizSection.appendChild(visual);
        main.appendChild(vizSection);
      }

      var codeSection = node("section", "stack");
      codeSection.appendChild(node("h2", "section-title", "In " + lang.name));
      if (sample) {
        codeSection.appendChild(codeBlock(sample, lang));
      } else {
        codeSection.appendChild(calloutBox("info", "No " + lang.name + " sample for this class yet",
          "The explanation above is complete on its own — the idea is the same in every language here. This prototype has not authored a " + lang.name + " sample for this class, so it does not invent one."));
        var pyLink = node("a", "link-quiet", "See the same idea in the Python sample");
        pyLink.setAttribute("href", courseHref("python", lesson.id));
        codeSection.appendChild(pyLink);
      }
      main.appendChild(codeSection);

      var trap = node("section", "stack");
      trap.appendChild(node("h2", "section-title", "Where people slip"));
      trap.appendChild(calloutBox("warning", lesson.trap.claim, lesson.trap.explain));
      main.appendChild(trap);

      main.appendChild(tryItSection(lesson.tryIt));

      main.appendChild(renderCheck(lesson, lang));

      if (lesson.deep) {
        var deep = node("div", "stack");
        var deepLink = node("a", "btn btn-secondary", lesson.deep.label + (lang.id === "python" ? "" : " · Python code"));
        deepLink.setAttribute("href", withParam(lesson.deep.href, "lang", lang.id));
        deep.appendChild(deepLink);
        deep.appendChild(node("p", "caption", "A slower read of the same idea, with a worked trace and key terms."));
        main.appendChild(deep);
      }

      var nav = node("div", "stack");
      var next = lessons[lesson.n] || null;
      if (next) {
        var nextLink = node("a", "btn btn-primary btn-lg", "Next: class " + next.n + " · " + next.short);
        nextLink.setAttribute("href", courseHref(lang.id, next.id));
        nav.appendChild(nextLink);
      }
      /* Every class opens its own drill; the practice page reads the same check
         and the same language, so no class has to wait for authored practice. */
      var practice = node("a", next ? "btn btn-secondary" : "btn btn-primary btn-lg",
        next ? "Practise class " + lesson.n + " · one question" : "Practise what you learned · one question");
      practice.setAttribute("href", practiceHref(lang.id, lesson.id));
      nav.appendChild(practice);
      var back = node("a", "link-quiet", "Back to all " + lessons.length + " classes");
      back.setAttribute("href", courseHref(lang.id));
      nav.appendChild(back);
      nav.appendChild(node("p", "caption", "Nothing is locked and nothing is timed. Switch language any time — your class stays open."));
      main.appendChild(nav);
    }

    function render(lang, lesson) {
      if (!lang) return;
      renderRail(lang, lesson);
      renderTerms(lesson);
      if (lesson) renderClass(lang, lesson);
      else renderSyllabus(lang);
      if (crumb) crumb.textContent = lesson ? "Class " + lesson.n + " of " + lessons.length : "Classes";
      document.title = (lesson ? lesson.title + " in " + lang.name : lang.name + " · six classes") + " · Whyline prototype";
    }

    render(langById(languageFromUrl() || storedLangId()) || langById("python"), lessonFromUrl());

    document.addEventListener("prototype:language", function (event) {
      var next = event.detail.lang;
      var active = lessonFromUrl();
      render(next, active);
      try {
        history.replaceState(null, "", "?lang=" + encodeURIComponent(next.id) +
          (active ? "&class=" + encodeURIComponent(active.id) : ""));
      } catch (e) { /* file URL */ }
      announce(next.name + " · " + (active ? active.short : "all classes"));
    });
  }

  /* ---------- Topic page (tools that are not languages) ---------- */

  function initTopic() {
    var host = document.querySelector("[data-topic]");
    if (!host) return;
    var main = document.getElementById("topic-main");
    var topics = window.WHYLINE_TOPICS;
    if (!main || !topics) return;

    var listHost = host.querySelector("[data-topic-list]");
    var termsHost = host.querySelector("[data-topic-terms]");
    var crumb = host.querySelector("[data-topic-crumb]");
    var ids = Object.keys(topics);

    function topicFromUrl() {
      var match = /[?&]topic=([^&]+)/.exec(window.location.search);
      var id = match ? decodeURIComponent(match[1]) : "";
      return topics[id] ? id : ids[0];
    }

    function renderList(activeId) {
      if (!listHost) return;
      listHost.textContent = "";
      ids.forEach(function (id) {
        var link = node("a", "module-row");
        link.setAttribute("href", "topic.html?topic=" + encodeURIComponent(id));
        link.appendChild(node("span", null, topics[id].title));
        if (id === activeId) link.setAttribute("aria-current", "page");
        listHost.appendChild(link);
      });
    }

    /* One short reasoning check per topic, with the same shape as a class
       check: the chosen answer's reason, then the misconception blocks. Topic
       answers are not saved — they do not count toward the six classes. */
    function renderTopicCheck(topic, parent) {
      var check = topic.check;
      if (!check) return;

      var section = node("section", "stack");
      section.appendChild(node("h2", "section-title", "Quick check"));
      section.appendChild(node("p", "muted",
        "One question about the idea above. A wrong answer gets the thinking behind it — nothing is scored or saved."));

      var form = node("form", "card card--pad-lg stack");
      form.setAttribute("novalidate", "");
      var group = node("fieldset", "option-group");
      group.appendChild(node("legend", null, check.q));

      check.options.forEach(function (option, index) {
        optionRow(group, "topic-answer", option.label, String(index), { correct: option.correct === true });
      });
      if (check.unsure) optionRow(group, "topic-answer", check.unsure.label, "unsure", { unsure: true });
      form.appendChild(group);

      var actions = node("div", "spread");
      var submit = node("button", "btn btn-primary", "Check answer");
      submit.type = "submit";
      actions.appendChild(submit);
      form.appendChild(actions);
      section.appendChild(form);

      var feedback = node("section", "feedback stack");
      feedback.hidden = true;
      var heading = node("h3", "feedback__heading");
      heading.setAttribute("tabindex", "-1");
      feedback.appendChild(heading);
      var body = node("div", "stack");
      feedback.appendChild(body);
      var again = node("button", "btn btn-secondary", "Answer again");
      again.type = "button";
      var feedbackActions = node("div", "feedback__actions");
      feedbackActions.appendChild(again);
      feedback.appendChild(feedbackActions);
      section.appendChild(feedback);
      parent.appendChild(section);

      var marks = markSheet(form, "topic-answer");

      again.addEventListener("click", function () {
        form.reset();
        marks.clear();
        feedback.hidden = true;
        body.textContent = "";
        var firstInput = form.querySelector("input");
        if (firstInput) firstInput.focus();
        announce("Question reset.");
      });

      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var chosen = form.querySelector('input[name="topic-answer"]:checked');
        if (!chosen) {
          announce("Choose an answer to continue.");
          var firstInput = form.querySelector("input");
          if (firstInput) firstInput.focus();
          return;
        }

        var unsure = chosen.getAttribute("data-unsure") === "true";
        var option = unsure ? null : check.options[Number(chosen.value)];
        var correct = !!(option && option.correct);
        var blocks = unsure ? (check.unsure.blocks || []) : (option.blocks || []);

        if (unsure) marks.clear();
        else marks.mark(chosen, correct);

        heading.textContent = unsure
          ? "No problem — “not sure” is a useful answer"
          : correct ? "✓ Correct — and here's why" : "✕ Not quite — here's what that answer tells us";
        body.textContent = "";
        if (!unsure) body.appendChild(node("p", null, option.why));
        blocks.forEach(function (item) {
          body.appendChild(feedbackBlock(item.title, item.text));
        });
        if (!blocks.length) body.appendChild(node("p", null, check.takeaway));

        feedback.hidden = false;
        feedback.setAttribute("data-tone", unsure ? "info" : correct ? "success" : "danger");
        heading.focus();
        feedback.scrollIntoView({ block: "nearest" });
        announce(unsure ? "Marked not sure. Read the two steps."
          : correct ? "Correct answer." : "Not quite. Read why this answer fails.");
      });
    }

    function render(id) {
      var topic = topics[id];
      if (!topic) return;
      main.textContent = "";

      var head = node("header", "stack");
      var pills = node("div", "cluster");
      pills.appendChild(node("span", "pill", "Topic · not a language"));
      pills.appendChild(node("span", "pill", "5 min read"));
      head.appendChild(pills);
      head.appendChild(node("h1", "page-title", topic.title));
      head.appendChild(node("p", "page-lead", topic.tagline));
      head.appendChild(node("p", "page-intent", "What you'll do: read one short introduction, try a two-minute task, then answer one short reasoning question. Commands are shown for reading only — this prototype does not run them or install anything."));
      main.appendChild(head);

      var what = node("section", "stack");
      what.appendChild(node("h2", "section-title", "What it is"));
      var prose = node("div", "prose stack");
      topic.what.forEach(function (paragraph) {
        prose.appendChild(node("p", null, paragraph));
      });
      what.appendChild(prose);
      main.appendChild(what);

      if (window.WHYLINE_VISUALS && window.WHYLINE_VISUALS.has(id)) {
        var vizSection = node("section", "stack");
        vizSection.appendChild(node("h2", "section-title", "See it"));
        var viz = window.WHYLINE_VISUALS.create(id, {});
        if (viz) vizSection.appendChild(viz);
        main.appendChild(vizSection);
      }

      var why = node("section", "stack");
      why.appendChild(node("h2", "section-title", "Why it is worth your time"));
      why.appendChild(calloutBox("info", "Why it matters", topic.why));
      main.appendChild(why);

      var steps = node("section", "stack");
      steps.appendChild(node("h2", "section-title", "First commands"));
      steps.appendChild(node("p", "muted", "Read them once. The shape matters more than the flags."));
      topic.steps.forEach(function (step) {
        var wrap = node("div", "stack");
        wrap.setAttribute("style", "gap: var(--space-1)");
        wrap.appendChild(codePre(step.cmd, "bash"));
        wrap.appendChild(node("p", "caption", step.note));
        steps.appendChild(wrap);
      });
      main.appendChild(steps);

      if (topic.tryIt) main.appendChild(tryItSection(topic.tryIt));

      renderTopicCheck(topic, main);

      if (topic.related && topic.related.length) {
        var related = node("section", "stack");
        related.appendChild(node("h2", "section-title", "Where it fits"));
        var cluster = node("div", "cluster");
        topic.related.forEach(function (item) {
          var link = node("a", "btn btn-secondary", item.label);
          link.setAttribute("href", item.href);
          cluster.appendChild(link);
        });
        related.appendChild(cluster);
        main.appendChild(related);
      }

      var outro = node("div", "stack");
      var back = node("a", "link-quiet", "Search for another topic, class or language");
      back.setAttribute("href", "start.html");
      outro.appendChild(back);
      outro.appendChild(node("p", "caption", "Whyline teaches concepts through code. These tool pages exist so that searching for Docker or Kubernetes still lands somewhere honest."));
      main.appendChild(outro);

      if (termsHost) {
        termsHost.textContent = "";
        topic.terms.forEach(function (pair) {
          termsHost.appendChild(node("dt", null, pair[0]));
          termsHost.appendChild(node("dd", null, pair[1]));
        });
      }
      if (crumb) crumb.textContent = topic.title;
      document.title = topic.title + " · topic · Whyline prototype";
      renderList(id);
      try { history.replaceState(null, "", "?topic=" + encodeURIComponent(id)); } catch (e) { /* file URL */ }
    }

    render(topicFromUrl());
  }

  function initVisuals() {
    if (window.WHYLINE_VISUALS) window.WHYLINE_VISUALS.mount(document);
  }

  mountSearch();
  mountSession();
  mountAccount();
  initSearch();
  initSession();
  initTabs();
  initLanguageNote();
  initCatalog();
  initVisuals();
  initCourse();
  initCheck();
  initPlacement();
  initStartResult();
  initTopic();
  initLanguageIntro();
  initLab();
  initPractice();
  initDashboard();
  initLiveStats();
  initDashboardProgress();
  initDataControls();
  initStartResume();
  document.addEventListener("prototype:sessions", initLiveStats);
  initIntro();

  /* Once one page has loaded, the service worker keeps the prototype's pages
     and assets so it also opens with no connection. */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* file URL or blocked */ });
    });
  }
})();
