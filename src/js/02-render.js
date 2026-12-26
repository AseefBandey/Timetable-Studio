/**
 * Timetable rendering: grid, rows layout, day view, list view, stats header.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */

// Custom CSS template: a <style> element that holds the user's CSS (scoped to the timetable).
var US = document.createElement("style");
document.head.appendChild(US);
function applyCss() {
  US.textContent = st.tt === "custom" ? '.tt[data-tt="custom"]{' + st.css + "\n}" : "";
}

/* rendering */
var TD = (new Date().getDay() + 6) % 7;
function cc(q) {
  return (q.col != null ? q.col : q.i) % 6;
}
function ft(n) {
  if (+st.h24) return f(n);
  var h = Math.floor(n / 60),
    mi = n % 60;
  return (h % 12 || 12) + (mi ? ":" + ("0" + mi).slice(-2) : "") + (h % 24 < 12 ? " am" : " pm");
}
function rng(q) {
  return ft(q.s) + "–" + ft(q.e);
}
function hh(n) {
  return (n / 60).toFixed(1).replace(".0", "") + " h";
}
var winS = 480,
  winE = 1200,
  lastPw = 92,
  FONTS = {
    Karla: "'Karla',system-ui,sans-serif",
    Fraunces: "'Fraunces',Georgia,serif",
    "Space Mono": "'Space Mono',monospace",
    System: "system-ui,sans-serif",
  };
