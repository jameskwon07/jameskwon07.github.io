/* The page that runs the opinion model in the browser. The model is in
 * one-world-or-two-extremes-model.js. */
(function () {
  "use strict";
  var M = window.OneWorldModel;
  var root = document.getElementById("try-model");
  if (!M || !root) return;

  var STEPS = 10000;
  var BLUE = "#2a73cf",
    ORANGE = "#c8611f",
    INK = "#1f2430",
    MUTED = "#5b6270",
    GRID = "#e4e6ea";
  var FONT = "13px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

  var $ = function (id) {
    return document.getElementById(id);
  };
  var slider = $("try-share"),
    shareOut = $("try-share-out"),
    runOne = $("try-run-one"),
    runMany = $("try-run-many"),
    progress = $("try-progress"), // changes at every step; not read out
    status = $("try-status"), // changes when a run ends; read out by screen readers
    dots = $("try-dots"),
    lines = $("try-lines"),
    tip = $("try-tip"),
    tally = $("try-tally"),
    tallyProgress = $("try-tally-progress"),
    tallyNote = $("try-tally-note"),
    radios = root.querySelectorAll('input[name="try-rule"]');

  var world = null,
    history = null, // camp averages after each step
    setting = null, // the setting the current world was started with
    frame = null,
    batchRunning = false,
    jitter = [];
  for (var i = 0; i < M.PEOPLE; i++) jitter.push(((i * 0.61803398875) % 1) - 0.5);

  function rule() {
    return root.querySelector('input[name="try-rule"]:checked').value;
  }
  function share() {
    return Number(slider.value) / 100;
  }
  function currentSetting() {
    var r = rule();
    return {
      rule: r,
      share: share(),
      text: slider.value + "% paired inside their own camp, leaning " + (r === "other" ? "away from the other camp" : "away from 50"),
    };
  }
  function newSeed() {
    return Math.floor(Math.random() * 4294967296);
  }
  function fmt(v) {
    return v.toFixed(1);
  }
  function showShare() {
    var s = share();
    // The people lined up by camp meet inside their camp, except for at most one pair.
    // The others meet inside their camp about half of the time.
    var about = s === 0 ? 50 : 49.5 + 50 * s;
    shareOut.textContent =
      slider.value + "% of people are paired inside their own camp. About " + about.toFixed(1) + "% of meetings are then inside a camp.";
    slider.setAttribute("aria-valuetext", slider.value + "% paired inside their own camp");
  }

  function setup(canvas, height) {
    var w = canvas.parentNode.clientWidth;
    var ratio = window.devicePixelRatio || 1;
    canvas.style.width = w + "px";
    canvas.style.height = height + "px";
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(height * ratio);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, height);
    ctx.font = FONT;
    return { ctx: ctx, w: w, h: height };
  }

  // Chart 1: where everyone stands now. One lane per camp, opinion 0 to 100 left to right.
  function drawDots() {
    var c = setup(dots, 190),
      ctx = c.ctx;
    var left = 64,
      right = 14,
      top = 10,
      bottom = 30;
    var pw = c.w - left - right;
    var lane = (c.h - top - bottom) / 2;
    var X = function (v) {
      return left + (pw * v) / 100;
    };
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.fillStyle = MUTED;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    [0, 25, 50, 75, 100].forEach(function (v) {
      ctx.beginPath();
      ctx.moveTo(X(v) + 0.5, top);
      ctx.lineTo(X(v) + 0.5, c.h - bottom);
      ctx.stroke();
      ctx.fillText(String(v), X(v), c.h - bottom + 6);
    });
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("Camp A", 0, top + lane / 2);
    ctx.fillText("Camp B", 0, top + lane * 1.5);
    if (!world) return;
    ctx.globalAlpha = 0.55;
    for (var j = 0; j < M.PEOPLE; j++) {
      var b = world.camp[j];
      ctx.fillStyle = b ? ORANGE : BLUE;
      ctx.beginPath();
      ctx.arc(X(world.x[j]), top + lane * (b ? 1.5 : 0.5) + jitter[j] * (lane - 14), 3.5, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // Chart 2: the average opinion of each camp over the steps (steps on a log scale).
  var plot = null;
  function drawLines(hoverStep) {
    var c = setup(lines, 220),
      ctx = c.ctx;
    var left = 34,
      right = Math.ceil(ctx.measureText("Camps A and B").width) + 14, // room for the names
      top = 12,
      bottom = 30;
    var pw = c.w - left - right,
      ph = c.h - top - bottom;
    var X = function (t) {
      return left + (pw * Math.log(Math.max(t, 1))) / Math.log(STEPS);
    };
    var Y = function (v) {
      return top + ph * (1 - v / 100);
    };
    plot = { left: left, pw: pw };
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.fillStyle = MUTED;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    [0, 50, 100].forEach(function (v) {
      ctx.beginPath();
      ctx.moveTo(left, Y(v) + 0.5);
      ctx.lineTo(left + pw, Y(v) + 0.5);
      ctx.stroke();
      ctx.fillText(String(v), left - 6, Y(v));
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    // On a very narrow chart the labels of 1,000 and 10,000 would touch.
    (pw < 180 ? [1, 10, 100, 10000] : [1, 10, 100, 1000, 10000]).forEach(function (t) {
      ctx.fillText(t === 1 ? "step 1" : t.toLocaleString("en-US"), X(t), c.h - bottom + 6);
    });
    if (!history || history.a.length < 2) return;
    var n = history.a.length;
    [
      ["a", BLUE],
      ["b", ORANGE],
    ].forEach(function (s) {
      ctx.strokeStyle = s[1];
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (var t = 1; t < n; t++) {
        if (t === 1) ctx.moveTo(X(t), Y(history[s[0]][t]));
        else ctx.lineTo(X(t), Y(history[s[0]][t]));
      }
      ctx.stroke();
    });
    // Names at the line ends. One name when the two lines end together; otherwise the
    // names are kept apart and inside the chart.
    var endA = history.a[n - 1],
      endB = history.b[n - 1];
    var lx = X(n - 1) + 6;
    var lo = top + 7,
      hi = top + ph - 7;
    var keep = function (y) {
      return Math.min(hi, Math.max(lo, y));
    };
    ctx.fillStyle = INK;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    if (Math.abs(endA - endB) < 0.5) {
      ctx.fillText("Camps A and B", lx, keep(Y(endA)));
    } else {
      var aOnTop = endA > endB;
      var yTop = Y(aOnTop ? endA : endB),
        yBottom = Y(aOnTop ? endB : endA);
      if (yBottom - yTop < 16) {
        var mid = (yTop + yBottom) / 2;
        yTop = mid - 8;
        yBottom = mid + 8;
      }
      if (yTop < lo) {
        yBottom += lo - yTop;
        yTop = lo;
      }
      if (yBottom > hi) {
        yTop -= yBottom - hi;
        yBottom = hi;
      }
      ctx.fillText(aOnTop ? "Camp A" : "Camp B", lx, yTop);
      ctx.fillText(aOnTop ? "Camp B" : "Camp A", lx, yBottom);
    }
    if (hoverStep) {
      ctx.strokeStyle = MUTED;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(hoverStep) + 0.5, top);
      ctx.lineTo(X(hoverStep) + 0.5, top + ph);
      ctx.stroke();
      [
        ["a", BLUE],
        ["b", ORANGE],
      ].forEach(function (s) {
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(X(hoverStep), Y(history[s[0]][hoverStep]), 5.5, 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = s[1];
        ctx.beginPath();
        ctx.arc(X(hoverStep), Y(history[s[0]][hoverStep]), 4, 0, 6.2832);
        ctx.fill();
      });
    }
  }

  function hover(e) {
    if (!history || history.a.length < 2 || !plot) return;
    var box = lines.getBoundingClientRect();
    var px = (e.touches ? e.touches[0].clientX : e.clientX) - box.left;
    var f = Math.min(1, Math.max(0, (px - plot.left) / plot.pw));
    var t = Math.min(history.a.length - 1, Math.max(1, Math.round(Math.exp(f * Math.log(STEPS)))));
    drawLines(t);
    tip.hidden = false;
    tip.textContent = "Step " + t.toLocaleString("en-US") + ": camp A " + fmt(history.a[t]) + ", camp B " + fmt(history.b[t]);
    var half = tip.offsetWidth / 2;
    tip.style.left = Math.min(box.width - half, Math.max(half, px)) + "px";
  }
  function unhover() {
    tip.hidden = true;
    drawLines();
  }

  function endingText(w) {
    var e = w.ending();
    return e === "other" ? "other (none of the three named endings)" : e;
  }

  function record() {
    var m = world.campMeans();
    history.a.push(m.a);
    history.b.push(m.b);
  }

  function finishOne() {
    var m = world.campMeans();
    progress.textContent = "";
    status.textContent =
      "Ending after 10,000 steps at " +
      setting.text +
      ": " +
      endingText(world) +
      ". Camp A average " +
      fmt(m.a) +
      ", camp B average " +
      fmt(m.b) +
      ". " +
      (100 * world.shareInside()).toFixed(1) +
      "% of meetings were inside a camp.";
  }

  function stopAnimation() {
    if (frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    }
  }

  // Runs one world from the start, at the setting the controls show now.
  function startOne() {
    if (batchRunning) return;
    stopAnimation();
    tally.hidden = true;
    setting = currentSetting();
    world = M.createWorld(setting.rule, setting.share, newSeed());
    history = { a: [], b: [] };
    record();
    status.textContent = "";
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function tick() {
      // One step per frame at first, then faster and faster.
      var batch = still ? STEPS : Math.max(1, Math.floor(world.steps() / 30));
      for (var k = 0; k < batch && world.steps() < STEPS; k++) {
        world.step();
        record();
      }
      drawDots();
      drawLines();
      if (world.steps() >= STEPS) {
        frame = null;
        finishOne();
      } else {
        var m = world.campMeans();
        progress.textContent = "Step " + world.steps().toLocaleString("en-US") + ". Camp A average " + fmt(m.a) + ", camp B average " + fmt(m.b) + ".";
        frame = window.requestAnimationFrame(tick);
      }
    }
    frame = window.requestAnimationFrame(tick);
  }

  function lockForBatch(on) {
    batchRunning = on;
    runOne.disabled = on;
    runMany.disabled = on;
    slider.disabled = on;
    for (var k = 0; k < radios.length; k++) radios[k].disabled = on;
  }

  // Runs 30 worlds to the end, at the setting the controls show now, and counts the endings.
  function startMany() {
    if (batchRunning) return;
    var now = currentSetting();
    if (frame !== null && setting && setting.text === now.text) {
      // A world at this setting is still moving: let it finish at once, so that the
      // charts above show a complete run.
      stopAnimation();
      while (world.steps() < STEPS) {
        world.step();
        record();
      }
      drawDots();
      drawLines();
      finishOne();
    }
    var hadFocus = document.activeElement === runMany;
    lockForBatch(true);
    var total = 30,
      done = 0;
    var count = { "one extreme": 0, "two extremes": 0, middle: 0, other: 0 };
    tally.hidden = false;
    function show() {
      $("try-n-one").textContent = count["one extreme"];
      $("try-n-two").textContent = count["two extremes"];
      $("try-n-middle").textContent = count.middle;
      $("try-n-other").textContent = count.other;
      tallyProgress.textContent = done >= total ? "" : "Running world " + (done + 1) + " of " + total + "…";
    }
    tallyNote.textContent = "";
    show();
    function next() {
      var w = M.createWorld(now.rule, now.share, newSeed());
      for (var t = 0; t < STEPS; t++) w.step();
      count[w.ending()]++;
      done++;
      show();
      if (done < total) {
        window.setTimeout(next, 0);
      } else {
        lockForBatch(false);
        if (hadFocus) runMany.focus();
        // The line about the one world above stays; this one is about the 30 worlds.
        tallyNote.textContent =
          "30 worlds, each after 10,000 steps, at " +
          now.text +
          ": " +
          count.middle +
          " middle, " +
          count["one extreme"] +
          " one extreme, " +
          count["two extremes"] +
          " two extremes, " +
          count.other +
          " other.";
      }
    }
    window.setTimeout(next, 30);
  }

  slider.addEventListener("input", showShare);
  // Changing a control starts a new world at the new setting.
  slider.addEventListener("change", startOne);
  for (var k = 0; k < radios.length; k++) radios[k].addEventListener("change", startOne);
  runOne.addEventListener("click", startOne);
  runMany.addEventListener("click", startMany);
  lines.addEventListener("mousemove", hover);
  lines.addEventListener("mouseleave", unhover);
  lines.addEventListener("touchstart", hover, { passive: true });
  lines.addEventListener("touchmove", hover, { passive: true });
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      drawDots();
      drawLines();
    }, 100);
  });

  // The controls and charts stay hidden until the script runs.
  var noScript = $("try-no-script");
  if (noScript) noScript.hidden = true;
  $("try-ui").hidden = false;
  showShare();
  drawDots();
  drawLines();
  startOne();
})();
