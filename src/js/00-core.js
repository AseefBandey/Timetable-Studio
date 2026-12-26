/**
 * State, constants, defaults and small helpers. Loaded first; no DOM work.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
var DN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  DL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
var TH = [
  ["soft", "Soft"],
  ["editorial", "Editorial"],
  ["night", "Night"],
  ["terminal", "Terminal"],
  ["brutal", "Brutalist"],
  ["blueprint", "Blueprint"],
  ["sakura", "Sakura"],
  ["mono", "Mono"],
  ["ocean", "Ocean"],
  ["custom", "My CSS"],
];
var SCSS = [
  "/* Your template. Everything below applies live to the timetable only. */",
  "--tbg:#fffaf0;     /* background */",
  "--tink:#2b2b2b;    /* text */",
  "--tmut:#8a8478;    /* muted text, hours */",
  "--tline:#e8dfcc;   /* grid lines */",
  "--r:6px;           /* session corner radius */",
  "--tf:Georgia,serif; /* font */",
  ".ttl{font-size:30px;text-align:center}   /* title */",
  ".gh{font-style:italic}                    /* day names */",
  ".gt span,.grt span{letter-spacing:.04em}  /* hour labels */",
  ".b{box-shadow:0 1px 0 var(--tline)}       /* sessions */",
  ".b b{font-size:1.05em}                    /* subject name */",
  ".b span{font-style:italic}                /* time and note */",
  ".k0{--c:#e76f51}.k1{--c:#2a9d8f}.k2{--c:#e9c46a}  /* colours */",
].join("\n");
var DEF = {
  subs: [
    { n: "Mathematics", h: 4, p: 3 },
    { n: "Biology", h: 3, p: 2 },
    { n: "History", h: 2, p: 1 },
  ],
  from: "08:00",
  to: "20:00",
  wkend: true,
  pref: "any",
  len: 60,
  brk: 10,
  com: [{ t: "Classes", d: "wk", s: "09:00", e: "12:00" }],
  tt: "soft",
  rad: 10,
  hr: 46,
  seed: 0,
  view: "grid",
  gen: false,
  cap: 6,
  h24: 1,
  sess: [],
  left: 0,
  mode: "guide",
  every: false,
  css: SCSS,
  title: "My study week",
  hhtml:
    '<h3 class="ttl">{{title}}</h3>\n<p class="sub">{{hours}} planned across {{days}} days · {{today}}</p>',
  fhtml: "",
  ctab: "theme",
  ptab: "subjects",
  tgt: { u: "w", v: 0 },
  ex: {
    fmt: "png",
    scale: 4,
    bg: "theme",
    pad: 28,
    title: 1,
    legend: 1,
    foot: 0,
    page: "a4",
    pori: "auto",
    th: "",
    name: "study-timetable",
  },
  orient: "cols",
  fill: "tint",
  vtext: 0,
  tfont: "",
  tw: 700,
  tsize: 13,
  times: true,
  upper: false,
  long: false,
  lines: true,
  fit: false,
  now: false,
  today: false,
  seq: "priority",
  skin: "auto",
  dsel: -1,
};
var PRE = {
  EXAMS: {
    label: "Exam season",
    len: 90,
    brk: 15,
    cap: 8,
    pref: "morning",
    every: true,
    wkend: true,
  },
  DAILY: { label: "Daily habit", len: 45, brk: 10, cap: 3, every: true, wkend: true },
  SKILL: { label: "New skill", len: 45, brk: 10, cap: 4, every: true, wkend: true, pref: "any" },
  SCHOOL: {
    label: "After school",
    from: "16:00",
    to: "21:00",
    wkend: false,
    len: 45,
    cap: 3,
    brk: 10,
  },
  CATCH: { label: "Catch up", len: 90, brk: 15, cap: 8, every: false, wkend: true },
  NIGHTOWL: { label: "Night owl", from: "16:00", to: "23:30", pref: "evening" },
  EARLYBIRD: { label: "Early bird", from: "05:30", to: "14:00", pref: "morning" },
};
var st = JSON.parse(JSON.stringify(DEF)),
  P = null;
try {
  var sv = localStorage.getItem("tts-v1");
  if (sv) st = Object.assign({}, DEF, JSON.parse(sv));
} catch (e) {}
st.ex = Object.assign({}, DEF.ex, st.ex);
if (!st.ex.v2) {
  st.ex.scale = Math.max(+st.ex.scale || 0, 4);
  st.ex.v2 = 1;
}
if (!st.v10) {
  st.now = false;
  st.v10 = 1;
}
st.tgt = Object.assign({}, DEF.tgt, st.tgt);
function save() {
  try {
    localStorage.setItem("tts-v1", JSON.stringify(st));
  } catch (e) {}
}
function $(i) {
  return document.getElementById(i);
}
function getK(k) {
  return k.split(".").reduce(function (o, x) {
    return o && o[x];
  }, st);
}
function setK(k, v) {
  var a = k.split("."),
    o = st,
    i;
  for (i = 0; i < a.length - 1; i++) o = o[a[i]];
  o[a[a.length - 1]] = v;
}
function esc(s) {
  return String(s).replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}
function m(t) {
  var a = (t || "0:0").split(":");
  return +a[0] * 60 + +a[1];
}
function f(n) {
  return ("0" + Math.floor(n / 60)).slice(-2) + ":" + ("0" + (n % 60)).slice(-2);
}
function daysOf(d) {
  return d === "wk"
    ? [0, 1, 2, 3, 4]
    : d === "all"
      ? [0, 1, 2, 3, 4, 5, 6]
      : d === "we"
        ? [5, 6]
        : [+d];
}
