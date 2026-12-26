/**
 * Light/Dark/Auto mode, backup and restore, live clock refresh.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* colour mode, backup, live clock */
function skin(x) {
  st.skin = x;
  var r = document.documentElement;
  if (x === "auto") r.removeAttribute("data-theme");
  else r.setAttribute("data-theme", x);
  $("skin").textContent = { auto: "Auto", light: "Light", dark: "Dark" }[x];
}
$("skin").onclick = function () {
  skin({ auto: "light", light: "dark", dark: "auto" }[st.skin || "auto"]);
  save();
};
skin(st.skin || "auto");
function num(v, a, b, d) {
  v = +v;
  return isNaN(v) ? d : Math.min(b, Math.max(a, v));
}
function restore(o) {
  var r = {};
  Object.keys(DEF).forEach(function (k) {
    var v = o[k],
      d = DEF[k];
    if (v == null || typeof v !== typeof d || Array.isArray(v) !== Array.isArray(d)) return;
    if (k === "subs")
      v = v.slice(0, 40).map(function (x) {
        return {
          n: String(x.n || "").slice(0, 40),
          h: num(x.h, 0, 80, 0),
          p: num(x.p, 1, 3, 2),
          u: x.u === "d" ? "d" : "w",
        };
      });
    else if (k === "com")
      v = v.slice(0, 60).map(function (x) {
        var t = /^\d\d:\d\d$/;
        return {
          t: String(x.t || "").slice(0, 40),
          d: /^(wk|all|we|[0-6])$/.test(String(x.d)) ? String(x.d) : "wk",
          s: t.test(x.s) ? x.s : "09:00",
          e: t.test(x.e) ? x.e : "10:00",
        };
      });
    else if (k === "sess")
      v = v.slice(0, 600).map(function (x) {
        var y = {
          id: uid(),
          d: num(x.d, 0, 6, 0),
          s: num(x.s, 0, 1439, 0),
          e: num(x.e, 1, 1440, 60),
          i: num(x.i, 0, 99, 0),
          n: String(x.n || "Study").slice(0, 40),
          pin: !!x.pin,
          done: false,
        };
        if (x.col != null) y.col = num(x.col, 0, 5, 0);
        if (x.note) y.note = String(x.note).slice(0, 60);
        return y;
      });
    else if (typeof v === "object") {
      var m2 = Object.assign({}, d);
      Object.keys(d).forEach(function (q) {
        if (typeof v[q] === typeof d[q]) m2[q] = v[q];
      });
      v = m2;
    } else if (typeof v === "string") v = v.slice(0, 20000);
    r[k] = v;
  });
  return r;
}
$("bakd").onclick = function () {
  dl("timetable-studio-backup.json", JSON.stringify(st, null, 1), "application/json");
};
$("restf").onchange = function () {
  var f = this.files[0],
    inp = this;
  if (!f) return;
  var rd = new FileReader(),
    eh = $("eh"),
    old = eh.textContent;
  rd.onload = function () {
    try {
      var o = restore(JSON.parse(rd.result));
      snap();
      Object.assign(st, o);
      save();
      fill();
      setMode(st.mode);
      skin(st.skin || "auto");
      draw();
      eh.textContent = "Backup restored.";
    } catch (e) {
      eh.textContent = "That file could not be read.";
    }
    eh.hidden = false;
    setTimeout(function () {
      eh.textContent = old;
    }, 3500);
  };
  rd.readAsText(f);
  inp.value = "";
};
setInterval(function () {
  if (!P || !$("ov").hidden || !$("ov2").hidden) return;
  var a = document.activeElement;
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return;
  draw();
}, 60000);
