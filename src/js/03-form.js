/**
 * Planning form: subjects, commitments, tabs, generate and reset.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* form */
function subs() {
  fillL(
    "subs",
    st.subs
      .map(function (x, i) {
        return (
          '<div class="row subj"><input aria-label="Subject name" data-s="' +
          i +
          '" data-f="n" value="' +
          esc(x.n) +
          '" placeholder="Subject"><span class="mv"><button type="button" data-up="' +
          i +
          '" aria-label="Move up"' +
          (i ? "" : " disabled") +
          '>↑</button><button type="button" data-dn="' +
          i +
          '" aria-label="Move down"' +
          (i < st.subs.length - 1 ? "" : " disabled") +
          '>↓</button></span><input aria-label="Hours per week" type="number" min="0" max="40" step="0.5" data-s="' +
          i +
          '" data-f="h" value="' +
          x.h +
          '"><select aria-label="Hours unit" data-s="' +
          i +
          '" data-f="u"><option value="w"' +
          (x.u === "d" ? "" : " selected") +
          '>Week</option><option value="d"' +
          (x.u === "d" ? " selected" : "") +
          '>Day</option></select><select aria-label="Priority" data-s="' +
          i +
          '" data-f="p">' +
          [
            [3, "High"],
            [2, "Mid"],
            [1, "Low"],
          ]
            .map(function (o) {
              return (
                '<option value="' +
                o[0] +
                '"' +
                (x.p == o[0] ? " selected" : "") +
                ">" +
                o[1] +
                "</option>"
              );
            })
            .join("") +
          '</select><button class="x" type="button" data-rs="' +
          i +
          '" aria-label="Remove subject">×</button></div>'
        );
      })
      .join(""),
  );
}
function coms() {
  fillL(
    "coms",
    st.com
      .map(function (c, i) {
        if (c.auto)
          return (
            '<div class="row com auto"><span class="cn">' +
            esc(c.t) +
            '</span><button class="x" type="button" data-rc="' +
            i +
            '" aria-label="Remove">×</button><span class="ca">Time is set automatically. <button type="button" class="lnk" data-man="' +
            i +
            '">Set it yourself</button></span></div>'
          );
        return (
          '<div class="row com"><input aria-label="Commitment name" data-c="' +
          i +
          '" data-f="t" value="' +
          esc(c.t) +
          '" placeholder="Name"><button class="x" type="button" data-rc="' +
          i +
          '" aria-label="Remove commitment">×</button><div class="sub"><select aria-label="Days" data-c="' +
          i +
          '" data-f="d">' +
          [
            ["wk", "Weekdays"],
            ["all", "Every day"],
            ["we", "Weekend"],
            [0, "Monday"],
            [1, "Tuesday"],
            [2, "Wednesday"],
            [3, "Thursday"],
            [4, "Friday"],
            [5, "Saturday"],
            [6, "Sunday"],
          ]
            .map(function (o) {
              return (
                '<option value="' +
                o[0] +
                '"' +
                (String(c.d) === String(o[0]) ? " selected" : "") +
                ">" +
                o[1] +
                "</option>"
              );
            })
            .join("") +
          '</select><input aria-label="Starts" type="time" data-c="' +
          i +
          '" data-f="s" value="' +
          c.s +
          '"><input aria-label="Ends" type="time" data-c="' +
          i +
          '" data-f="e" value="' +
          c.e +
          '"></div></div>'
        );
      })
      .join(""),
  );
}
function fillL(k, h) {
  document.querySelectorAll("[data-list=" + k + "]").forEach(function (el) {
    el.innerHTML = h;
  });
}
function fill() {
  cust();
  ptab(st.ptab);
  $("every").checked = !!st.every;
  $("ttl").value = st.title || "";
  $("cap").value = st.cap;
  $("h24").value = st.h24;
  $("from").value = st.from;
  $("to").value = st.to;
  $("wkend").checked = st.wkend;
  $("pref").value = st.pref;
  $("len").value = st.len;
  $("brk").value = st.brk;
  $("seq").value = st.seq;
  $("tgv").value = st.tgt.v || "";
  $("tgu").value = st.tgt.u;
  $("tgc2").textContent = tgText();
  subs();
  coms();
}
var onIn = function (e) {
  var t = e.target;
  if (t.dataset.s !== undefined) {
    var x = st.subs[+t.dataset.s],
      k = t.dataset.f;
    x[k] = k === "n" || k === "u" ? t.value : +t.value;
  } else if (t.dataset.c !== undefined) {
    st.com[+t.dataset.c][t.dataset.f] = t.value;
  } else if (t.dataset.k) {
    setK(
      t.dataset.k,
      t.type === "checkbox"
        ? t.checked
        : t.type === "number"
          ? +t.value
          : t.tagName === "SELECT" && t.value !== "" && !isNaN(+t.value)
            ? +t.value
            : t.value,
    );
    var tc = $("tgc");
    if (tc) tc.textContent = tgText();
    var t2 = $("tgc2");
    if (t2) t2.textContent = tgText();
  } else if (t.id) {
    st[t.id] =
      t.type === "checkbox"
        ? t.checked
        : t.type === "time"
          ? t.value
          : t.tagName === "SELECT"
            ? isNaN(+t.value)
              ? t.value
              : +t.value
            : t.value;
  }
  save();
  if (t.id === "h24" || t.id === "wkend") draw();
};
$("f").addEventListener("input", onIn);
$("wiz").addEventListener("input", onIn);
var onCk = function (e) {
  var t = e.target;
  var mvI =
    t.dataset.up !== undefined ? +t.dataset.up : t.dataset.dn !== undefined ? +t.dataset.dn : -1;
  if (mvI >= 0) {
    var j = t.dataset.up !== undefined ? mvI - 1 : mvI + 1;
    if (j >= 0 && j < st.subs.length) {
      var tmp = st.subs[mvI];
      st.subs[mvI] = st.subs[j];
      st.subs[j] = tmp;
      st.seq = "order";
      var sq = $("seq");
      if (sq) sq.value = "order";
      subs();
      save();
      if (st.gen && st.sess.length) run();
    }
    return;
  }
  if (t.dataset.man !== undefined) {
    delete st.com[+t.dataset.man].auto;
    coms();
    save();
    return;
  }
  if (t.dataset.rs !== undefined) {
    st.subs.splice(+t.dataset.rs, 1);
    subs();
    save();
  }
  if (t.dataset.rc !== undefined) {
    st.com.splice(+t.dataset.rc, 1);
    coms();
    save();
  }
};
$("f").addEventListener("click", onCk);
$("addS").onclick = function () {
  st.subs.push({ n: "", h: 2, p: 2 });
  subs();
  save();
  var i = document.querySelectorAll("[data-f=n]");
  i[i.length - 1].focus();
};
$("addC").onclick = function () {
  st.com.push({ t: "", d: "wk", s: "09:00", e: "10:00" });
  coms();
  save();
};
$("gen").onclick = function () {
  run();
  $("tt").scrollIntoView({ block: "start" });
};
$("blank").onclick = function () {
  snap();
  st.sess = [];
  st.left = 0;
  st.gen = true;
  save();
  draw();
};
$("again").onclick = function () {
  st.seed = (st.seed + 1) % 7;
  run();
};
$("copy").onclick = function () {
  if (!P) run();
  var csv =
      "day,start,end,subject\n" +
      P.out
        .map(function (q) {
          return [DL[q.d], f(q.s), f(q.e), '"' + q.n.replace(/"/g, '""') + '"'].join(",");
        })
        .join("\n"),
    ta = $("csv");
  ta.value = csv;
  ta.hidden = true;
  var ok = function () {
      $("copy").textContent = "Copied";
      setTimeout(function () {
        $("copy").textContent = "Copy as CSV";
      }, 1600);
    },
    bad = function () {
      ta.hidden = false;
      ta.select();
      $("copy").textContent = "Select and copy below";
    };
  try {
    navigator.clipboard.writeText(csv).then(ok, bad);
  } catch (e) {
    bad();
  }
};
document.querySelectorAll("[data-v]").forEach(function (b) {
  b.onclick = function () {
    st.view = b.dataset.v;
    save();
    draw();
  };
});
if (window.matchMedia("(max-width:700px)").matches && !sv) st.view = "day";
