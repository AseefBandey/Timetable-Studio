/**
 * Copy one day's sessions onto other days.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* copy a day */
function busy(d, s, e) {
  return (
    st.sess.some(function (q) {
      return q.d === d && s < q.e && e > q.s;
    }) ||
    st.com.some(function (c) {
      return daysOf(c.d).indexOf(d) >= 0 && s < m(c.e) && e > m(c.s);
    })
  );
}
var cm_ = "add";
$("cpd").onclick = function () {
  var D = st.wkend ? 7 : 5;
  opts(
    $("cfrom"),
    DL.slice(0, D).map(function (n, i) {
      return [i, n];
    }),
    Math.min(TD, D - 1),
  );
  $("cto").innerHTML = DL.slice(0, D)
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
  $("cmsg").textContent = "";
  $("ov2").hidden = false;
};
$("cto").onclick = function (e) {
  var b = e.target.closest("button");
  if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
};
$("cmode").onclick = function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  cm_ = b.dataset.cm;
  [].forEach.call($("cmode").children, function (x) {
    x.setAttribute("aria-selected", x === b);
  });
};
$("ccan").onclick = function () {
  $("ov2").hidden = true;
};
$("ov2").onclick = function (e) {
  if (e.target === this) this.hidden = true;
};
$("capp").onclick = function () {
  var from = +$("cfrom").value,
    T = [].filter
      .call($("cto").children, function (b) {
        return b.getAttribute("aria-pressed") === "true";
      })
      .map(function (b) {
        return +b.dataset.d;
      })
      .filter(function (d) {
        return d !== from;
      }),
    src = st.sess.filter(function (q) {
      return q.d === from;
    });
  if (!T.length) {
    $("cmsg").textContent = "Choose at least one day to copy to.";
    return;
  }
  if (!src.length) {
    $("cmsg").textContent = "That day has no sessions to copy.";
    return;
  }
  snap();
  if (cm_ === "replace")
    st.sess = st.sess.filter(function (q) {
      return T.indexOf(q.d) < 0;
    });
  var skip = 0;
  T.forEach(function (d) {
    src.forEach(function (q) {
      if (busy(d, q.s, q.e)) {
        skip++;
        return;
      }
      st.sess.push(Object.assign({}, q, { id: uid(), d: d, pin: true }));
    });
  });
  st.sess.sort(function (a, b) {
    return a.d - b.d || a.s - b.s;
  });
  st.gen = true;
  save();
  draw();
  if (skip) {
    $("cmsg").textContent =
      "Copied. " +
      skip +
      " session" +
      (skip > 1 ? "s were" : " was") +
      " skipped because of overlaps.";
    return;
  }
  $("ov2").hidden = true;
};
