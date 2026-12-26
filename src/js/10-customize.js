/**
 * The Customize panel: theme, layout, text, template, export tabs.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* customize panel */
var CT = [
  ["theme", "Theme"],
  ["layout", "Layout"],
  ["text", "Text"],
  ["tpl", "Template"],
  ["exp", "Export"],
];
function cust() {
  var sel = function (k, lab, o) {
      return (
        '<label class="rw"><span>' +
        lab +
        '</span><select data-k="' +
        k +
        '">' +
        o
          .map(function (x) {
            return (
              '<option value="' +
              x[0] +
              '"' +
              (String(getK(k)) === String(x[0]) ? " selected" : "") +
              ">" +
              x[1] +
              "</option>"
            );
          })
          .join("") +
        "</select></label>"
      );
    },
    tg = function (k, lab) {
      return (
        '<label class="rw"><span>' +
        lab +
        '</span><input type="checkbox" data-k="' +
        k +
        '"' +
        (getK(k) ? " checked" : "") +
        "></label>"
      );
    },
    sl = function (k, lab, a, b) {
      return (
        '<label class="rw"><span>' +
        lab +
        '</span><input type="range" data-k="' +
        k +
        '" min="' +
        a +
        '" max="' +
        b +
        '" value="' +
        getK(k) +
        '"></label>'
      );
    },
    gp = function (x) {
      return '<div class="grp">' + x + "</div>";
    },
    cp = function (t) {
      return '<p class="cap">' + t + "</p>";
    },
    ta = function (k, lab, n) {
      return (
        cp(lab) +
        '<textarea data-k="' +
        k +
        '" rows="' +
        n +
        '" spellcheck="false" class="code">' +
        esc(getK(k)) +
        "</textarea>"
      );
    },
    ex = st.ex,
    B = {};
  B.theme =
    cp("Look") +
    '<div class="bar">' +
    chips("tt", TH) +
    "</div>" +
    gp(sl("rad", "Corner radius", 0, 20) + sl("hr", "Row height", 34, 76));
  B.layout =
    cp("Orientation") +
    '<div class="bar">' +
    chips("orient", [
      ["cols", "Days across"],
      ["rows", "Days down"],
    ]) +
    "</div>" +
    cp("Session style") +
    '<div class="bar">' +
    chips("fill", [
      ["tint", "Tint"],
      ["solid", "Solid"],
      ["outline", "Outline"],
      ["bar", "Bar"],
    ]) +
    "</div>" +
    cp("Session text") +
    '<div class="bar">' +
    chips("vtext", [
      [0, "Horizontal"],
      [1, "Vertical"],
    ]) +
    "</div>" +
    cp("Grid") +
    gp(
      tg("lines", "Grid lines") +
        tg("fit", "Fit hours to my sessions") +
        tg("today", "Highlight today") +
        tg("now", "Show current-time line"),
    );
  B.text =
    gp(
      sel("tfont", "Font", [
        ["", "Theme default"],
        ["Karla", "Karla"],
        ["Fraunces", "Fraunces"],
        ["Space Mono", "Space Mono"],
        ["System", "System"],
      ]) +
        sel("tw", "Name weight", [
          [400, "Regular"],
          [600, "Semibold"],
          [700, "Bold"],
          [800, "Extra bold"],
        ]) +
        sl("tsize", "Text size", 10, 20),
    ) +
    cp("Content") +
    gp(
      tg("times", "Show times") + tg("upper", "Uppercase day names") + tg("long", "Full day names"),
    );
  B.tpl =
    (st.tt === "custom"
      ? ""
      : '<p class="hint" style="margin:12px 4px">Your template shows when the theme is My CSS. <button class="lnk" type="button" data-act="usetpl">Use it now</button></p>') +
    ta("hhtml", "Header HTML (above the timetable)", 4) +
    '<p class="hint" style="margin:6px 4px">Placeholders: {{title}} {{hours}} {{sessions}} {{days}} {{perday}} {{target}} {{today}}. Scripts and event handlers are removed. Everything runs in your browser; no server is involved.</p>' +
    ta("fhtml", "Footer HTML (below the timetable)", 2) +
    ta("css", "CSS", 10) +
    '<p class="hint" style="margin:6px 4px">Variables: --tbg --tink --tmut --tline --r --tf --fs --c. Classes: .ttl .th .tf .g .gr .gh .gt .gc .grc .b .k0 to .k5 .cm .lst.</p><button class="btn sm" type="button" data-act="rtpl">Reset template</button>';
  var pdf = ex.fmt === "pdf";
  B.exp =
    gp(
      sel("ex.fmt", "Format", [
        ["png", "PNG"],
        ["jpg", "JPEG"],
        ["pdf", "PDF (vector)"],
        ["svg", "SVG (vector)"],
      ]) +
        (ex.fmt === "svg" || ex.fmt === "pdf"
          ? ""
          : sel("ex.scale", "Quality", [
              [1, "Standard (1x)"],
              [2, "High (2x)"],
              [4, "Very high (4x)"],
              [6, "Print (6x)"],
            ])) +
        (pdf
          ? sel("ex.page", "Page", [
              ["a4", "A4"],
              ["letter", "US Letter"],
              ["a3", "A3"],
              ["fit", "Fit to image"],
            ]) +
            sel("ex.pori", "Orientation", [
              ["auto", "Automatic"],
              ["land", "Landscape"],
              ["port", "Portrait"],
            ])
          : "") +
        sel(
          "ex.bg",
          "Background",
          [
            ["theme", "Theme colour"],
            ["white", "White"],
          ].concat(ex.fmt === "png" || ex.fmt === "svg" ? [["clear", "Transparent"]] : []),
        ) +
        sel("ex.th", "Export theme", [["", "Same as screen"]].concat(TH)) +
        sl("ex.pad", "Margin", 0, 80),
    ) +
    gp(
      tg("ex.title", "Include title") +
        tg("ex.legend", "Include legend") +
        tg("ex.foot", "Include date") +
        '<label class="rw"><span>File name</span><input type="text" data-k="ex.name" value="' +
        esc(ex.name) +
        '"></label>',
    ) +
    '<div id="expvw" class="expv"></div><p class="hint" id="exinfo" style="margin:8px 4px 0"></p><button class="btn pri" type="button" data-act="exgo" style="width:100%;margin-top:12px">Download ' +
    ({ jpg: "JPEG" }[ex.fmt] || ex.fmt.toUpperCase()) +
    "</button>";
  $("ctabs").innerHTML = CT.map(function (t) {
    return (
      '<button type="button" role="tab" data-ct="' +
      t[0] +
      '" aria-selected="' +
      (st.ctab === t[0]) +
      '">' +
      t[1] +
      "</button>"
    );
  }).join("");
  $("cbody").innerHTML = B[st.ctab];
  if (st.ctab === "exp" && P && $("cust").open) expPrev();
}
$("cust").addEventListener("toggle", function () {
  if (this.open) cust();
});
$("ctabs").onclick = function (e) {
  var b = e.target.closest("button[data-ct]");
  if (b) {
    st.ctab = b.dataset.ct;
    save();
    cust();
  }
};
$("cbody").addEventListener("click", function (e) {
  var b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.k) {
    var v = b.dataset.v;
    setK(b.dataset.k, v === "true" ? true : v === "false" ? false : isNaN(+v) ? v : +v);
    save();
    cust();
    draw();
    return;
  }
  var a = b.dataset.act;
  if (a === "usetpl") {
    st.tt = "custom";
    save();
    cust();
    draw();
  }
  if (a === "rtpl") {
    st.css = SCSS;
    st.hhtml = DEF.hhtml;
    st.fhtml = "";
    save();
    cust();
    draw();
  }
  if (a === "exgo" && P) exGo(st.ex.fmt);
});
$("cbody").addEventListener("input", function (e) {
  var t = e.target,
    k = t.dataset.k;
  if (!k) return;
  var v = t.value;
  setK(
    k,
    t.type === "checkbox"
      ? t.checked
      : v === ""
        ? ""
        : t.tagName === "TEXTAREA" || t.type === "text" || isNaN(+v)
          ? v
          : +v,
  );
  save();
  if (k === "ex.fmt") cust();
  draw();
});
$("exs").onclick = function () {
  st.ctab = "exp";
  save();
  $("cust").open = true;
  cust();
  $("cust").scrollIntoView({ block: "start" });
};
document.addEventListener("click", function (e) {
  document.querySelectorAll("details.menu[open]").forEach(function (d) {
    if (!d.contains(e.target) || e.target.closest(".mi")) d.open = false;
  });
});
