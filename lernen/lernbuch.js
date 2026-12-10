/* Lernbuch – Logik: Theme, Inhaltsverzeichnis, Code-Färbung, "Verstanden"-Haken, Blättern */
(function () {
  "use strict";

  // Neues Kapitel? Hier eintragen (Reihenfolge = Reihenfolge im Buch).
  var CHAPTERS = [
    { id: "libft", part: "C", title: "libft", desc: "Die libc nachgebaut: Zeiger, Speicher, Strings und verkettete Listen.", tags: ["Zeiger", "malloc", "Listen", "Makefile"], topics: 11 },
    { id: "get_next_line", part: "C", title: "get_next_line", desc: "Eine Datei Zeile für Zeile lesen, mit einem Puffer, der zwischen den Aufrufen überlebt.", tags: ["read()", "static", "Puffer", "Leaks"], topics: 10 },
    { id: "ft_printf", part: "C", title: "ft_printf", desc: "printf selbst gebaut: variadische Funktionen und Zahlen in jeder Basis.", tags: ["va_arg", "Basen", "Formate"], topics: 10 },
    { id: "push_swap", part: "C", title: "push_swap", desc: "Zahlen mit zwei Stapeln und wenigen Befehlen sortieren, in möglichst wenigen Zügen.", tags: ["Algorithmen", "Komplexität", "Stacks"], topics: 11 },
    { id: "python00", part: "Python", title: "python00", desc: "Die ersten Schritte in Python: Syntax, Eingabe, Bedingungen, Schleifen, Rekursion.", tags: ["input()", "f-Strings", "Rekursion"], topics: 9 },
    { id: "python01", part: "Python", title: "python01", desc: "Objektorientierung mit Klassen, Kapselung und Vererbung, rund um einen Garten.", tags: ["class", "self", "Vererbung"], topics: 10 },
    { id: "python02", part: "Python", title: "python02", desc: "Fehlerbehandlung: Fehler abfangen, selbst auslösen und eigene Fehlerklassen bauen.", tags: ["try/except", "raise", "finally"], topics: 7 },
    { id: "python03", part: "Python", title: "python03", desc: "Daten von außen: Kommandozeilen-Argumente, Eingaben prüfen, Listen, Tupel, Sets und Dictionaries auswerten.", tags: ["sys.argv", "Listen", "Tupel", "Sets", "Dicts"], topics: 9 }
  ];
  var REPO = "https://github.com/berke-alca/CoreCurriculum/blob/main/";

  var root = document.documentElement;
  function store(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) { return null; }
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* ---------- Hell / Dunkel (gleiche Einstellung wie die Startseite) ---------- */
  var th = store("cv-theme");
  if (th === "light" || th === "dark") root.setAttribute("data-theme", th);
  var tbtn = document.getElementById("theme");
  if (tbtn) tbtn.addEventListener("click", function () {
    var cur = root.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    var nx = cur === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nx); store("cv-theme", nx);
  });

  /* ---------- Code-Färbung ---------- */
  var KW = {
    c: "auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while size_t ssize_t va_list NULL t_list t_stack",
    python: "and as assert break class continue def del elif else except finally for from global if import in is lambda None nonlocal not or pass raise return True False try while with yield self cls super"
  };
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function highlight(src, lang) {
    var kw = {}; (KW[lang] || "").split(" ").forEach(function (w) { kw[w] = 1; });
    var re = lang === "python"
      ? /(#[^\n]*)|([rbfRBF]{0,2}"""[\s\S]*?"""|[rbfRBF]{0,2}'''[\s\S]*?'''|[rbfRBF]{0,2}"(?:\\.|[^"\\\n])*"|[rbfRBF]{0,2}'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|(@\w+)|([A-Za-z_]\w*)/g
      : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b0x[0-9a-fA-F]+\b|\b\d+(?:\.\d+)?[uUlL]*\b)|(^[ \t]*#[^\n]*)|([A-Za-z_]\w*)/gm;
    var out = "", last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      var t = m[0], cls = null;
      if (m[1]) cls = "c";
      else if (m[2]) cls = "s";
      else if (m[3]) cls = "n";
      else if (m[4]) cls = "p";
      else if (m[5]) {
        if (kw[t]) cls = "k";
        else if (/^\s*\(/.test(src.slice(re.lastIndex, re.lastIndex + 3))) cls = "f";
      }
      out += cls ? '<span class="tk-' + cls + '">' + esc(t) + "</span>" : esc(t);
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  var figs = document.querySelectorAll("figure.code");
  for (var i = 0; i < figs.length; i++) (function (f) {
    var code = f.querySelector("pre code");
    if (!code) return;
    var raw = code.textContent.replace(/^\n+|\s+$/g, "");
    code.innerHTML = highlight(raw, f.getAttribute("data-lang") || "c");
    var h = el("div", "ch-h");
    var file = f.getAttribute("data-file");
    h.appendChild(el("span", "tag" + (f.hasAttribute("data-mine") ? " mine" : ""), f.hasAttribute("data-mine") ? "mein Code" : "Beispiel"));
    h.appendChild(el("span", "file", file || (f.getAttribute("data-lang") === "python" ? "Python" : "C")));
    if (file && f.hasAttribute("data-mine")) {
      var lines = f.getAttribute("data-lines");
      var a = el("a", null, "GitHub ↗");
      a.href = REPO + encodeURI(file) + (lines ? "#L" + lines.replace("-", "-L") : "");
      a.target = "_blank"; a.rel = "noopener";
      h.appendChild(a);
    }
    var b = el("button", null, "kopieren"); b.type = "button";
    b.addEventListener("click", function () {
      var done = function () { b.textContent = "kopiert ✓"; setTimeout(function () { b.textContent = "kopieren"; }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(raw).then(done, function () {});
    });
    h.appendChild(b);
    f.insertBefore(h, f.firstChild);
  })(figs[i]);

  /* ---------- Übersichtsseite ---------- */
  function countDone(ch) {
    var n = 0, raw = store("lb:" + ch.id);
    if (raw) try { n = JSON.parse(raw).length; } catch (e) {}
    return n;
  }
  var list = document.getElementById("chapters");
  if (list) {
    var parts = {};
    CHAPTERS.forEach(function (ch, idx) {
      var ul = parts[ch.part];
      if (!ul) {
        var sec = el("section", "part");
        var h2 = el("h2"); h2.appendChild(el("span", "kicker", "Teil " + (Object.keys(parts).length + 1))); h2.appendChild(document.createTextNode(ch.part));
        sec.appendChild(h2);
        ul = parts[ch.part] = el("ul", "chapters");
        sec.appendChild(ul); list.appendChild(sec);
      }
      var li = el("li"), a = el("a", "ch"); a.href = ch.id + ".html";
      a.appendChild(el("span", "no", "Kapitel " + String(idx + 1).padStart(2, "0")));
      a.appendChild(el("h3", null, ch.title));
      a.appendChild(el("p", null, ch.desc));
      var tg = el("div", "tags"); ch.tags.forEach(function (t) { tg.appendChild(el("span", null, t)); }); a.appendChild(tg);
      var done = Math.min(countDone(ch), ch.topics || 0);
      var m = el("div", "meter"), tr = el("div", "track"), fi = el("div", "fill");
      fi.style.width = ch.topics ? Math.round(done / ch.topics * 100) + "%" : "0";
      tr.appendChild(fi); m.appendChild(tr);
      var lb = el("div", "lbl"); lb.appendChild(el("span", null, done + " / " + ch.topics + " verstanden"));
      lb.appendChild(el("span", null, done && done === ch.topics ? "✓ sitzt" : "→")); m.appendChild(lb);
      a.appendChild(m); li.appendChild(a); ul.appendChild(li);
    });
  }

  /* ---------- Kapitelseite ---------- */
  var kap = document.querySelector(".kapitel");
  if (!kap) return;
  var id = kap.getAttribute("data-kapitel");
  var key = "lb:" + id;
  var got = [];
  try { got = JSON.parse(store(key) || "[]") || []; } catch (e) { got = []; }

  var topics = kap.querySelectorAll(".topic");
  var tocLinks = [];
  var toc = document.querySelector(".toc ol"), tocM = document.querySelector(".toc-m ol");

  function markToc(tid, on) {
    tocLinks.forEach(function (l) { if (l.getAttribute("href") === "#" + tid) l.classList.toggle("done", on); });
  }
  for (var t = 0; t < topics.length; t++) (function (sec) {
    var h2 = sec.querySelector("h2"), tid = sec.id;
    var num = h2.querySelector(".num"), n = num ? num.textContent : "";
    var label = h2.textContent.replace(n, "").trim();
    [toc, tocM].forEach(function (ol) {
      if (!ol) return;
      var li = el("li"), a = el("a"); a.href = "#" + tid;
      a.appendChild(el("span", "n", n)); a.appendChild(el("span", null, label));
      li.appendChild(a); ol.appendChild(li); tocLinks.push(a);
      if (ol === tocM) a.addEventListener("click", function () { ol.parentNode.open = false; });
    });
    var b = el("button", "got"); b.type = "button";
    b.appendChild(el("span", "box", "✓")); b.appendChild(el("span", null, "Hab ich verstanden"));
    var on = got.indexOf(tid) >= 0;
    b.setAttribute("aria-pressed", on ? "true" : "false"); markToc(tid, on);
    b.addEventListener("click", function () {
      var i = got.indexOf(tid), now = i < 0;
      if (now) got.push(tid); else got.splice(i, 1);
      store(key, got.length ? JSON.stringify(got) : null);
      b.setAttribute("aria-pressed", now ? "true" : "false"); markToc(tid, now);
    });
    sec.appendChild(b);
  })(topics[t]);

  // aktueller Abschnitt im Inhaltsverzeichnis + Lesefortschritt
  var bar = document.querySelector(".progress");
  function onScroll() {
    var y = window.scrollY, cur = null;
    for (var i = 0; i < topics.length; i++) if (topics[i].getBoundingClientRect().top < 120) cur = topics[i].id;
    tocLinks.forEach(function (l) { l.classList.toggle("on", l.getAttribute("href") === "#" + cur); });
    if (bar) {
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, y / max * 100) : 0) + "%";
    }
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Blättern
  var pager = document.querySelector(".pager");
  var idx = -1;
  CHAPTERS.forEach(function (c, i) { if (c.id === id) idx = i; });
  if (pager && idx >= 0) {
    function link(c, cls, k) {
      var a = el("a", cls); a.href = c.id + ".html";
      a.appendChild(el("span", "kicker", k)); a.appendChild(el("b", null, c.title));
      pager.appendChild(a);
    }
    if (idx > 0) link(CHAPTERS[idx - 1], "prev", "← Vorheriges Kapitel");
    if (idx < CHAPTERS.length - 1) link(CHAPTERS[idx + 1], "next", "Nächstes Kapitel →");
  }
})();
