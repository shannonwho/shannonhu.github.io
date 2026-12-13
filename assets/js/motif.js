/* The homepage motif.
   At rest the vignettes sit a little off the staff.
   A pointer in the score draws one thread through them and they ease
   onto the lines. Leaving, or lifting a finger, lets them drift back.
   Reduced motion keeps the settled score and draws no thread. */
(function () {
  var hero = document.querySelector(".hero");
  var score = document.querySelector(".score");
  if (!hero || !score) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var narrow = window.matchMedia("(max-width: 760px)");
  var thread = score.querySelector(".thread");
  var threadPath = thread ? thread.querySelector("path") : null;

  var notes = Array.prototype.map.call(score.querySelectorAll(".note"), function (el) {
    return {
      el: el,
      dx: parseFloat(el.dataset.dx) || 0,
      dy: parseFloat(el.dataset.dy) || 0,
      rot: parseFloat(el.dataset.r) || 0,
      x: parseFloat(el.dataset.dx) || 0,
      y: parseFloat(el.dataset.dy) || 0,
      angle: parseFloat(el.dataset.r) || 0
    };
  });

  var engaged = false;
  var running = false;
  var opacity = 0;
  var last = 0;

  function hidden(el) {
    return window.getComputedStyle(el).display === "none";
  }

  function visible() {
    return notes.filter(function (n) { return !hidden(n.el); });
  }

  function num(el, narrowName, wideName) {
    if (narrow.matches && el.dataset[narrowName] != null && el.dataset[narrowName] !== "") {
      return parseFloat(el.dataset[narrowName]);
    }
    return parseFloat(el.dataset[wideName]);
  }

  function place() {
    var box = score.getBoundingClientRect();
    notes.forEach(function (n) {
      if (hidden(n.el)) return;
      var stave = score.querySelectorAll(".stave")[num(n.el, "staveSm", "stave")];
      if (!stave) return;
      var line = stave.querySelectorAll("i")[num(n.el, "lineSm", "line")];
      if (!line) return;
      var lr = line.getBoundingClientRect();
      var xPct = num(n.el, "xSm", "x");
      n.el.style.left = (box.width * xPct) / 100 + "px";
      n.el.style.top = (lr.top + lr.height / 2 - box.top) + "px";
    });
    if (reduce.matches) {
      notes.forEach(function (n) {
        n.el.style.transform = "translate(-50%, -50%)";
      });
      if (threadPath) threadPath.style.opacity = "0";
      return;
    }
    draw();
  }

  function anchors() {
    var box = score.getBoundingClientRect();
    return visible()
      .slice()
      .sort(function (a, b) { return (+a.el.dataset.order) - (+b.el.dataset.order); })
      .map(function (n) {
        var r = n.el.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - box.left,
          y: r.top + r.height / 2 - box.top
        };
      });
  }

  function smooth(pts) {
    if (pts.length < 2) return "";
    var d = "M " + pts[0].x.toFixed(1) + " " + pts[0].y.toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1.x + (p2.x - p0.x) / 6;
      var c1y = p1.y + (p2.y - p0.y) / 6;
      var c2x = p2.x - (p3.x - p1.x) / 6;
      var c2y = p2.y - (p3.y - p1.y) / 6;
      d += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) + ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) + ", " + p2.x.toFixed(1) + " " + p2.y.toFixed(1);
    }
    return d;
  }

  function draw() {
    if (!thread || !threadPath || reduce.matches) return;
    var box = score.getBoundingClientRect();
    thread.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
    threadPath.setAttribute("d", smooth(anchors()));
    threadPath.style.opacity = String(Math.max(0, Math.min(1, opacity)));
  }

  function frame(now) {
    var dt = Math.min(34, last ? now - last : 16);
    last = now;
    var k = 1 - Math.exp(-dt / 260);
    var still = false;
    var target = engaged ? 1 : 0;
    opacity += (target - opacity) * k;
    if (Math.abs(target - opacity) > 0.012) still = true;

    visible().forEach(function (n) {
      var tx = engaged ? 0 : n.dx;
      var ty = engaged ? 0 : n.dy;
      var tr = engaged ? 0 : n.rot;
      n.x += (tx - n.x) * k;
      n.y += (ty - n.y) * k;
      n.angle += (tr - n.angle) * k;
      if (Math.abs(tx - n.x) > 0.3 || Math.abs(ty - n.y) > 0.3 || Math.abs(tr - n.angle) > 0.15) {
        still = true;
      }
      n.el.style.transform = "translate(-50%, -50%) translate(" + n.x.toFixed(2) + "px, " + n.y.toFixed(2) + "px) rotate(" + n.angle.toFixed(2) + "deg)";
    });

    draw();
    if (still) requestAnimationFrame(frame);
    else running = false;
  }

  function wake() {
    if (reduce.matches || running) return;
    running = true;
    last = 0;
    requestAnimationFrame(frame);
  }

  function engage() {
    if (reduce.matches || engaged) return;
    engaged = true;
    wake();
  }

  function release() {
    if (!engaged) return;
    engaged = false;
    wake();
  }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    engage();
  });
  hero.addEventListener("pointerleave", function (e) {
    if (e.pointerType === "touch") return;
    release();
  });
  hero.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "mouse") return;
    engage();
  });
  function endTouch(e) {
    if (e.pointerType === "mouse") return;
    release();
  }
  hero.addEventListener("pointerup", endTouch);
  hero.addEventListener("pointercancel", endTouch);

  if (window.ResizeObserver) {
    var ro = new ResizeObserver(function () { place(); });
    ro.observe(score);
  } else {
    window.addEventListener("resize", place);
  }
  narrow.addEventListener("change", place);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(place);
  }
  reduce.addEventListener("change", function () {
    engaged = false;
    opacity = 0;
    notes.forEach(function (n) {
      n.x = n.dx;
      n.y = n.dy;
      n.angle = n.rot;
    });
    place();
    if (!reduce.matches) wake();
  });

  place();
})();
