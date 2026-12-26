/**
 * Session dialog: add, edit, move, repeat, delete, undo, click-to-add.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* editing */
var cur = 0;
function opts(sel, arr, v) {
  sel.innerHTML = arr
    .map(function (o) {
      return (
        '<option value="' +
        o[0] +
        '"' +
        (String(o[0]) === String(v) ? " selected" : "") +
        ">" +
        esc(o[1]) +
        "</option>"
      );
    })
    .join("");
}
function openD(id, pre) {
  var q = id
      ? st.sess.find(function (x) {
          return x.id == id;
        })
      : null,
    D = st.wkend ? 7 : 5;
  cur = q ? q.id : 0;
  pre = pre || {};
  $("dh").textContent = q ? "Edit session" : "Add session";
  $("dsl").innerHTML = st.subs
    .filter(function (x) {
      return x.n.trim();
    })
    .map(function (x) {
      return '<option value="' + esc(x.n) + '">';
    })
    .join("");
  $("ds").value = q ? q.n : $("dsl").firstChild ? $("dsl").firstChild.value : "";
  $("dcol").value = q && q.col != null ? q.col : "";
  opts(
    $("dd"),
    DL.slice(0, D).map(function (n, i) {
      return [i, n];
    }),
    q ? q.d : pre.d != null ? pre.d : Math.min(TD, D - 1),
  );
  var s0 = q ? q.s : pre.s != null ? pre.s : m(st.from);
  $("dst").value = f(s0);
  $("den").value = f(q ? q.e : s0 + +st.len);
  $("ddel").hidden = !q;
  $("derr").textContent = "";
  $("dnote").value = (q && q.note) || "";
  $("rp").innerHTML = DL.slice(0, D)
    .map(function (n, i) {
      return (
        '<button type="button" class="chip" data-d="' +
        i +
        '" aria-pressed="false">' +
        DN[i] +
        "</button>"
      );
    })
    .join("");
  $("ov").hidden = false;
  $("ds").focus();
}
$("rp").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
};
$("undo").onclick = function () {
  var h = HIST.pop();
  if (h) {
    st.sess = JSON.parse(h);
    save();
    draw();
  }
};
$("dsv").onclick = function () {
  var d = +$("dd").value,
    s = m($("dst").value),
    e = m($("den").value),
    n = $("ds").value.trim() || "Study",
    i = st.subs.findIndex(function (x) {
      return x.n === n;
    });
  if (i < 0)
    i =
      n.split("").reduce(function (a, c) {
        return a + c.charCodeAt(0);
      }, 0) % 6;
  if (!(e > s)) {
    $("derr").textContent = "The end time must be after the start time.";
    return;
  }
  var hit = st.sess.find(function (q) {
    return q.id !== cur && q.d === d && s < q.e && e > q.s;
  });
  var hc = st.com.find(function (c) {
    return daysOf(c.d).indexOf(d) >= 0 && s < m(c.e) && e > m(c.s);
  });
  if (hit || hc) {
    $("derr").textContent =
      "Overlaps with " +
      (hit
        ? hit.n + " (" + f(hit.s) + "–" + f(hit.e) + ")"
        : hc.t + " (" + hc.s + "–" + hc.e + ")") +
      ".";
    return;
  }
  snap();
  var o = cur
    ? st.sess.find(function (q) {
        return q.id === cur;
      })
    : null;
  if (!o) {
    o = { id: uid() };
    st.sess.push(o);
  }
  Object.assign(o, { d: d, s: s, e: e, i: i, n: n, pin: true });
  if ($("dcol").value === "") delete o.col;
  else o.col = +$("dcol").value;
  o.note = $("dnote").value.trim();
  if (!o.note) delete o.note;
  var skipped = 0;
  $("rp")
    .querySelectorAll("[aria-pressed=true]")
    .forEach(function (b) {
      var d2 = +b.dataset.d;
      if (d2 === d) return;
      if (
        st.sess.some(function (q) {
          return q.d === d2 && s < q.e && e > q.s;
        }) ||
        st.com.some(function (c) {
          return daysOf(c.d).indexOf(d2) >= 0 && s < m(c.e) && e > m(c.s);
        })
      ) {
        skipped++;
        return;
      }
      st.sess.push(Object.assign({}, o, { id: uid(), d: d2 }));
    });
  st.sess.sort(function (a, b) {
    return a.d - b.d || a.s - b.s;
  });
  st.gen = true;
  save();
  draw();
  if (skipped) {
    $("derr").textContent =
      "Added. Skipped " + skipped + " day" + (skipped > 1 ? "s" : "") + " that overlap something.";
    return;
  }
  $("ov").hidden = true;
};
$("ddel").onclick = function () {
  snap();
  st.sess = st.sess.filter(function (q) {
    return q.id !== cur;
  });
  save();
  draw();
  $("ov").hidden = true;
};
$("dcan").onclick = function () {
  $("ov").hidden = true;
};
$("ov").onclick = function (e) {
  if (e.target === this) this.hidden = true;
};
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    $("ov").hidden = true;
    $("ov2").hidden = true;
  }
});
$("addSess").onclick = function () {
  openD(0);
};
var ttClick = function (e) {
  var dt = e.target.closest("[data-dsel]");
  if (dt) {
    st.dsel = +dt.dataset.dsel;
    save();
    draw();
    return;
  }
  var b = e.target.closest("[data-id]");
  if (b) {
    openD(+b.dataset.id);
    return;
  }
  var gc = e.target.closest(".gc[data-d],.grc[data-d]");
  if (gc && !e.target.closest(".b")) {
    var r = gc.getBoundingClientRect(),
      t = gc.classList.contains("grc")
        ? winS + Math.floor(((e.clientX - r.left) / lastPw) * 4) * 15
        : winS + Math.floor(((e.clientY - r.top) / (scrHr || st.hr)) * 4) * 15;
    openD(0, { d: +gc.dataset.d, s: Math.max(0, Math.min(t, winE - 15)) });
  }
};
$("tt").addEventListener("click", ttClick);
$("tt").addEventListener("keydown", function (e) {
  if (e.key === "Enter" || e.key === " ") {
    var b = e.target.closest(".b[data-id]");
    if (b) {
      e.preventDefault();
      openD(+b.dataset.id);
    }
  }
});
var rt = 0;
$("reset").onclick = function () {
  if (!rt) {
    this.textContent = "Click again to erase everything";
    rt = setTimeout(function () {
      rt = 0;
      $("reset").textContent = "Start over";
    }, 3000);
    return;
  }
  clearTimeout(rt);
  rt = 0;
  this.textContent = "Start over";
  st = JSON.parse(JSON.stringify(DEF));
  try {
    localStorage.removeItem("tts-v1");
  } catch (e) {}
  fill();
  draw();
};