function win(p, s) {
  var S = m(s.from),
    E = m(s.to);
  if (st.fit && p.out.length) {
    var a = [],
      b = [];
    p.out.forEach(function (q) {
      a.push(q.s);
      b.push(q.e);
    });
    s.com.forEach(function (c) {
      a.push(m(c.s));
      b.push(m(c.e));
    });
    S = Math.max(S, Math.floor(Math.min.apply(0, a) / 60) * 60);
    E = Math.min(E, Math.ceil(Math.max.apply(0, b) / 60) * 60);
  }
  if (E <= S) E = S + 60;
  return [S, E];
}
function dn(d) {
  return st.long ? DL[d] : DN[d];
}
function tx(q) {
  return (st.times ? rng(q) : "") + (q.note ? (st.times ? " · " : "") + esc(q.note) : "");
}
function ttA(tt) {
  return (
    'data-today="' +
    (st.today ? 1 : 0) +
    '" data-tt="' +
    (tt || st.tt) +
    '" data-fill="' +
    st.fill +
    '" data-upper="' +
    (st.upper ? 1 : 0) +
    '" data-lines="' +
    (st.lines ? 1 : 0) +
    '" data-vt="' +
    (+st.vtext ? 1 : 0) +
    '" style="--r:' +
    st.rad +
    "px;--fs:" +
    st.tsize +
    "px;--fw:" +
    st.tw +
    (st.tfont && FONTS[st.tfont] ? ";--tf:" + FONTS[st.tfont] + ";--tfh:" + FONTS[st.tfont] : "") +
    '"'
  );
}
function gridRows(p, s, hr, ro) {
  var D = p.D,
    w = win(p, s),
    S = w[0],
    E = w[1],
    H = Math.ceil((E - S) / 60),
    pw = document.body.classList.contains("scr")
      ? Math.max(44, Math.floor((innerWidth - 150) / H))
      : hr * 2,
    rh = Math.max(54, hr + 12),
    h,
    d,
    k;
  winS = S;
  winE = E;
  lastPw = pw;
  h =
    '<div class="gr" style="--H:' +
    H +
    ";--pw:" +
    pw +
    "px;--rh:" +
    rh +
    'px"><div class="gh"></div><div class="grt">';
  for (k = 0; k < H; k++)
    h += '<span style="left:calc(' + k + '*var(--pw))">' + ft(S + k * 60) + "</span>";
  h += "</div>";
  for (d = 0; d < D; d++) {
    h +=
      '<div class="gh rl' +
      (d === TD ? " today" : "") +
      '">' +
      dn(d) +
      '</div><div class="grc' +
      (d === TD ? " today" : "") +
      '" data-d="' +
      d +
      '">';
    s.com.forEach(function (c) {
      if (daysOf(c.d).indexOf(d) < 0) return;
      var a = Math.max(S, m(c.s)),
        b = Math.min(E, m(c.e));
      if (b > a) h += blk(a, b, S, pw, "cm", c.t, "", "", 1);
    });
    p.out.forEach(function (q) {
      if (q.d === d && q.e > S && q.s < E)
        h += blk(
          Math.max(q.s, S),
          Math.min(q.e, E),
          S,
          pw,
          "k" + cc(q),
          q.n,
          tx(q),
          ro ? "" : q.id,
          1,
        );
    });
    h += nowL(d, S, E, pw, 1) + "</div>";
  }
  return h + "</div>";
}
function grid(p, s, hr, ro) {
  if (st.orient === "rows" && st.view !== "day") return gridRows(p, s, hr, ro);
  var D = p.D,
    w = win(p, s),
    S = w[0],
    E = w[1];
  winS = S;
  winE = E;
  var DS =
      st.view === "day"
        ? [dayIdx(D)]
        : Array.from({ length: D }, function (_, i) {
            return i;
          }),
    H = Math.ceil((E - S) / 60),
    h =
      '<div class="g' +
      (st.view === "day" ? " one" : "") +
      '" style="--D:' +
      DS.length +
      ";--H:" +
      H +
      ";--hr:" +
      hr +
      'px"><div class="gh"></div>',
    d,
    k;
  DS.forEach(function (d) {
    h += '<div class="gh' + (d === TD ? " today" : "") + '">' + dn(d) + "</div>";
  });
  h += '<div class="gt">';
  for (k = 0; k < H; k++)
    h += '<span style="top:calc(' + k + '*var(--hr))">' + ft(S + k * 60) + "</span>";
  h += "</div>";
  DS.forEach(function (d) {
    h += '<div class="gc' + (d === TD ? " today" : "") + '" data-d="' + d + '">';
    s.com.forEach(function (c) {
      if (daysOf(c.d).indexOf(d) < 0) return;
      var a = Math.max(S, m(c.s)),
        b = Math.min(E, m(c.e));
      if (b > a) h += blk(a, b, S, hr, "cm", c.t, "", "");
    });
    p.out.forEach(function (q) {
      if (q.d === d && q.e > S && q.s < E)
        h += blk(
          Math.max(q.s, S),
          Math.min(q.e, E),
          S,
          hr,
          "k" + cc(q),
          q.n,
          tx(q),
          ro ? "" : q.id,
        );
    });
    h += nowL(d, S, E, hr, 0) + "</div>";
  });
  return h + "</div>";
}
function nowL(d, S, E, u, rw) {
  if (!st.now || d !== TD) return "";
  var n = new Date(),
    mn = n.getHours() * 60 + n.getMinutes();
  if (mn < S || mn > E) return "";
  return (
    '<div class="' +
    (rw ? "nowv" : "now") +
    '" style="' +
    (rw ? "left:" : "top:") +
    ((mn - S) / 60) * u +
    'px"></div>'
  );
}
function dayIdx(D) {
  var x = st.dsel;
  return x >= 0 && x < D ? x : Math.min(TD, D - 1);
}
function dtabs() {
  var c = dayIdx(P.D);
  return (
    '<div class="seg dt" role="tablist">' +
    DN.slice(0, P.D)
      .map(function (n, i) {
        return (
          '<button type="button" data-dsel="' +
          i +
          '" aria-selected="' +
          (i === c) +
          '">' +
          n +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}
function blk(a, b, S, hr, cl, n, t, id, rw) {
  return (
    '<div class="b ' +
    cl +
    '" style="' +
    (rw
      ? "left:" + ((a - S) / 60) * hr + "px;width:" + Math.max(24, ((b - a) / 60) * hr - 2) + "px"
      : "top:" +
        ((a - S) / 60) * hr +
        "px;height:" +
        Math.max(18, ((b - a) / 60) * hr - 2) +
        "px") +
    '"' +
    (id
      ? ' data-id="' + id + '" role="button" tabindex="0" aria-label="Edit ' + esc(n) + '"'
      : "") +
    "><b>" +
    esc(n || "") +
    "</b>" +
    (t ? "<span>" + t + "</span>" : "") +
    "</div>"
  );
}
function list(p, s) {
  var h = '<div class="lst">';
  for (var d = 0; d < p.D; d++) {
    var it = p.out.filter(function (q) {
        return q.d === d;
      }),
      cm = s.com.filter(function (c) {
        return daysOf(c.d).indexOf(d) >= 0;
      });
    h += "<h4>" + DL[d] + (d === TD ? " (today)" : "") + "</h4>";
    if (!it.length && !cm.length) {
      h += '<div class="free">Free day</div>';
      continue;
    }
    var all = it
      .map(function (q) {
        return {
          s: q.s,
          e: q.e,
          n: q.n + (q.note ? ": " + q.note : ""),
          c: "k" + cc(q) + (q.done ? " done" : ""),
          id: q.id,
          dn: q.done,
        };
      })
      .concat(
        cm.map(function (c) {
          return { s: m(c.s), e: m(c.e), n: c.t, c: "" };
        }),
      )
      .sort(function (a, b) {
        return a.s - b.s;
      });
    h +=
      "<ul>" +
      all
        .map(function (q) {
          return (
            '<li class="' +
            q.c +
            '"' +
            (q.id ? ' data-id="' + q.id + '"' : "") +
            ">" +
            "<time>" +
            ft(q.s) +
            "–" +
            ft(q.e) +
            "</time><span>" +
            esc(q.n) +
            "</span></li>"
          );
        })
        .join("") +
      "</ul>";
  }
  return h + "</div>";
}
var scrHr = 0;
function draw() {
  draw0();
}
function draw0() {
  applyCss();
  var D = st.wkend ? 7 : 5,
    box = $("tt");
  P = st.gen
    ? {
        out: st.sess.filter(function (q) {
          return q.d < D;
        }),
        left: st.left,
        D: D,
      }
    : null;
  document.querySelectorAll("[data-v]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.v === st.view);
  });
  document.querySelectorAll("[data-t]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.dataset.t === st.tt);
  });
  if (!P) {
    $("stats").innerHTML = "";
    box.innerHTML = '<div class="empty">Add your subjects, then press Generate timetable.</div>';
    $("sum").textContent = "";
    $("warn").innerHTML = "";
    return;
  }
  var mins = P.out.reduce(function (a, q) {
    return a + q.e - q.s;
  }, 0);
  $("stats").innerHTML = statsHtml();
  $("sum").textContent =
    P.out.length + " sessions, " + hh(mins) + " of study across " + P.D + " days.";
  $("warn").innerHTML =
    everyWarn() +
    (P.left > 0
      ? '<div class="warn">' +
        Math.floor(P.left / 60) +
        " h " +
        (P.left % 60) +
        " min could not be placed. Widen your hours, shorten sessions, raise the daily limit or include weekends.</div>"
      : "");
  box.innerHTML =
    (st.view === "day" ? dtabs() : "") +
    '<div class="tt" ' +
    ttA() +
    ">" +
    hdrH() +
    '<div class="scroll">' +
    (st.view === "list" ? list(P, st) : grid(P, st, scrHr || st.hr, false)) +
    "</div>" +
    ftrH() +
    "</div>";
  if (st.ctab === "exp" && $("expvw") && $("cust").open) expPrev();
}
function everyWarn() {
  if (!st.every) return "";
  var n = 0;
  for (var d = 0; d < P.D; d++)
    if (
      !P.out.some(function (q) {
        return q.d === d;
      })
    )
      n++;
  return n
    ? '<div class="warn">' +
        n +
        " day" +
        (n > 1 ? "s have" : " has") +
        " no session. Add hours, shorten sessions or raise the daily limit.</div>"
    : "";
}
var HIST = [];
function snap() {
  HIST.push(JSON.stringify(st.sess));
  if (HIST.length > 30) HIST.shift();
}
function run() {
  snap();
  var r = plan(
    st,
    st.seed,
    st.sess.filter(function (q) {
      return q.pin;
    }),
  );
  st.sess = r.out;
  st.left = r.left;
  st.gen = true;
  save();
  draw();
}
