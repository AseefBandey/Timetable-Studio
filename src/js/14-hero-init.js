/**
 * Hero animation and application start-up. Loaded last.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* hero: a week that fills with sessions around fixed classes */
(function () {
  var el = $("art");
  if (!el) return;
  var DYS = ["Mon", "Tue", "Wed", "Thu", "Fri"],
    FIX = [
      [0, 9, 12, "Classes"],
      [1, 9, 12, "Classes"],
      [2, 9, 12, "Classes"],
      [3, 9, 12, "Classes"],
      [4, 9, 11, "Classes"],
      [0, 12.5, 13.25, "Lunch"],
      [1, 12.5, 13.25, "Lunch"],
      [2, 12.5, 13.25, "Lunch"],
      [3, 12.5, 13.25, "Lunch"],
      [4, 12.5, 13.25, "Lunch"],
      [2, 17.5, 18.5, "Gym"],
    ],
    SES = [
      [0, 13.5, 15, "Maths", 0],
      [0, 16, 17, "Biology", 1],
      [1, 13.5, 14.5, "History", 2],
      [1, 15, 16.5, "Maths", 0],
      [2, 8, 9, "Biology", 1],
      [2, 13.5, 15, "Coding", 3],
      [3, 13.5, 14.5, "History", 2],
      [3, 16, 17, "Maths", 0],
      [4, 13.5, 15, "Coding", 3],
      [4, 15.5, 16.5, "Biology", 1],
      [1, 8, 9, "Coding", 3],
      [3, 8, 9, "History", 2],
    ],
    A = 8,
    Z = 19,
    pos = function (a, b) {
      return "top:" + ((a - A) / (Z - A)) * 100 + "%;height:" + ((b - a) / (Z - A)) * 100 + "%";
    },
    tot = 0,
    TG = 15;
  SES.forEach(function (x) {
    tot += x[2] - x[1];
  });
  var h =
    '<div class="hw-top"><b id="hwn">0 h</b><span>of ' +
    TG +
    ' h planned this week</span></div><div class="hw-bar"><i id="hwb"></i></div><div class="hw-grid"><div class="hw-ax">' +
    [9, 12, 15, 18]
      .map(function (t) {
        return '<em style="top:' + ((t - A) / (Z - A)) * 100 + '%">' + t + ":00</em>";
      })
      .join("") +
    "</div>";
  DYS.forEach(function (d, i) {
    h +=
      '<div class="hw-col"><span>' +
      d +
      '</span><div class="hw-track">' +
      FIX.filter(function (f) {
        return f[0] === i;
      })
        .map(function (f) {
          return '<div class="hw-b fx" style="' + pos(f[1], f[2]) + '">' + f[3] + "</div>";
        })
        .join("") +
      SES.filter(function (f) {
        return f[0] === i;
      })
        .map(function (f) {
          return (
            '<div class="hw-b s k' +
            f[4] +
            '" data-h="' +
            (f[2] - f[1]) +
            '" style="' +
            pos(f[1], f[2]) +
            '">' +
            f[3] +
            "</div>"
          );
        })
        .join("") +
      "</div></div>";
  });
  el.innerHTML = h + "</div>";
  el.setAttribute("role", "img");
  el.setAttribute(
    "aria-label",
    "A weekly timetable filling with study sessions around fixed classes, lunch and gym",
  );
  var bl = [].slice.call(el.querySelectorAll(".hw-b.s")),
    n = $("hwn"),
    bar = $("hwb"),
    still = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches,
    i,
    sum;
  function upd(v) {
    n.textContent = Math.round(v * 10) / 10 + " h";
    bar.style.width = Math.min(100, (v / TG) * 100) + "%";
  }
  function run() {
    bl.forEach(function (b) {
      b.classList.remove("in");
    });
    upd(0);
    i = 0;
    sum = 0;
    (function step() {
      if (document.hidden) {
        setTimeout(step, 600);
        return;
      }
      if (i >= bl.length) {
        setTimeout(run, 3400);
        return;
      }
      var b = bl[i++];
      b.classList.add("in");
      sum += +b.dataset.h;
      upd(sum);
      setTimeout(step, 460);
    })();
  }
  if (still) {
    bl.forEach(function (b) {
      b.classList.add("in");
    });
    upd(tot);
  } else setTimeout(run, 500);
})();
fill();
setMode(st.mode);
if (st.gen && !st.sess.length) run();
else draw();
