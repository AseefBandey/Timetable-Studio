/**
 * The scheduler: places study sessions around commitments. Pure logic, unit-tested.
 * Part of Timetable Studio. Classic script: shares the page's global scope,
 * loaded in numeric order (see docs/ARCHITECTURE.md).
 */
/* scheduler */
var UID = Date.now() % 1000000;
function uid() {
  return ++UID;
}
function plan(s, seed, pins) {
  pins = pins || [];
  var D = s.wkend ? 7 : 5,
    S = m(s.from),
    E = m(s.to),
    L = +s.len,
    B = +s.brk,
    busy = [],
    i;
  for (i = 0; i < 7; i++) busy.push([]);
  s.com.forEach(function (c) {
    daysOf(c.d).forEach(function (d) {
      if (d < D && m(c.e) > m(c.s)) busy[d].push([m(c.s), m(c.e)]);
    });
  });
  var jobs = [],
    out = [],
    left = [],
    load = [0, 0, 0, 0, 0, 0, 0];
  pins.forEach(function (q) {
    if (q.d < D) {
      out.push(Object.assign({}, q));
      busy[q.d].push([q.s, q.e]);
      load[q.d] += q.e - q.s;
    }
  });
  s.subs.forEach(function (x, idx) {
    var tot =
      Math.round(x.h * 60 * (x.u === "d" ? D : 1)) -
      pins
        .filter(function (q) {
          return q.n === x.n;
        })
        .reduce(function (a, q) {
          return a + q.e - q.s;
        }, 0);
    if (!x.n.trim() || !(tot > 0)) return;
    var dly = x.u === "d",
      n = dly ? D : Math.max(1, Math.min(D, Math.round(tot / L))),
      len = Math.max(15, Math.round(tot / n / 5) * 5);
    for (var k = 0; k < n; k++)
      jobs.push({ i: idx, x: x, len: len, t: (Math.floor((k * D) / n) + idx + seed) % D, k: k });
  });
  jobs.sort(function (a, b) {
    return s.seq === "order" ? a.i - b.i || a.k - b.k : b.x.p - a.x.p || a.k - b.k || a.i - b.i;
  });
  var start = { any: S, morning: S, afternoon: 720, evening: 1020 }[s.pref] || S;
  jobs.forEach(function (j) {
    var order = [],
      o;
    for (o = 0; o < D; o++) {
      [o, -o].forEach(function (z) {
        var d = (((j.t + z) % D) + D) % D;
        if (order.indexOf(d) < 0) order.push(d);
      });
    }
    var done = false;
    [0, 1].forEach(function (pass) {
      if (done) return;
      order.forEach(function (d) {
        if (done) return;
        if (
          pass === 0 &&
          out.some(function (q) {
            return q.d === d && q.i === j.i;
          })
        )
          return;
        if (load[d] + j.len > s.cap * 60) return;
        var lo = Math.max(S, start),
          c = [],
          t;
        for (t = lo; t + j.len <= E; t += 15) c.push(t);
        for (t = S; t < lo && t + j.len <= E; t += 15) c.push(t);
        var at = c.find(function (t) {
          return busy[d].every(function (r) {
            return t >= r[1] + B || t + j.len <= r[0] - B;
          });
        });
        if (at !== undefined) {
          out.push({
            id: uid(),
            d: d,
            s: at,
            e: at + j.len,
            i: j.i,
            n: j.x.n,
            pin: false,
            done: false,
          });
          busy[d].push([at, at + j.len]);
          load[d] += j.len;
          done = true;
        }
      });
    });
    if (!done) left.push(j.len);
  });
  function fitAt(d, len) {
    var c = [],
      t;
    for (t = S; t + len <= E; t += 15) c.push(t);
    return c.find(function (t) {
      return busy[d].every(function (r) {
        return t >= r[1] + B || t + len <= r[0] - B;
      });
    });
  }
  var cnt = function (d) {
    return out.filter(function (z) {
      return z.d === d;
    }).length;
  };
  if (s.every)
    for (var d0 = 0; d0 < D; d0++) {
      if (cnt(d0)) continue;
      var cand = out
        .filter(function (q) {
          return !q.pin && cnt(q.d) > 1;
        })
        .sort(function (a, b) {
          return cnt(b.d) - cnt(a.d) || b.s - a.s;
        });
      for (var ci = 0; ci < cand.length; ci++) {
        var q = cand[ci],
          len = q.e - q.s,
          at = fitAt(d0, len);
        if (at !== undefined && load[d0] + len <= s.cap * 60) {
          busy[q.d] = busy[q.d].filter(function (r) {
            return r[0] !== q.s;
          });
          load[q.d] -= len;
          q.d = d0;
          q.s = at;
          q.e = at + len;
          busy[d0].push([at, at + len]);
          load[d0] += len;
          break;
        }
      }
    }
  return {
    out: out.sort(function (a, b) {
      return a.d - b.d || a.s - b.s;
    }),
    left: left.reduce(function (a, b) {
      return a + b;
    }, 0),
    D: D,
  };
}
