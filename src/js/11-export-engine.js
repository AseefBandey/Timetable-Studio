/**
 * Export engine: one layout drawn to canvas (PNG, JPEG), SVG or vector PDF.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* export engine: one layout, drawn to canvas (PNG, JPEG, PDF) or SVG */
function pal(tt) {
  var h = document.createElement("div");
  h.style.cssText = "position:absolute;left:-9999px;top:0;visibility:hidden";
  h.innerHTML =
    '<div class="tt" ' +
    ttA(tt) +
    ">" +
    [0, 1, 2, 3, 4, 5]
      .map(function (i) {
        return '<div class="b k' + i + '"></div>';
      })
      .join("") +
    "</div>";
  document.body.appendChild(h);
  var t = h.firstChild,
    cs = getComputedStyle(t),
    g = function (n) {
      return cs.getPropertyValue(n).trim();
    },
    o = {
      bg: cs.backgroundColor,
      ink: cs.color,
      mut: g("--tmut") || "#777",
      line: g("--tline") || "#ddd",
      r: parseFloat(g("--r")) || 8,
      font: cs.fontFamily,
      cols: [].map.call(t.children, function (c) {
        return getComputedStyle(c).getPropertyValue("--c").trim() || "#888";
      }),
    };
  document.body.removeChild(h);
  return o;
}
var _cx = document.createElement("canvas").getContext("2d");
function fitT(t, sz, wt, font, mw) {
  _cx.font = wt + " " + sz + "px " + font;
  if (_cx.measureText(t).width <= mw) return t;
  while (t.length > 1 && _cx.measureText(t + "…").width > mw) t = t.slice(0, -1);
  return t + "…";
}
function exLayout(fo) {
  var ex = st.ex,
    tt = ex.th || st.tt,
    c = pal(tt),
    D = P.D,
    w = win(P, st),
    S = w[0],
    E = w[1],
    H = Math.ceil((E - S) / 60),
    rows = st.orient === "rows",
    fs = (+st.tsize || 13) * 1.15,
    pad = +ex.pad || 0,
    LW = rows ? 104 : 92,
    TT = ex.title && st.title ? 88 : 14,
    TH = TT + 36,
    uh = rows ? 126 : Math.max(56, st.hr * 1.35),
    CW = 164,
    RH = 72,
    GW = rows ? H * uh : D * CW,
    GH = rows ? D * RH : H * uh,
    names = [],
    mins = {},
    cols = {};
  P.out.forEach(function (q) {
    if (!(q.n in mins)) {
      mins[q.n] = 0;
      names.push(q.n);
      cols[q.n] = c.cols[cc(q)];
    }
    mins[q.n] += q.e - q.s;
  });
  var LG = ex.legend && names.length ? (names.length > 6 ? 74 : 48) : 0,
    FT = ex.foot ? 32 : 0,
    W = Math.ceil(pad * 2 + LW + GW),
    HT = Math.ceil(pad * 2 + TH + GH + LG + FT),
    X = pad + LW,
    Y = pad + TH,
    ops = [],
    font = fo || c.font,
    mode =
      st.fill !== "tint"
        ? st.fill
        : { terminal: "outline", blueprint: "outline", brutal: "solid" }[tt] || "tint",
    T = function (x, y, t, sz, wt, al, fl, mw) {
      ops.push(["t", x, y, mw ? fitT(t, sz, wt, font, mw) : t, sz, wt, al, fl]);
    },
    L = function (x1, y1, x2, y2) {
      if (st.lines) ops.push(["l", x1, y1, x2, y2, c.line]);
    },
    k,
    d;
  if (ex.title && st.title) {
    var tot0 = P.out.reduce(function (a, q) {
        return a + q.e - q.s;
      }, 0),
      tw0 = tgtWeek();
    T(pad, pad + 40, st.title, Math.round(fs * 2.1), 700, "start", c.ink, W - pad * 2);
    T(
      pad,
      pad + 68,
      hh(tot0) +
        " planned this week" +
        (tw0 ? ", target " + hh(tw0 * 60) : "") +
        ", " +
        D +
        " days",
      fs,
      400,
      "start",
      c.mut,
      W - pad * 2,
    );
  }
  for (k = 0; k <= H; k++) {
    var pp = k * uh;
    if (rows) {
      L(X + pp, Y, X + pp, Y + GH);
      if (k < H) T(X + pp + 6, Y - 12, ft(S + k * 60), fs - 1, 400, "start", c.mut);
    } else {
      L(X, Y + pp, X + GW, Y + pp);
      if (k < H) T(X - 10, Y + pp + 5, ft(S + k * 60), fs - 1, 400, "end", c.mut);
    }
  }
  for (d = 0; d <= D; d++) {
    if (rows) L(pad, Y + d * RH, X + GW, Y + d * RH);
    else L(X + d * CW, Y, X + d * CW, Y + GH);
  }
  for (d = 0; d < D; d++) {
    var nm = dn(d);
    if (st.upper) nm = nm.toUpperCase();
    var f2 = c.ink;
    if (rows) T(pad, Y + d * RH + RH / 2 + 5, nm, fs + 1, 700, "start", f2);
    else T(X + d * CW + CW / 2, Y - 14, nm, fs + 1, 700, "middle", f2);
  }
  var bx = function (q, col, label, sub, cm) {
    var a = Math.max(q.s, S),
      b = Math.min(q.e, E);
    if (b <= a) return;
    var x, y, wd, h;
    if (rows) {
      x = X + ((a - S) / 60) * uh + 1;
      wd = ((b - a) / 60) * uh - 2;
      y = Y + q.d * RH + 5;
      h = RH - 10;
    } else {
      x = X + q.d * CW + 3;
      wd = CW - 6;
      y = Y + ((a - S) / 60) * uh + 1;
      h = ((b - a) / 60) * uh - 2;
    }
    var fl = cm ? c.mut : mode === "outline" || mode === "bar" ? null : col,
      fo = cm ? 0.24 : mode === "tint" ? 0.22 : 1,
      sk = cm
        ? null
        : mode === "outline"
          ? col
          : tt === "brutal" && mode === "solid"
            ? "#000"
            : null,
      txt = mode === "solid" && !cm ? "#16130e" : c.ink;
    if (ex.bg !== "clear")
      ops.push(["r", x, y, wd, h, c.r, ex.bg === "white" ? "#ffffff" : c.bg, 1, null, 0, 0]);
    ops.push(["r", x, y, wd, h, c.r, fl, fo, sk, 1.8, 0]);
    if (cm || mode === "tint" || mode === "bar") ops.push(["b", x, y, wd, h, col, c.r]);
    T(x + 14, y + fs + 9, label, fs, +st.tw || 700, "start", txt, wd - 22);
    if (sub && h > fs * 2 + 14)
      T(
        x + 14,
        y + fs * 2 + 12,
        sub,
        fs - 2,
        400,
        "start",
        mode === "solid" && !cm ? txt : c.mut,
        wd - 22,
      );
  };
  st.com.forEach(function (cm) {
    daysOf(cm.d).forEach(function (d) {
      if (d < D) bx({ d: d, s: m(cm.s), e: m(cm.e) }, c.mut, cm.t, "", true);
    });
  });
  P.out.forEach(function (q) {
    bx(
      q,
      c.cols[cc(q)],
      q.n,
      (st.times ? rng(q) : "") + (q.note ? (st.times ? " · " : "") + q.note : ""),
      false,
    );
  });
  if (LG) {
    var lx = pad,
      ly = Y + GH + 34;
    names.forEach(function (n) {
      var lab = n + ", " + hh(mins[n]);
      _cx.font = "400 " + fs + "px " + font;
      var wd = _cx.measureText(lab).width + 44;
      if (lx + wd > W - pad && lx > pad) {
        lx = pad;
        ly += 26;
      }
      ops.push(["r", lx, ly - 11, 12, 12, 3, cols[n], 1, null, 0, 0]);
      T(lx + 20, ly, lab, fs, 400, "start", c.ink);
      lx += wd;
    });
  }
  if (FT)
    T(
      W - pad,
      HT - pad - 8,
      new Date().toLocaleDateString() + "  ·  Timetable Studio",
      fs - 2,
      400,
      "end",
      c.mut,
    );
  return { W: W, H: HT, ops: ops, bg: c.bg, font: font };
}
function exBg(L) {
  var b = st.ex.bg;
  return b === "white" ? "#ffffff" : b === "clear" ? null : L.bg;
}
function toCanvas(L, sc, bg, cw, ch, ox, oy) {
  var cv = document.createElement("canvas");
  cv.width = Math.ceil(cw || L.W * sc);
  cv.height = Math.ceil(ch || L.H * sc);
  var x = cv.getContext("2d");
  if (bg) {
    x.fillStyle = bg;
    x.fillRect(0, 0, cv.width, cv.height);
  }
  x.translate(ox || 0, oy || 0);
  x.scale(sc, sc);
  var rr = function (a, b, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    x.beginPath();
    x.moveTo(a + r, b);
    x.arcTo(a + w, b, a + w, b + h, r);
    x.arcTo(a + w, b + h, a, b + h, r);
    x.arcTo(a, b + h, a, b, r);
    x.arcTo(a, b, a + w, b, r);
    x.closePath();
  };
  L.ops.forEach(function (o) {
    var t = o[0];
    if (t === "l") {
      x.strokeStyle = o[5];
      x.lineWidth = 1;
      x.beginPath();
      x.moveTo(o[1], o[2]);
      x.lineTo(o[3], o[4]);
      x.stroke();
    } else if (t === "r") {
      rr(o[1], o[2], o[3], o[4], o[5]);
      if (o[6]) {
        x.globalAlpha = o[7];
        x.fillStyle = o[6];
        x.fill();
        x.globalAlpha = 1;
      }
      if (o[8]) {
        x.strokeStyle = o[8];
        x.lineWidth = o[9];
        x.setLineDash(o[10] ? [5, 4] : []);
        x.stroke();
        x.setLineDash([]);
      }
    } else if (t === "b") {
      x.save();
      rr(o[1], o[2], o[3], o[4], o[6]);
      x.clip();
      x.fillStyle = o[5];
      x.fillRect(o[1], o[2], 5, o[4]);
      x.restore();
    } else {
      x.font = o[5] + " " + o[4] + "px " + L.font;
      x.textAlign = o[6] === "middle" ? "center" : o[6] === "end" ? "right" : "left";
      x.fillStyle = o[7];
      x.fillText(o[3], o[1], o[2]);
    }
  });
  return cv;
}
function toSVG(L, bg) {
  var n = 0,
    o = [
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        L.W +
        '" height="' +
        L.H +
        '" viewBox="0 0 ' +
        L.W +
        " " +
        L.H +
        '" font-family="' +
        esc(L.font) +
        '" text-rendering="geometricPrecision">',
    ];
  if (bg) o.push('<rect width="100%" height="100%" fill="' + esc(bg) + '"/>');
  L.ops.forEach(function (p) {
    var t = p[0];
    if (t === "l")
      o.push(
        '<line x1="' +
          p[1] +
          '" y1="' +
          p[2] +
          '" x2="' +
          p[3] +
          '" y2="' +
          p[4] +
          '" stroke="' +
          esc(p[5]) +
          '"/>',
      );
    else if (t === "r")
      o.push(
        '<rect x="' +
          p[1] +
          '" y="' +
          p[2] +
          '" width="' +
          p[3] +
          '" height="' +
          p[4] +
          '" rx="' +
          p[5] +
          '" fill="' +
          (p[6] ? esc(p[6]) : "none") +
          '" fill-opacity="' +
          p[7] +
          '" stroke="' +
          (p[8] ? esc(p[8]) : "none") +
          '" stroke-width="' +
          p[9] +
          '"' +
          (p[10] ? ' stroke-dasharray="5 4"' : "") +
          "/>",
      );
    else if (t === "b") {
      var id = "b" + n++;
      o.push(
        '<clipPath id="' +
          id +
          '"><rect x="' +
          p[1] +
          '" y="' +
          p[2] +
          '" width="' +
          p[3] +
          '" height="' +
          p[4] +
          '" rx="' +
          p[6] +
          '"/></clipPath><rect x="' +
          p[1] +
          '" y="' +
          p[2] +
          '" width="5" height="' +
          p[4] +
          '" fill="' +
          esc(p[5]) +
          '" clip-path="url(#' +
          id +
          ')"/>',
      );
    } else
      o.push(
        '<text x="' +
          p[1] +
          '" y="' +
          p[2] +
          '" font-size="' +
          p[4] +
          '" font-weight="' +
          p[5] +
          '" text-anchor="' +
          p[6] +
          '" fill="' +
          esc(p[7]) +
          '">' +
          esc(p[3]) +
          "</text>",
      );
  });
  o.push("</svg>");
  return o.join("");
}
var _px = document.createElement("canvas");
_px.width = _px.height = 1;
var _pc = _px.getContext("2d", { willReadFrequently: true });
function rgba(c) {
  _pc.clearRect(0, 0, 1, 1);
  _pc.fillStyle = "#000";
  _pc.fillStyle = c;
  _pc.fillRect(0, 0, 1, 1);
  var d = _pc.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
}
function pdfVec(L, bg, pw, ph, k, ox, oy) {
  var n = function (v) {
      return Math.round(v * 100) / 100;
    },
    col = function (c) {
      var a = rgba(c);
      return n(a[0]) + " " + n(a[1]) + " " + n(a[2]);
    },
    gs = {},
    G = function (a) {
      a = Math.round(a * 100) / 100;
      if (a >= 0.99) return "";
      var q = "G" + Math.round(a * 100);
      gs[q] = a;
      return "/" + q + " gs ";
    },
    rr = function (x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      var c = r * 0.5523;
      return (
        n(x + r) +
        " " +
        n(y) +
        " m " +
        n(x + w - r) +
        " " +
        n(y) +
        " l " +
        n(x + w - r + c) +
        " " +
        n(y) +
        " " +
        n(x + w) +
        " " +
        n(y + r - c) +
        " " +
        n(x + w) +
        " " +
        n(y + r) +
        " c " +
        n(x + w) +
        " " +
        n(y + h - r) +
        " l " +
        n(x + w) +
        " " +
        n(y + h - r + c) +
        " " +
        n(x + w - r + c) +
        " " +
        n(y + h) +
        " " +
        n(x + w - r) +
        " " +
        n(y + h) +
        " c " +
        n(x + r) +
        " " +
        n(y + h) +
        " l " +
        n(x + r - c) +
        " " +
        n(y + h) +
        " " +
        n(x) +
        " " +
        n(y + h - r + c) +
        " " +
        n(x) +
        " " +
        n(y + h - r) +
        " c " +
        n(x) +
        " " +
        n(y + r) +
        " l " +
        n(x) +
        " " +
        n(y + r - c) +
        " " +
        n(x + r - c) +
        " " +
        n(y) +
        " " +
        n(x + r) +
        " " +
        n(y) +
        " c h"
      );
    },
    wa = function (t) {
      var M = {
          "–": "\x96",
          "—": "\x97",
          "‘": "\x91",
          "’": "\x92",
          "“": "\x93",
          "”": "\x94",
          "•": "\x95",
          "…": "\x85",
        },
        o = "",
        i,
        ch,
        c;
      for (i = 0; i < t.length; i++) {
        ch = t[i];
        c = ch.charCodeAt(0);
        o += M[ch] || (c < 256 ? ch : "?");
      }
      return o.replace(/[\\()]/g, "\\$&");
    },
    o = [];
  o.push(
    col(bg) + " rg 0 0 " + n(pw) + " " + n(ph) + " re f",
    "q " + n(k) + " 0 0 " + n(-k) + " " + n(ox) + " " + n(oy + L.H * k) + " cm",
  );
  L.ops.forEach(function (p) {
    var t = p[0];
    if (t === "l")
      o.push(
        "q " +
          G(rgba(p[5])[3]) +
          col(p[5]) +
          " RG 1 w " +
          n(p[1]) +
          " " +
          n(p[2]) +
          " m " +
          n(p[3]) +
          " " +
          n(p[4]) +
          " l S Q",
      );
    else if (t === "r") {
      if (p[6])
        o.push(
          "q " +
            G(rgba(p[6])[3] * p[7]) +
            col(p[6]) +
            " rg " +
            rr(p[1], p[2], p[3], p[4], p[5]) +
            " f Q",
        );
      if (p[8])
        o.push(
          "q " +
            G(rgba(p[8])[3]) +
            col(p[8]) +
            " RG " +
            p[9] +
            " w " +
            (p[10] ? "[5 4] 0 d " : "") +
            rr(p[1], p[2], p[3], p[4], p[5]) +
            " S Q",
        );
    } else if (t === "b")
      o.push(
        "q " +
          rr(p[1], p[2], p[3], p[4], p[6]) +
          " W n " +
          col(p[5]) +
          " rg " +
          n(p[1]) +
          " " +
          n(p[2]) +
          " 5 " +
          n(p[4]) +
          " re f Q",
      );
    else {
      var bd = p[5] >= 600;
      _cx.font = (bd ? "700" : "400") + " " + p[4] + "px Helvetica, Arial, sans-serif";
      var w = _cx.measureText(p[3]).width,
        x = p[6] === "middle" ? p[1] - w / 2 : p[6] === "end" ? p[1] - w : p[1];
      o.push(
        "q " +
          G(rgba(p[7])[3]) +
          col(p[7]) +
          " rg BT /" +
          (bd ? "F2" : "F1") +
          " " +
          p[4] +
          " Tf 1 0 0 -1 " +
          n(x) +
          " " +
          n(p[2]) +
          " Tm (" +
          wa(p[3]) +
          ") Tj ET Q",
      );
    }
  });
  o.push("Q");
  var content = o.join("\n"),
    gsd = Object.keys(gs)
      .map(function (q) {
        return "/" + q + "<</ca " + gs[q] + "/CA " + gs[q] + ">>";
      })
      .join("");
  var parts = [],
    off = [],
    pos = 0,
    add = function (t) {
      var u = new Uint8Array(t.length),
        i;
      for (i = 0; i < t.length; i++) u[i] = t.charCodeAt(i) & 255;
      parts.push(u);
      pos += u.length;
    },
    obj = function (i, b) {
      off[i] = pos;
      add(i + " 0 obj\n" + b + "\nendobj\n");
    };
  add("%PDF-1.4\n");
  obj(1, "<</Type/Catalog/Pages 2 0 R>>");
  obj(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>");
  obj(
    3,
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 " +
      n(pw) +
      " " +
      n(ph) +
      "]/Resources<</Font<</F1 5 0 R/F2 6 0 R>>/ExtGState<<" +
      gsd +
      ">>>>/Contents 4 0 R>>",
  );
  obj(4, "<</Length " + content.length + ">>\nstream\n" + content + "\nendstream");
  obj(5, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>");
  obj(6, "<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>");
  var xr = pos;
  add(
    "xref\n0 7\n0000000000 65535 f \n" +
      [1, 2, 3, 4, 5, 6]
        .map(function (i) {
          return ("0000000000" + off[i]).slice(-10) + " 00000 n \n";
        })
        .join("") +
      "trailer\n<</Size 7/Root 1 0 R>>\nstartxref\n" +
      xr +
      "\n%%EOF",
  );
  return new Blob(parts, { type: "application/pdf" });
}
function exFonts(cb) {
  var f = pal(st.ex.th || st.tt).font;
  try {
    Promise.all(
      ["400", "700"].map(function (w) {
        return document.fonts.load(w + " 16px " + f);
      }),
    ).then(function () {
      cb();
    }, cb);
  } catch (e) {
    cb();
  }
}
function exMake(fmt, cb) {
  exFonts(function () {
    var ex = st.ex,
      nm = (ex.name || "").replace(/[^\w\- ]+/g, "").trim() || "study-timetable",
      sc = +ex.scale || 4;
    if (fmt === "pdf") {
      var L = exLayout("Helvetica, Arial, sans-serif"),
        bg = exBg(L) || "#ffffff",
        PS = { a4: [595.28, 841.89], letter: [612, 792], a3: [841.89, 1190.55] },
        ps = PS[ex.page],
        fit = !ps,
        pw,
        ph;
      if (fit) {
        pw = L.W * 0.75;
        ph = L.H * 0.75;
      } else {
        pw = ps[0];
        ph = ps[1];
        if (ex.pori === "land" || (ex.pori !== "port" && L.W >= L.H)) {
          var t = pw;
          pw = ph;
          ph = t;
        }
      }
      var mg = fit ? 0 : 28,
        k = Math.min((pw - mg * 2) / L.W, (ph - mg * 2) / L.H);
      cb(pdfVec(L, bg, pw, ph, k, (pw - L.W * k) / 2, (ph - L.H * k) / 2), nm + ".pdf");
      return;
    }
    var L2 = exLayout(),
      bg2 = exBg(L2);
    if (fmt === "svg") {
      cb(new Blob([toSVG(L2, bg2)], { type: "image/svg+xml" }), nm + ".svg");
      return;
    }
    sc = Math.min(sc, Math.sqrt(1.6e8 / (L2.W * L2.H)));
    if (fmt === "png") {
      toCanvas(L2, sc, bg2).toBlob(function (b) {
        cb(b, nm + ".png");
      }, "image/png");
      return;
    }
    toCanvas(L2, sc, bg2 || "#ffffff").toBlob(
      function (b) {
        cb(b, nm + ".jpg");
      },
      "image/jpeg",
      0.97,
    );
  });
}
function exGo(fmt) {
  if (!P || !DLd) return;
  exMake(fmt, function (b, n) {
    dl(n, b, b.type);
  });
}
function expPrev() {
  var w = $("expvw");
  if (!w || !P) return;
  exFonts(function () {
    var L = exLayout(),
      bg = exBg(L),
      sc = Math.max(1, ((w.clientWidth || 520) * (window.devicePixelRatio || 1)) / L.W),
      cv = toCanvas(L, sc, bg),
      f = st.ex.fmt,
      e = $("exinfo"),
      z = Math.min(+st.ex.scale || 4, Math.sqrt(1.6e8 / (L.W * L.H)));
    w.innerHTML = "";
    w.appendChild(cv);
    if (e)
      e.textContent =
        f === "pdf" || f === "svg"
          ? "Vector output: text and lines stay sharp at any zoom or print size."
          : Math.round(L.W * z) + " × " + Math.round(L.H * z) + " px";
  });
}
$("pngd").onclick = function () {
  exGo("png");
};
$("pdfd").onclick = function () {
  exGo("pdf");
};
$("jpgd").onclick = function () {
  exGo("jpg");
};
$("svgd").onclick = function () {
  exGo("svg");
};
