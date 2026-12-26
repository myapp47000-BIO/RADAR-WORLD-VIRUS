/* Interactive Canvas world map: equirectangular projection, pan/zoom, hover & click picking.
   Exposes window.VirusMap.create(canvas, opts). */
(function () {
  'use strict';

  var LAT_TOP = 84, LAT_BOT = -58, V_SPAN = LAT_TOP - LAT_BOT;
  var WW = 1000, WH = WW * V_SPAN / 360;
  var MAX_K = 9;

  var PALETTE = {
    outbreak: { fill: 'rgba(255,66,93,.86)', hover: 'rgba(255,106,126,.95)', sel: 'rgba(255,132,150,.97)' },
    endemic:  { fill: 'rgba(255,152,62,.78)', hover: 'rgba(255,176,98,.92)', sel: 'rgba(255,192,122,.95)' },
    active:   { fill: 'rgba(250,204,92,.78)', hover: 'rgba(255,220,128,.92)', sel: 'rgba(255,228,150,.95)' },
    sporadic: { fill: 'rgba(122,154,255,.72)', hover: 'rgba(150,176,255,.9)', sel: 'rgba(168,190,255,.95)' },
    none:     { fill: 'rgba(31,49,82,.95)', hover: 'rgba(48,72,114,.97)', sel: 'rgba(62,90,140,.97)' }
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function create(canvas, opts) {
    opts = opts || {};
    var ctx = canvas.getContext('2d');
    var base = document.createElement('canvas');
    var bctx = base.getContext('2d');
    var hitCanvas = document.createElement('canvas');
    var hitCtx = hitCanvas.getContext('2d');

    var W = 0, H = 0, dpr = 1, baseW = 1, baseH = 1, offX = 0, offY = 0, unit = 1;
    var view = { k: 1, tx: 0, ty: 0 };
    var shapes = [], byId = {};
    var colors = {}, selected = null, hovered = null;
    var dirty = true, overlayFn = null, lastT = 0, overlayLive = true, forceDraw = true;

    /* Compile country polygons into world-space Path2D objects. */
    (window.WORLD_MAP.shapes || []).forEach(function (raw) {
      var path = new Path2D();
      raw.r.forEach(function (ring) {
        for (var i = 0; i < ring.length; i += 2) {
          var x = (ring[i] + 180) / 360 * WW;
          var y = (LAT_TOP - ring[i + 1]) / V_SPAN * WH;
          if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
        }
        path.closePath();
      });
      var bb = raw.b;
      var sh = {
        id: raw.id,
        path: path,
        bb: [(bb[0] + 180) / 360 * WW, (LAT_TOP - bb[3]) / V_SPAN * WH, (bb[2] + 180) / 360 * WW, (LAT_TOP - bb[1]) / V_SPAN * WH]
      };
      shapes.push(sh);
      byId[raw.id] = sh;
    });

    function uv(lat, lon) {
      return [(lon + 180) / 360 * WW, (LAT_TOP - lat) / V_SPAN * WH];
    }

    function clampView() {
      var s = unit * view.k, mw = WW * s, mh = WH * s, m = 26;
      if (mw <= W - 2 * m) view.tx = (W - mw) / 2 - offX;
      else view.tx = clamp(view.tx, W - m - offX - mw, m - offX);
      if (mh <= H - 2 * m) view.ty = (H - mh) / 2 - offY;
      else view.ty = clamp(view.ty, H - m - offY - mh, m - offY);
    }

    function resize() {
      var r = canvas.getBoundingClientRect();
      var nw = Math.max(60, Math.round(r.width)), nh = Math.max(60, Math.round(r.height));
      var nd = Math.min(window.devicePixelRatio || 1, 2.5);
      if (nw === W && nh === H && nd === dpr) return;
      W = nw; H = nh; dpr = nd;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      base.width = canvas.width;
      base.height = canvas.height;
      hitCanvas.width = W;
      hitCanvas.height = H;
      var fit = Math.min(W / WW, H / WH);
      baseW = WW * fit; baseH = WH * fit;
      offX = (W - baseW) / 2; offY = (H - baseH) / 2;
      unit = fit;
      clampView();
      dirty = true;
    }

    function renderBase() {
      var s = unit * view.k, ox = offX + view.tx, oy = offY + view.ty;
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, base.width, base.height);
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Ocean
      var g = bctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0a1b36');
      g.addColorStop(0.55, '#081527');
      g.addColorStop(1, '#050c19');
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, W, H);
      var rg = bctx.createRadialGradient(W * 0.5, H * 0.44, 0, W * 0.5, H * 0.44, Math.max(W, H) * 0.62);
      rg.addColorStop(0, 'rgba(56,140,255,.11)');
      rg.addColorStop(1, 'rgba(56,140,255,0)');
      bctx.fillStyle = rg;
      bctx.fillRect(0, 0, W, H);

      // Graticule
      bctx.strokeStyle = 'rgba(130,170,235,.07)';
      bctx.lineWidth = 1;
      bctx.beginPath();
      for (var lon = -150; lon <= 150; lon += 30) {
        var gx = ox + ((lon + 180) / 360 * WW) * s;
        bctx.moveTo(gx, oy);
        bctx.lineTo(gx, oy + WH * s);
      }
      for (var lat = -40; lat <= 80; lat += 20) {
        var gy = oy + ((LAT_TOP - lat) / V_SPAN * WH) * s;
        bctx.moveTo(ox, gy);
        bctx.lineTo(ox + WW * s, gy);
      }
      bctx.stroke();

      // Countries
      bctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
      for (var i = 0; i < shapes.length; i++) {
        var sh = shapes[i];
        var st = colors[sh.id];
        var pal = PALETTE[st] || PALETTE.none;
        var fill = pal.fill;
        if (sh.id === selected) fill = pal.sel;
        else if (sh.id === hovered) fill = pal.hover;
        bctx.fillStyle = fill;
        if (st === 'outbreak') { bctx.shadowColor = 'rgba(255,60,90,.5)'; bctx.shadowBlur = 12; }
        else if (sh.id === selected) { bctx.shadowColor = 'rgba(94,234,212,.55)'; bctx.shadowBlur = 14; }
        bctx.fill(sh.path, 'evenodd');
        bctx.shadowBlur = 0;
        bctx.shadowColor = 'transparent';
      }
      bctx.lineJoin = 'round';
      bctx.strokeStyle = 'rgba(4,10,20,.85)';
      bctx.lineWidth = 0.65 / s;
      for (var j = 0; j < shapes.length; j++) bctx.stroke(shapes[j].path);
      if (selected && byId[selected]) {
        bctx.strokeStyle = 'rgba(94,234,212,.95)';
        bctx.lineWidth = 1.7 / s;
        bctx.stroke(byId[selected].path);
      }
      bctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    function pick(sx, sy) {
      var s = unit * view.k, ox = offX + view.tx, oy = offY + view.ty;
      var wx = (sx - ox) / s, wy = (sy - oy) / s;
      hitCtx.setTransform(s, 0, 0, s, ox, oy);
      for (var i = shapes.length - 1; i >= 0; i--) {
        var sh = shapes[i], b = sh.bb;
        if (wx < b[0] || wx > b[2] || wy < b[1] || wy > b[3]) continue;
        if (hitCtx.isPointInPath(sh.path, sx, sy, 'evenodd')) return sh.id;
      }
      return null;
    }

    function s2w(sx, sy) {
      var s = unit * view.k;
      return [(sx - offX - view.tx) / s, (sy - offY - view.ty) / s];
    }

    function zoomAt(sx, sy, kNew) {
      kNew = clamp(kNew, 1, MAX_K);
      if (Math.abs(kNew - view.k) < 1e-4) return;
      var w = s2w(sx, sy);
      view.k = kNew;
      view.tx = sx - offX - w[0] * unit * kNew;
      view.ty = sy - offY - w[1] * unit * kNew;
      clampView();
      dirty = true;
    }

    /* ---------- pointer interaction ---------- */
    var ptrs = new Map();
    var drag = null;
    var pinch = null;

    function localXY(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function hoverAt(sx, sy) {
      var id = pick(sx, sy);
      if (id !== hovered) {
        hovered = id;
        dirty = true;
        canvas.style.cursor = id ? 'pointer' : 'grab';
      }
      if (opts.onHover) opts.onHover(id, sx, sy);
    }

    function clearHover() {
      if (hovered !== null) { hovered = null; dirty = true; }
      if (opts.onHover) opts.onHover(null, 0, 0);
    }

    function startPinch() {
      var pts = Array.from(ptrs.values());
      if (pts.length < 2) return;
      var dx = pts[0].x - pts[1].x, dy = pts[0].y - pts[1].y;
      var mx = (pts[0].x + pts[1].x) / 2, my = (pts[0].y + pts[1].y) / 2;
      var w = s2w(mx, my);
      pinch = { d0: Math.max(10, Math.hypot(dx, dy)), k0: view.k, wx: w[0], wy: w[1] };
      drag = null;
      canvas.classList.add('is-dragging');
      clearHover();
    }

    function updatePinch() {
      var pts = Array.from(ptrs.values());
      if (pts.length < 2) return;
      var dx = pts[0].x - pts[1].x, dy = pts[0].y - pts[1].y;
      var mx = (pts[0].x + pts[1].x) / 2, my = (pts[0].y + pts[1].y) / 2;
      var k = clamp(pinch.k0 * Math.hypot(dx, dy) / pinch.d0, 1, MAX_K);
      view.k = k;
      view.tx = mx - offX - pinch.wx * unit * k;
      view.ty = my - offY - pinch.wy * unit * k;
      clampView();
      dirty = true;
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      try { canvas.focus({ preventScroll: true }); } catch (err) { /* noop */ }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      var p = localXY(e);
      ptrs.set(e.pointerId, p);
      if (ptrs.size === 1) {
        drag = { id: e.pointerId, x: p.x, y: p.y, tx: view.tx, ty: view.ty, moved: false };
      } else if (ptrs.size === 2) {
        startPinch();
      }
    });

    canvas.addEventListener('pointermove', function (e) {
      var p = localXY(e);
      if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, p);
      if (pinch) { updatePinch(); return; }
      if (drag && drag.id === e.pointerId) {
        var dx = p.x - drag.x, dy = p.y - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) > 5) {
          drag.moved = true;
          canvas.classList.add('is-dragging');
          clearHover();
        }
        if (drag.moved) {
          view.tx = drag.tx + dx;
          view.ty = drag.ty + dy;
          clampView();
          dirty = true;
        }
        return;
      }
      if (ptrs.size === 0) hoverAt(p.x, p.y);
    });

    function endPointer(e, cancelled) {
      var wasDrag = drag && drag.id === e.pointerId ? drag : null;
      ptrs.delete(e.pointerId);
      if (pinch) {
        if (ptrs.size < 2) { pinch = null; drag = null; canvas.classList.remove('is-dragging'); }
        return;
      }
      if (wasDrag) {
        drag = null;
        canvas.classList.remove('is-dragging');
        if (!wasDrag.moved && !cancelled) {
          var p = localXY(e);
          var id = pick(p.x, p.y);
          if (opts.onCountryClick) opts.onCountryClick(id, p.x, p.y);
        }
      }
      if (ptrs.size === 0 && !cancelled && e.pointerType !== 'touch') {
        var q = localXY(e);
        hoverAt(q.x, q.y);
      }
    }

    canvas.addEventListener('pointerup', function (e) { endPointer(e, false); });
    canvas.addEventListener('pointercancel', function (e) { endPointer(e, true); });
    canvas.addEventListener('pointerleave', function (e) {
      if (ptrs.size === 0 && e.pointerType !== 'touch') clearHover();
    });

    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var p = localXY(e);
      var dy = e.deltaY * (e.deltaMode === 1 ? 0.045 : 1);
      zoomAt(p.x, p.y, view.k * Math.exp(-dy * 0.0015));
    }, { passive: false });

    canvas.addEventListener('dblclick', function (e) {
      e.preventDefault();
      var p = localXY(e);
      zoomAt(p.x, p.y, view.k * 1.7);
    });

    canvas.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === '+' || k === '=') { zoomAt(W / 2, H / 2, view.k * 1.3); e.preventDefault(); }
      else if (k === '-' || k === '_') { zoomAt(W / 2, H / 2, view.k / 1.3); e.preventDefault(); }
      else if (k === '0') { resetView(); e.preventDefault(); }
      else if (k === 'ArrowLeft') { view.tx -= 46; clampView(); dirty = true; e.preventDefault(); }
      else if (k === 'ArrowRight') { view.tx += 46; clampView(); dirty = true; e.preventDefault(); }
      else if (k === 'ArrowUp') { view.ty -= 36; clampView(); dirty = true; e.preventDefault(); }
      else if (k === 'ArrowDown') { view.ty += 36; clampView(); dirty = true; e.preventDefault(); }
    });

    /* ---------- frame loop ---------- */
    function frame(t) {
      requestAnimationFrame(frame);
      var now = t / 1000;
      var dt = lastT ? Math.min(0.06, now - lastT) : 0.016;
      lastT = now;
      if (!W || !H) return;
      if (dirty) { renderBase(); dirty = false; forceDraw = true; }
      if (!forceDraw && !overlayLive) return;
      forceDraw = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(base, 0, 0);
      if (overlayFn) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        overlayLive = overlayFn(ctx, now, dt) === true;
      }
    }

    function resetView() {
      view.k = 1; view.tx = 0; view.ty = 0;
      clampView();
      dirty = true;
    }

    resize();
    if (window.ResizeObserver) {
      new ResizeObserver(function () { resize(); }).observe(canvas.parentElement || canvas);
    }
    window.addEventListener('resize', resize);
    requestAnimationFrame(frame);

    return {
      setData: function (d) {
        colors = (d && d.colors) || {};
        selected = (d && d.selected) || null;
        dirty = true;
      },
      setSelected: function (id) { selected = id || null; dirty = true; },
      setOverlay: function (fn) { overlayFn = fn; },
      invalidate: function () { dirty = true; },
      project: function (lat, lon) {
        var p = uv(lat, lon);
        var s = unit * view.k;
        return { x: offX + view.tx + p[0] * s, y: offY + view.ty + p[1] * s };
      },
      zoomBy: function (f) { zoomAt(W / 2, H / 2, view.k * f); },
      resetView: resetView,
      getView: function () { return { k: view.k, tx: view.tx, ty: view.ty }; },
      size: function () { return { w: W, h: H }; }
    };
  }

  window.VirusMap = { create: create };
})();
