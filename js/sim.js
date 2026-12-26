/* Illustrative transmission simulation overlay (drawn on the map canvas by VirusMap).
   Exposes window.VirusSim.create(map, hooks). */
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function bez(p0, c, p1, t) {
    var it = 1 - t;
    return [
      it * it * p0.x + 2 * it * t * c.x + t * t * p1.x,
      it * it * p0.y + 2 * it * t * c.y + t * t * p1.y
    ];
  }
  function smooth(a, b, x) {
    var t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function create(map, hooks) {
    hooks = hooks || {};
    var hubs = window.VIRUS_DATA.hubs;
    var seed = 7;
    var rng = mulberry32(20261226 + seed);
    var hotspots = [];
    var particles = [];
    var arrivals = [];
    var reached = new Set();
    var reduceMotion = false;
    try { reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { /* noop */ }
    var playing = !reduceMotion;
    var speed = 1;
    var simTime = 0;
    var lastEmit = { active: -1, reached: -1 };

    function pickDest(oLat, oLon, avoidKey) {
      for (var tries = 0; tries < 48; tries++) {
        var h = hubs[(rng() * hubs.length) | 0];
        var dlon = ((h[1] - oLon + 540) % 360) - 180;
        var lonAdj = oLon + dlon;
        if (Math.abs(dlon) > 112) continue;
        if (lonAdj < -179 || lonAdj > 179) continue;
        if (Math.hypot(h[0] - oLat, dlon * 0.75) < 9) continue;
        var key = h[0] + ',' + h[1];
        if (key === avoidKey) continue;
        return { lat: h[0], lon: lonAdj, key: key };
      }
      var h2 = hubs[(rng() * hubs.length) | 0];
      return { lat: h2[0], lon: h2[1], key: h2[0] + ',' + h2[1] };
    }

    function newLeg(p) {
      var d = pickDest(p.oLat, p.oLon, p.lastKey);
      p.dLat = d.lat;
      p.dLon = d.lon;
      p.lastKey = d.key;
      p.dur = 2.8 + rng() * 2.6;
      p.bend = (rng() * 2 - 1) * 0.2;
      if (Math.abs(p.bend) < 0.07) p.bend = p.bend < 0 ? -0.11 : 0.11;
    }

    function emitStats(force) {
      var active = 0;
      for (var i = 0; i < particles.length; i++) if (particles[i].state === 'travel') active++;
      var st = { active: active, reached: reached.size, total: particles.length };
      if (force || st.active !== lastEmit.active || st.reached !== lastEmit.reached) {
        lastEmit = st;
        if (hooks.onStats) hooks.onStats(st);
      }
    }

    function build() {
      particles = [];
      arrivals = [];
      reached = new Set();
      var total = 0;
      hotspots.forEach(function (hs) { total += 2 + Math.round((hs[2] || 0.4) * 3); });
      var scale = total > 50 ? 50 / total : 1;
      hotspots.forEach(function (hs, idx) {
        var w = hs[2] || 0.4;
        var n = Math.max(1, Math.round((2 + Math.round(w * 3)) * scale));
        for (var i = 0; i < n; i++) {
          var p = { oLat: hs[0], oLon: hs[1], idx: idx, lastKey: null, t: 0, dur: 3, bend: 0.1, dLat: 0, dLon: 0, state: 'travel', wait: 0 };
          newLeg(p);
          if (rng() < 0.74) { p.state = 'travel'; p.t = rng() * p.dur * 0.85; }
          else { p.state = 'wait'; p.t = 0; p.wait = 0.4 + rng() * 2.2; }
          particles.push(p);
        }
      });
      emitStats(true);
    }

    function update(dt) {
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.t += dt;
        if (p.state === 'travel') {
          if (p.t >= p.dur) {
            p.state = 'rest';
            p.t = 0;
            var pos = map.project(p.dLat, p.dLon);
            arrivals.push({ x: pos.x, y: pos.y, t0: simTime });
            if (!reached.has(p.lastKey)) {
              reached.add(p.lastKey);
              emitStats(true);
            }
          }
        } else if (p.state === 'rest') {
          if (p.t >= 0.5) {
            newLeg(p);
            p.state = 'wait';
            p.t = 0;
            p.wait = 0.25 + rng() * 1.8;
          }
        } else if (p.t >= p.wait) {
          p.state = 'travel';
          p.t = 0;
        }
      }
      if (arrivals.length) {
        arrivals = arrivals.filter(function (a) { return simTime - a.t0 < 0.95; });
      }
      emitStats(false);
    }

    function render(ctx) {
      var proj = map.project, i, k;
      var sz = map.size();

      // destination hubs
      ctx.fillStyle = 'rgba(150,190,255,.34)';
      for (i = 0; i < hubs.length; i++) {
        var hp = proj(hubs[i][0], hubs[i][1]);
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, 1.7, 0, TAU);
        ctx.fill();
      }

      // arrival rings
      for (i = 0; i < arrivals.length; i++) {
        var ar = arrivals[i];
        var e = (simTime - ar.t0) / 0.95;
        if (e < 0 || e >= 1) continue;
        var rr = 6 + e * 34;
        ctx.strokeStyle = 'rgba(94,234,212,' + ((1 - e) * 0.85).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(ar.x, ar.y, rr, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(94,234,212,' + ((1 - e) * 0.4).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ar.x, ar.y, rr * 0.55, 0, TAU); ctx.stroke();
        ctx.fillStyle = 'rgba(170,255,240,' + ((1 - e) * 0.9).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(ar.x, ar.y, 2.6, 0, TAU); ctx.fill();
      }

      // transmission arcs
      ctx.lineCap = 'round';
      for (i = 0; i < particles.length; i++) {
        var p = particles[i];
        if (p.state !== 'travel' || p.t <= 0.001) continue;
        var prog = Math.min(1, p.t / p.dur);
        var alpha = smooth(0, 0.07, prog) * (1 - smooth(0.93, 1, prog));
        if (alpha <= 0.012) continue;

        var o = proj(p.oLat, p.oLon);
        var d = proj(p.dLat, p.dLon);
        var dx = d.x - o.x, dy = d.y - o.y;
        var len = Math.hypot(dx, dy) || 1;
        var c = {
          x: Math.max(0, Math.min(sz.w, (o.x + d.x) / 2 + (-dy / len) * p.bend * len)),
          y: Math.max(0, Math.min(sz.h, (o.y + d.y) / 2 + (dx / len) * p.bend * len))
        };
        var tail = Math.max(0, prog - (0.16 + 0.1 * (1 - prog)));
        var head = bez(o, c, d, prog);
        var t0 = bez(o, c, d, tail);

        var grad = ctx.createLinearGradient(t0[0], t0[1], head[0], head[1]);
        grad.addColorStop(0, 'rgba(255,110,100,0)');
        grad.addColorStop(0.55, 'rgba(255,124,104,' + (0.5 * alpha).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255,196,128,' + (0.95 * alpha).toFixed(3) + ')');

        ctx.beginPath();
        ctx.moveTo(t0[0], t0[1]);
        var steps = 10;
        for (k = 1; k <= steps; k++) {
          var pt = bez(o, c, d, tail + (prog - tail) * k / steps);
          ctx.lineTo(pt[0], pt[1]);
        }
        ctx.strokeStyle = 'rgba(255,120,110,' + (0.16 * alpha).toFixed(3) + ')';
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.2;
        ctx.stroke();

        var hg = ctx.createRadialGradient(head[0], head[1], 0, head[0], head[1], 11);
        hg.addColorStop(0, 'rgba(255,255,255,' + (0.95 * alpha).toFixed(3) + ')');
        hg.addColorStop(0.35, 'rgba(255,170,120,' + (0.55 * alpha).toFixed(3) + ')');
        hg.addColorStop(1, 'rgba(255,90,90,0)');
        ctx.fillStyle = hg;
        ctx.beginPath(); ctx.arc(head[0], head[1], 11, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(head[0], head[1], 2.1, 0, TAU); ctx.fill();
      }

      // hotspot sonar pulses
      for (k = 0; k < hotspots.length; k++) {
        var hs = hotspots[k];
        var pp = proj(hs[0], hs[1]);
        var w = hs[2] || 0.4;
        var baseR = 4.5 + w * 6;
        for (var ring = 0; ring < 2; ring++) {
          var ph = ((simTime / 3.0) + k * 0.21 + ring * 0.5) % 1;
          var r = baseR + ph * (24 + w * 34);
          ctx.strokeStyle = 'rgba(255,86,104,' + ((1 - ph) * 0.5).toFixed(3) + ')';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(pp.x, pp.y, r, 0, TAU); ctx.stroke();
        }
        var g = ctx.createRadialGradient(pp.x, pp.y, 0, pp.x, pp.y, baseR * 2.7);
        g.addColorStop(0, 'rgba(255,130,130,.95)');
        g.addColorStop(0.4, 'rgba(255,70,92,.5)');
        g.addColorStop(1, 'rgba(255,70,92,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(pp.x, pp.y, baseR * 2.7, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(pp.x, pp.y, 1.8 + w * 1.7, 0, TAU); ctx.fill();
      }
    }

    function draw(ctx, now, dt) {
      if (playing) {
        var step = Math.min(dt, 0.05) * speed;
        simTime += step;
        update(step);
      }
      render(ctx);
      return playing;
    }

    return {
      setScene: function (hs) {
        hotspots = (hs || []).map(function (h) { return [h[0], h[1], h[2] || 0.4]; });
        build();
      },
      reseed: function () {
        seed++;
        rng = mulberry32(20261226 + seed * 7919);
        build();
      },
      draw: draw,
      toggle: function () { playing = !playing; return playing; },
      isPlaying: function () { return playing; },
      cycleSpeed: function () {
        speed = speed === 1 ? 2 : (speed === 2 ? 4 : 1);
        return speed;
      }
    };
  }

  window.VirusSim = { create: create };
})();
