/* One world or two extremes: the opinion model of the post, in JavaScript.
 *
 * Same rules as opinions.py in
 * https://github.com/jameskwon07/testing-ideas-with-simulation/tree/main/one-world-or-two-extremes
 * The random numbers differ from the Python version, so single runs differ.
 * Counts over many runs are close, not identical (see try-it/check.js in that repository).
 * All numbers in the rules are examples, not measurements.
 */
(function (root) {
  "use strict";

  var PEOPLE = 200;
  var MOVE_CLOSER = 0.2; // in a meeting, each person moves 20% of the way to the other
  var LEAN = 0.1; // and may lean further out by 10% of the distance to the reference

  // Small seeded random number generator (mulberry32).
  function makeRandom(seed) {
    var a = seed >>> 0;
    var spare = null;
    function uniform() {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    function normal() {
      if (spare !== null) {
        var s = spare;
        spare = null;
        return s;
      }
      var u = 0;
      while (u === 0) u = uniform();
      var r = Math.sqrt(-2 * Math.log(u));
      var angle = 2 * Math.PI * uniform();
      spare = r * Math.sin(angle);
      return r * Math.cos(angle);
    }
    return { uniform: uniform, normal: normal };
  }

  function clip(v) {
    return v < 0 ? 0 : v > 100 ? 100 : v;
  }

  /* rule: "middle" (lean away from 50) or "other" (lean away from the other camp).
   * pairedInside: share of people paired inside their own camp in each step, 0 to 1. */
  function createWorld(rule, pairedInside, seed) {
    var rng = makeRandom(seed);
    var x = new Float64Array(PEOPLE);
    var camp = new Uint8Array(PEOPLE); // 0 = camp A, 1 = camp B
    var i;

    // Opinions start around 50 (sd 15). Camps are only weakly tied to opinions (0.2).
    var sum = 0;
    for (i = 0; i < PEOPLE; i++) {
      x[i] = clip(50 + 15 * rng.normal());
      sum += x[i];
    }
    var mean = sum / PEOPLE;
    var sq = 0;
    for (i = 0; i < PEOPLE; i++) sq += (x[i] - mean) * (x[i] - mean);
    var sd = Math.sqrt(sq / PEOPLE);
    for (i = 0; i < PEOPLE; i++) {
      var hidden = (0.2 * (x[i] - mean)) / sd + Math.sqrt(1 - 0.04) * rng.normal();
      camp[i] = hidden > 0 ? 1 : 0;
    }

    var order = new Int32Array(PEOPLE);
    var sorted = new Int32Array(PEOPLE);
    var m = 2 * Math.round((pairedInside * PEOPLE) / 2); // people lined up by camp
    var steps = 0;
    var meetings = 0;
    var meetingsInside = 0;

    function campMeans() {
      var sa = 0,
        sb = 0,
        nb = 0;
      for (var j = 0; j < PEOPLE; j++) {
        if (camp[j]) {
          sb += x[j];
          nb++;
        } else {
          sa += x[j];
        }
      }
      return { a: sa / Math.max(PEOPLE - nb, 1), b: sb / Math.max(nb, 1) };
    }

    function meet(p, q, means) {
      var xa = x[p],
        xb = x[q];
      var closer = MOVE_CLOSER * (xb - xa);
      var out = 0;
      if (rule === "middle") {
        // Two people on the same side of 50 both lean further away from 50.
        if ((xa - 50) * (xb - 50) > 0) out = LEAN * (0.5 * (xa + xb) - 50);
      } else if (camp[p] === camp[q]) {
        // Two people of the same camp both lean further away from the other camp's
        // average, if both already stand on their own camp's side of it.
        var other = camp[p] ? means.a : means.b;
        var own = camp[p] ? means.b : means.a;
        var direction = own - other;
        if ((xa - other) * direction > 0 && (xb - other) * direction > 0) {
          out = LEAN * (0.5 * (xa + xb) - other);
        }
      }
      x[p] = clip(xa + closer + out);
      x[q] = clip(xb - closer + out);
      meetings++;
      if (camp[p] === camp[q]) meetingsInside++;
    }

    function step() {
      var j, k, t;
      var means = campMeans();
      // Everyone is shuffled.
      for (j = 0; j < PEOPLE; j++) order[j] = j;
      for (j = PEOPLE - 1; j > 0; j--) {
        k = Math.floor(rng.uniform() * (j + 1));
        t = order[j];
        order[j] = order[k];
        order[k] = t;
      }
      // The first m are lined up by camp and paired with the person next to them.
      var n = 0;
      for (j = 0; j < m; j++) if (!camp[order[j]]) sorted[n++] = order[j];
      for (j = 0; j < m; j++) if (camp[order[j]]) sorted[n++] = order[j];
      // Meetings in a step all use the opinions from the start of the step: each
      // person is in exactly one pair, so updating in place is the same thing.
      for (j = 0; j < m; j += 2) meet(sorted[j], sorted[j + 1], means);
      // The others are paired as they come.
      var half = (PEOPLE - m) / 2;
      for (j = 0; j < half; j++) meet(order[m + j], order[m + half + j], means);
      steps++;
    }

    function ending() {
      var means = campMeans();
      var allHigh = true,
        allLow = true,
        allMiddle = true;
      for (var j = 0; j < PEOPLE; j++) {
        if (x[j] < 90) allHigh = false;
        if (x[j] > 10) allLow = false;
        if (x[j] < 40 || x[j] > 60) allMiddle = false;
      }
      if (allHigh || allLow) return "one extreme";
      if (Math.min(means.a, means.b) <= 10 && Math.max(means.a, means.b) >= 90) return "two extremes";
      if (allMiddle) return "middle";
      return "other";
    }

    return {
      x: x,
      camp: camp,
      step: step,
      ending: ending,
      campMeans: campMeans,
      steps: function () {
        return steps;
      },
      shareInside: function () {
        return meetings ? meetingsInside / meetings : NaN;
      },
    };
  }

  var api = { PEOPLE: PEOPLE, createWorld: createWorld, makeRandom: makeRandom };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.OneWorldModel = api;
})(typeof self !== "undefined" ? self : this);
