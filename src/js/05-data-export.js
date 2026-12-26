/**
 * CSV and calendar (.ics) export, copy to clipboard, download helper.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* exports */
var DLd = null;
function csvText() {
  return (
    "day,start,end,subject,done\n" +
    P.out
      .map(function (q) {
        return [
          DL[q.d],
          f(q.s),
          f(q.e),
          '"' + q.n.replace(/"/g, '""') + '"',
          q.done ? "yes" : "no",
        ].join(",");
      })
      .join("\n")
  );
}
function icsText() {
  var pad = function (n) {
      return ("0" + n).slice(-2);
    },
    stamp = function (dt, mn) {
      return (
        dt.getFullYear() +
        pad(dt.getMonth() + 1) +
        pad(dt.getDate()) +
        "T" +
        pad(Math.floor(mn / 60)) +
        pad(mn % 60) +
        "00"
      );
    },
    BY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"],
    now = new Date(),
    L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Timetable Studio//EN", "CALSCALE:GREGORIAN"];
  P.out.forEach(function (q) {
    var dt = new Date();
    dt.setDate(dt.getDate() + ((q.d - TD + 7) % 7));
    L.push(
      "BEGIN:VEVENT",
      "UID:" + q.id + "-" + q.d + "@timetable-studio",
      "DTSTAMP:" + stamp(now, now.getHours() * 60 + now.getMinutes()),
      "DTSTART:" + stamp(dt, q.s),
      "DTEND:" + stamp(dt, q.e),
      "RRULE:FREQ=WEEKLY;BYDAY=" + BY[q.d],
      "SUMMARY:Study: " + q.n.replace(/([,;\\])/g, "\\$1"),
      "END:VEVENT",
    );
  });
  L.push("END:VCALENDAR");
  return L.join("\r\n");
}
function dl(name, text, type) {
  if (!DLd) return;
  DLd.save({
    filename: name,
    data: text instanceof Blob ? text : new Blob([text], { type: type }),
  }).catch(function (err) {
    if (err && err.code !== "declined") {
      $("csv").value = text;
      $("csv").hidden = false;
    }
  });
}
$("ics").onclick = function () {
  dl("study-timetable.ics", icsText(), "text/calendar");
};
$("ttl").oninput = function () {
  st.title = this.value;
  save();
  draw();
};
$("csvd").onclick = function () {
  dl("study-timetable.csv", csvText(), "text/csv");
};
if (!window.claude) {
  DLd = {
    save: function (o) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(o.data);
      a.download = o.filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      return Promise.resolve();
    },
  };
  $("ics").hidden = false;
  $("csvd").hidden = false;
  $("svgd").hidden = false;
  $("pngd").hidden = false;
  $("pdfd").hidden = false;
  $("jpgd").hidden = false;
  $("bakd").hidden = false;
  $("eh").hidden = false;
}
if (window.claude && window.claude.use) {
  window.claude.use("downloads").then(
    function (d) {
      if (d) {
        DLd = d;
        $("ics").hidden = false;
        $("csvd").hidden = false;
        $("svgd").hidden = false;
        $("pngd").hidden = false;
        $("pdfd").hidden = false;
        $("jpgd").hidden = false;
        $("bakd").hidden = false;
        $("eh").hidden = false;
      }
    },
    function () {},
  );
}
