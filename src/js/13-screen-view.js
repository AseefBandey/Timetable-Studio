/**
 * Screen view (chrome-free full-window timetable).
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* screen view */
function scrOn(on) {
  if (on && !P) return;
  document.body.classList.toggle("scr", on);
  $("xscr").hidden = !on;
  scrHr = on
    ? Math.max(
        26,
        Math.floor((innerHeight - 170) / Math.ceil((win(P, st)[1] - win(P, st)[0]) / 60)),
      )
    : 0;
  draw();
  window.scrollTo(0, 0);
}
$("scr").onclick = function () {
  scrOn(true);
};
$("xscr").onclick = function () {
  scrOn(false);
};
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && document.body.classList.contains("scr") && $("ov").hidden) scrOn(false);
});
