/**
 * Study targets, stats, and the HTML header/footer template (sanitised).
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* targets, stats, templates */
function r1(n) {
  return Math.round(n * 10) / 10;
}
function tgText() {
  var D = st.wkend ? 7 : 5,
    v = +st.tgt.v;
  if (!v) return "No target set.";
  return st.tgt.u === "d"
    ? v + " h per day = " + r1(v * D) + " h per week"
    : v + " h per week = " + r1(v / D) + " h per day";
}
function tgtWeek() {
  var v = +st.tgt.v;
  return v ? (st.tgt.u === "d" ? v * (st.wkend ? 7 : 5) : v) : 0;
}
function splitTarget() {
  var wk = tgtWeek(),
    sb = st.subs.filter(function (x) {
      return x.n.trim();
    });
  if (!wk || !sb.length) return;
  var tw = sb.reduce(function (a, x) {
    return a + (+x.p || 2);
  }, 0);
  sb.forEach(function (x) {
    x.h = Math.max(0.5, Math.round(((wk * (+x.p || 2)) / tw) * 2) / 2);
    x.u = "w";
  });
  save();
  subs();
}
$("split").onclick = splitTarget;
function statsHtml() {
  var D = P.D,
    per = [],
    tot = 0,
    i;
  for (i = 0; i < D; i++) {
    var mm = P.out
      .filter(function (q) {
        return q.d === i;
      })
      .reduce(function (a, q) {
        return a + q.e - q.s;
      }, 0);
    per.push(mm);
    tot += mm;
  }
  var tw = tgtWeek(),
    td = tw / D,
    mx = Math.max.apply(0, per.concat([60, td * 60]));
  var h =
    '<div class="stats"><div class="sn"><b>' +
    hh(tot) +
    "</b><span>planned this week</span></div>" +
    (tw
      ? '<div class="sn"><b>' +
        hh(tw * 60) +
        "</b><span>weekly target, " +
        Math.round((tot / 60 / tw) * 100) +
        '% reached</span></div><div class="sn"><b>' +
        hh(td * 60) +
        "</b><span>daily target</span></div>"
      : '<div class="sn"><b>' + hh(tot / D) + "</b><span>per day on average</span></div>") +
    "</div>";
  return h;
}
function cleanHtml(h) {
  var d = new DOMParser().parseFromString(h, "text/html");
  d.querySelectorAll("script,iframe,object,embed,link,meta,style,base,form").forEach(function (n) {
    n.remove();
  });
  d.querySelectorAll("*").forEach(function (el) {
    [].slice.call(el.attributes).forEach(function (a) {
      var n = a.name.toLowerCase(),
        v = a.value.trim().toLowerCase();
      if (
        n.indexOf("on") === 0 ||
        ((n === "href" || n === "src" || n === "action") && /^(javascript|data):/.test(v))
      )
        el.removeAttribute(a.name);
    });
  });
  return d.body.innerHTML;
}
function tpl(h) {
  var tot = P.out.reduce(function (a, q) {
      return a + q.e - q.s;
    }, 0),
    D = P.D,
    tw = tgtWeek(),
    T = {
      title: esc(st.title || ""),
      hours: hh(tot),
      sessions: P.out.length,
      days: D,
      perday: hh(tot / D),
      target: tw ? hh(tw * 60) : "none set",
      today: new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    };
  return cleanHtml(
    h.replace(/\{\{(\w+)\}\}/g, function (_, k) {
      return T[k] != null ? T[k] : "";
    }),
  );
}
function hdrH() {
  return st.tt === "custom" && st.hhtml.trim()
    ? '<div class="th">' + tpl(st.hhtml) + "</div>"
    : st.title
      ? '<h3 class="ttl">' + esc(st.title) + "</h3>"
      : "";
}
function ftrH() {
  return st.tt === "custom" && st.fhtml.trim() ? '<div class="tf">' + tpl(st.fhtml) + "</div>" : "";
}
