/**
 * Guided mode: the question-by-question wizard and mode switch.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* guided mode */
var wz = 0,
  GOALS = [
    ["EXAMS", "Prepare for exams"],
    ["DAILY", "Build a daily study habit"],
    ["SKILL", "Learn something new, like a language or a skill"],
    ["SCHOOL", "Balance school and study"],
    ["CATCH", "Catch up on a backlog"],
  ];
function chips(k, o) {
  return o
    .map(function (x) {
      return (
        '<button type="button" class="chip" data-k="' +
        k +
        '" data-v="' +
        x[0] +
        '" aria-pressed="' +
        (String(getK(k)) === String(x[0])) +
        '">' +
        x[1] +
        "</button>"
      );
    })
    .join("");
}
var STEPS = [
  [
    "What are you working towards?",
    function () {
      return (
        '<div class="stack">' +
        GOALS.map(function (g) {
          return '<button type="button" class="opt" data-goal="' + g[0] + '">' + g[1] + "</button>";
        }).join("") +
        '</div><p class="hint" style="margin-top:10px">This sets sensible defaults. You can change every one of them in the next questions.</p>'
      );
    },
  ],
  [
    "How much do you want to study?",
    function () {
      return (
        '<div class="bar">' +
        chips("tgt.u", [
          ["w", "Per week"],
          ["d", "Per day"],
        ]) +
        '</div><label class="rw" style="background:var(--bg);border-radius:14px;margin-top:10px"><span>Hours</span><input type="number" data-k="tgt.v" min="0" max="80" step="0.5" value="' +
        (st.tgt.v || "") +
        '" placeholder="0"></label><p class="hint" id="tgc" style="margin:8px 4px">' +
        tgText() +
        '</p><p class="hint" style="margin:0 4px">Set one and the other is worked out for you. Leave it empty to give hours per subject instead.</p>'
      );
    },
  ],
  [
    "Which subjects, and how many hours for each?",
    function () {
      return (
        '<p class="hint">Name, hours, weekly or daily, priority. Use the arrows to set the order.</p><div class="bar" style="margin-bottom:8px">' +
        chips("seq", [
          ["priority", "Sequence by priority"],
          ["order", "Sequence by my order"],
        ]) +
        '</div><div data-list="subs"></div><button type="button" class="btn sm" data-act="addS">Add subject</button>' +
        (st.tgt.v
          ? ' <button type="button" class="btn sm" data-act="split">Split my target by priority</button>'
          : "")
      );
    },
  ],
  [
    "When can you study, and on which days?",
    function () {
      return (
        '<div class="two"><label>From<input type="time" data-k="from" value="' +
        st.from +
        '"></label><label>Until<input type="time" data-k="to" value="' +
        st.to +
        '"></label></div><label class="rw" style="background:var(--bg);border-radius:14px;margin-top:10px"><span>Include weekends</span><input type="checkbox" data-k="wkend"' +
        (st.wkend ? " checked" : "") +
        "></label>"
      );
    },
  ],
  [
    "When do you focus best?",
    function () {
      return (
        '<div class="bar">' +
        chips("pref", [
          ["morning", "Morning"],
          ["afternoon", "Afternoon"],
          ["evening", "Evening"],
          ["any", "No preference"],
        ]) +
        "</div>"
      );
    },
  ],
  [
    "What is already fixed in your week?",
    function () {
      return (
        '<p class="hint">Classes, work, training, meals. Nothing is placed over them.</p><label class="rw" style="background:var(--bg);border-radius:14px;margin-bottom:10px"><span>Add a break or routine</span><select class="qa">' +
        presetOpts() +
        '</select></label><div data-list="coms"></div><button type="button" class="btn sm" data-act="addC">Add commitment</button>'
      );
    },
  ],
  [
    "How long can you focus at a stretch?",
    function () {
      return (
        '<p class="hint">Session length</p><div class="bar">' +
        chips("len", [
          [30, "30 min"],
          [45, "45 min"],
          [60, "1 hour"],
          [90, "90 min"],
          [120, "2 hours"],
        ]) +
        '</div><p class="hint">Gap between sessions</p><div class="bar">' +
        chips("brk", [
          [0, "None"],
          [10, "10 min"],
          [15, "15 min"],
          [30, "30 min"],
        ]) +
        "</div>"
      );
    },
  ],
  [
    "Should every day have some study?",
    function () {
      return (
        '<div class="bar">' +
        chips("every", [
          ["true", "Yes, every day"],
          ["false", "Only where it fits"],
        ]) +
        '</div><p class="hint">Most you want to study in one day</p><div class="bar">' +
        chips("cap", [
          [2, "2 h"],
          [3, "3 h"],
          [4, "4 h"],
          [6, "6 h"],
          [8, "8 h"],
        ]) +
        "</div>"
      );
    },
  ],
  [
    "Ready to build",
    function () {
      var h = st.subs.reduce(function (a, x) {
        return a + ((x.u === "d" ? x.h * (st.wkend ? 7 : 5) : +x.h) || 0);
      }, 0);
      return (
        "<p>" +
        st.subs.filter(function (x) {
          return x.n.trim();
        }).length +
        " subjects, " +
        h +
        " hours a week, " +
        (st.wkend ? "seven days" : "weekdays") +
        ", " +
        (st.every ? "every day covered" : "placed where they fit") +
        ", " +
        st.len +
        '-minute sessions.</p><button type="button" class="btn pri" data-act="build" style="width:100%">Build my timetable</button><p class="hint" style="margin-top:10px">After this you can click any session to adjust it.</p>'
      );
    },
  ],
];
function wizR() {
  var T = STEPS[wz];
  $("wiz").innerHTML =
    '<p class="hint" style="margin:0 0 6px">Question ' +
    (wz + 1) +
    " of " +
    STEPS.length +
    '</p><div class="prg"><i style="width:' +
    ((wz + 1) / STEPS.length) * 100 +
    '%"></i></div><h3>' +
    T[0] +
    "</h3>" +
    T[1]() +
    '<div class="dact" style="margin-top:18px"><button type="button" class="btn sm" data-act="back"' +
    (wz ? "" : " disabled") +
    '>Back</button><span class="sp"></span>' +
    (wz < STEPS.length - 1
      ? '<button type="button" class="btn sm pri" data-act="next">Next</button>'
      : "") +
    "</div>";
  subs();
  coms();
}
$("wiz").addEventListener("click", function (e) {
  var t = e.target.closest("button");
  if (!t) {
    return;
  }
  if (t.dataset.goal) {
    var o = Object.assign({}, PRE[t.dataset.goal]);
    delete o.label;
    Object.assign(st, o);
    save();
    fill();
    wz = 1;
    wizR();
    return;
  }
  if (t.dataset.k) {
    var v = t.dataset.v;
    setK(t.dataset.k, v === "true" ? true : v === "false" ? false : isNaN(+v) ? v : +v);
    save();
    fill();
    wizR();
    return;
  }
  var a = t.dataset.act;
  if (a === "next") {
    wz = Math.min(wz + 1, STEPS.length - 1);
    wizR();
  }
  if (a === "back") {
    wz = Math.max(0, wz - 1);
    wizR();
  }
  if (a === "split") {
    splitTarget();
    wizR();
  }
  if (a === "addS") {
    st.subs.push({ n: "", h: 2, p: 2 });
    subs();
    save();
  }
  if (a === "addC") {
    st.com.push({ t: "", d: "wk", s: "09:00", e: "10:00" });
    coms();
    save();
  }
  if (a === "build") {
    run();
    $("tt").scrollIntoView({ block: "start" });
  }
  onCk(e);
});
function setMode(x) {
  st.mode = x;
  save();
  $("wiz").hidden = x !== "guide";
  $("f").hidden = x !== "self";
  $("selfhint").hidden = x !== "self";
  document.querySelectorAll("[data-mode]").forEach(function (b) {
    b.setAttribute("aria-selected", b.dataset.mode === x);
  });
  if (x === "guide") wizR();
}
document.querySelectorAll("[data-mode]").forEach(function (b) {
  b.onclick = function () {
    setMode(b.dataset.mode);
  };
});
