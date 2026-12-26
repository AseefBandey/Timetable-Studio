/**
 * Break and routine presets with automatic time placement.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* breaks and routines (preset picks) */
var BRK = [
  ["Breakfast", "07:30", "08:00", "all"],
  ["Lunch", "12:30", "13:15", "all"],
  ["Dinner", "19:00", "19:45", "all"],
  ["Gym", "18:00", "19:00", "wk"],
  ["Morning walk", "07:00", "07:30", "all"],
  ["Commute", "08:00", "08:45", "wk"],
  ["Nap", "14:00", "14:30", "all"],
  ["Family time", "20:00", "21:00", "all"],
  ["Prayer", "13:00", "13:20", "all"],
  ["Meditation", "06:30", "06:50", "all"],
];
function presetOpts() {
  return (
    '<option value="">Choose…</option>' +
    BRK.map(function (b, i) {
      return '<option value="' + i + '">' + b[0] + "</option>";
    }).join("")
  );
}
function addPreset(i) {
  var b = BRK[i],
    dur = m(b[2]) - m(b[1]),
    ds = daysOf(b[3]),
    s0 = m(b[1]),
    t = s0,
    k,
    hit = function (x) {
      return ds.some(function (d) {
        return st.com.some(function (c) {
          return daysOf(c.d).indexOf(d) >= 0 && x < m(c.e) && x + dur > m(c.s);
        });
      });
    };
  for (k = 0; k < 64 && hit(t) && t + dur <= 1380; k++) t += 15;
  if (hit(t) || t + dur > 1380) t = s0;
  st.com.push({ t: b[0], d: b[3], s: f(t), e: f(t + dur), auto: 1 });
}
$("qadd").innerHTML = presetOpts();
$("wiz").addEventListener("change", function (e) {
  var t = e.target;
  if (t.classList.contains("qa") && t.value !== "") {
    addPreset(+t.value);
    t.value = "";
    coms();
    save();
    draw();
  }
});
$("qadd").onchange = function () {
  if (this.value === "") return;
  addPreset(+this.value);
  this.value = "";
  coms();
  save();
  draw();
};
function ptab(x) {
  st.ptab = x;
  document.querySelectorAll("#f .pane").forEach(function (q) {
    q.hidden = q.dataset.pt !== x;
  });
  document.querySelectorAll("#ptabs button").forEach(function (b) {
    b.setAttribute("aria-selected", b.dataset.pt === x);
  });
}
$("ptabs").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) {
    ptab(b.dataset.pt);
    save();
  }
};
