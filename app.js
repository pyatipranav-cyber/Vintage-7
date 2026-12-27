(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "918888880148";
  var rs = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var live = { soldOut: [], prices: {}, banner: "", events: [] };
  var all = {};
  MENU.food.concat(MENU.bar).forEach(function (c) { c.items.forEach(function (i) { all[i.id] = i; }); });
  var price = function (id, k) { return live.prices[id + ":" + k] || all[id].prices[k][1]; };

  /* ---------- Clock in Pune ---------- */
  function ist() { return new Date(Date.now() + 5.5 * 3600000); }
  function openState() {
    var h = ist().getUTCHours(), el = $("#open");
    var yes = h >= 17 || h < 2;
    el.classList.toggle("yes", yes);
    el.textContent = yes ? "Open now, till 2 AM" : "Opens at 5 PM";
  }
  openState(); setInterval(openState, 60000);

  /* ---------- The glass ---------- */
  (function () {
    var cv = $("#glass"), ctx = cv.getContext("2d"), btn = $("#tap"), lab = $("#taplabel");
    var W, H, S, ox, oy, dpr, level = calm ? .82 : 0, pouring = false, draining = false, visible = true, over = 0, t = 0, auto = !calm;
    var N = 48, wave = new Float32Array(N), vel = new Float32Array(N), bubbles = [], foam = [], drips = [];
    var seven = new Path2D("M8 4H94Q99 4 99 9V30Q99 34 96.500 38C82 62 70 90 67 122Q66.500 128 61 128H27Q21 128 21.500 122C25 88 41 62 60 42H29Q26 42 25 45L22 57Q21 60 18 60H7Q3 60 3 56V9Q3 4 8 4Z");
    var TOP = 8, BOT = 125;
    // left and right inner edges of the 7 at height y
    function edges(y) {
      if (y < 42) return [3, y < 30 ? 99 : 99 - (y - 30) * .45];
      var u = (y - 42) / 82;
      return [60 - 38.5 * (1 - Math.pow(1 - u, 1.55)), 94 - 27 * (1 - Math.pow(1 - u, 1.6))];
    }
    for (var i = 0; i < 46; i++) foam.push({ x: Math.random(), y: Math.random(), r: 2.2 + Math.random() * 3.4, p: Math.random() * 6.3 });
    function size() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      S = Math.min(W / 112, (H - 74) / 192); ox = (W - 102 * S) / 2; oy = H - 131 * S - 74;
      if (calm) draw();
    }
    // fill fraction to surface height: the stem is narrow, so it fills faster than the bar
    function surf() { return BOT - (BOT - TOP) * (level < .55 ? level * 1.24 : .682 + (level - .55) * .7067); }
    function kick(x, f) { var k = Math.max(1, Math.min(N - 2, Math.round(x / 102 * N))); vel[k] += f; }
    function step() {
      t += 1 / 60;
      var on = pouring || (auto && level < .62);
      if (auto && level >= .62) auto = false;
      if (on && level < 1) { level = Math.min(1, level + .0052); var e = edges(Math.max(surf(), 20)); kick((e[0] + e[1]) / 2, .9 * Math.random()); }
      if (on && level >= 1) { over = Math.min(1, over + .02); if (Math.random() < .3 && drips.length < 40) drips.push({ x: Math.random() < .5 ? 2 + Math.random() * 8 : 92 + Math.random() * 7, y: 4, v: .1, r: 1.4 + Math.random() * 2 }); }
      if (draining) { level -= .017; kick(50 + Math.sin(t * 9) * 30, .5); if (level <= .03) { level = .03; draining = false; over = 0; } setLabel(); }
      for (var i = 1; i < N - 1; i++) vel[i] += (wave[i - 1] + wave[i + 1] - 2 * wave[i]) * .22 - wave[i] * .012;
      for (i = 0; i < N; i++) { vel[i] *= .965; wave[i] = Math.max(-5, Math.min(5, wave[i] + vel[i])); }
      if (level > .05 && Math.random() < (on ? .8 : .3) && bubbles.length < 90) {
        var y = surf() + Math.random() * (BOT - surf()), ed = edges(y);
        bubbles.push({ x: ed[0] + 4 + Math.random() * (ed[1] - ed[0] - 8), y: y, r: .35 + Math.random() * .9, v: .16 + Math.random() * .3, p: Math.random() * 6 });
      }
      var s = surf();
      bubbles = bubbles.filter(function (b) { b.y -= b.v; b.x += Math.sin(t * 5 + b.p) * .06 + (b.y < 110 && b.y > 44 ? .11 : 0); return b.y > s + 1; });
      drips = drips.filter(function (d) { d.v += .008; d.y += d.v; return d.y < 150; });
      return on;
    }
    function draw(on) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.translate(ox, oy); ctx.scale(S, S);
      var s = surf(), i, x;
      // tap
      ctx.fillStyle = "#b9720a"; ctx.fillRect(74.5, -40, 7, 16);
      ctx.fillStyle = "#f9ae0a"; rr(69, -31, 18, 7, 2); ctx.fillStyle = "#ffd36b"; rr(69, -31, 18, 2.4, 1.2);
      ctx.fillStyle = "#b9720a"; rr(75.4, -25, 5.2, 9, 1.4);
      ctx.save(); ctx.translate(78, -33); ctx.rotate(on ? .5 : 0);
      ctx.fillStyle = "#d93a0b"; rr(-3.6, -25, 7.2, 23, 3.4); ctx.fillStyle = "#ff7a45"; rr(-2.2, -23, 1.7, 17, .8); ctx.restore();
      // glass back
      ctx.fillStyle = "rgba(190,205,255,.13)"; ctx.fill(seven);
      ctx.save(); ctx.clip(seven);
      if (on) {
        ctx.strokeStyle = "#ffc23a"; ctx.lineWidth = 3.4 + Math.sin(t * 30) * .3; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(78, -16);
        for (var y = 0; y < s + 2; y += 3) { var e = edges(Math.max(y, 42)); ctx.lineTo(y < 42 ? 78 : (e[0] + e[1]) / 2 + 1, y); }
        ctx.stroke();
      }
      var g = ctx.createLinearGradient(0, s, 0, BOT + 3); g.addColorStop(0, "#ffc531"); g.addColorStop(.5, "#f79a05"); g.addColorStop(1, "#c85a00");
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-2, 134);
      for (i = 0; i < N; i++) ctx.lineTo(i / (N - 1) * 104 - 1, s + wave[i] + Math.sin(t * 2 + i * .35) * .5);
      ctx.lineTo(106, 134); ctx.fill();
      ctx.fillStyle = "rgba(255,240,190,.75)";
      bubbles.forEach(function (b) { ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); });
      if (level > .06) {
        var hd = Math.min(9, level * 26);
        ctx.fillStyle = "#fff3d3"; ctx.beginPath(); ctx.moveTo(-2, s + 2);
        for (i = 0; i < N; i++) { x = i / (N - 1) * 104 - 1; ctx.lineTo(x, s + wave[i] - hd * .55); }
        for (i = N - 1; i >= 0; i--) { x = i / (N - 1) * 104 - 1; ctx.lineTo(x, s + wave[i] + 2.4 + Math.sin(i * 1.3 + t) * .8); }
        ctx.fill();
        foam.forEach(function (f) {
          var k = Math.floor(f.x * (N - 1)); ctx.fillStyle = f.y > .5 ? "#fffaf0" : "#fbe6b4";
          ctx.beginPath(); ctx.arc(f.x * 102, s + wave[k] - f.y * hd + Math.sin(t * 1.6 + f.p) * .4, f.r * Math.min(1, hd / 7), 0, 7); ctx.fill();
        });
      }
      ctx.restore();
      // stream above the rim
      if (on) { ctx.strokeStyle = "#ffc23a"; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(78, -16); ctx.lineTo(78, 6); ctx.stroke(); }
      // glass edges and shine
      ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(225,233,255,.85)"; ctx.lineWidth = 1.7; ctx.stroke(seven);
      ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(8.500, 14); ctx.lineTo(8.500, 34); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(31, 104); ctx.quadraticCurveTo(36, 84, 47, 68); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.moveTo(63, 112); ctx.quadraticCurveTo(68, 84, 80, 60); ctx.stroke();
      // overflow
      if (over > 0) {
        foam.forEach(function (f, n) { ctx.fillStyle = n % 3 ? "#fffaf0" : "#fbe6b4"; ctx.beginPath(); ctx.arc(2 + f.x * 98, 5 - f.y * 13 * over * Math.sin(f.x * 3.14 + .15), f.r * 1.35 * over, 0, 7); ctx.fill(); });
        ctx.fillStyle = "#fff3d3"; drips.forEach(function (d) { ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r, d.r * 1.7, 0, 0, 7); ctx.fill(); });
      }
      function rr(a, b, c, d, r) { ctx.beginPath(); ctx.roundRect(a, b, c, d, r); ctx.fill(); }
    }
    function setLabel() { lab.textContent = draining ? "Cheers" : level >= 1 ? "Full. Drink it" : pouring ? "Pouring" : "Hold to pour"; }
    function start(e) { if (e && e.button) return; auto = false; if (level >= 1) { draining = true; } else pouring = true; btn.classList.add("on"); setLabel(); if (calm) { level = level >= 1 ? .1 : 1; draining = false; pouring = false; setLabel(); draw(); } }
    function stop() { if (!pouring && !btn.classList.contains("on")) return; pouring = false; btn.classList.remove("on"); setLabel(); }
    btn.addEventListener("pointerdown", start);
    ["pointerup", "pointercancel", "blur"].forEach(function (n) { addEventListener(n, stop); });
    btn.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    btn.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } });
    btn.addEventListener("keyup", stop);
    var lx = null;
    cv.addEventListener("pointermove", function (e) {
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left - ox) / S;
      if (lx !== null && x > 0 && x < 102) kick(x, Math.max(-1.4, Math.min(1.4, (x - lx) * .28)));
      lx = x;
    });
    cv.addEventListener("pointerleave", function () { lx = null; });
    addEventListener("resize", size); size();
    if (calm) return;
    new IntersectionObserver(function (e) { var was = visible; visible = e[0].isIntersecting; if (visible && !was) requestAnimationFrame(loop); }).observe(cv);
    var last = 0, acc = 0;
    function loop(ts) {
      if (!visible) { last = 0; return; }
      acc += Math.min(60, last ? ts - last : 16.7); last = ts; var on = pouring;
      while (acc >= 16) { on = step(); acc -= 16.67; }
      if (level >= 1 && pouring) setLabel();
      draw(on && !draining); requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  })();

  /* ---------- Your round ---------- */
  var round = store.get("v7round", {}), people = store.get("v7people", 2);
  Object.keys(round).forEach(function (k) { var p = k.split(":"); if (!all[p[0]] || !all[p[0]].prices[p[1]]) delete round[k]; });
  function lines() {
    return Object.keys(round).map(function (k) {
      var p = k.split(":"), it = all[p[0]], v = it.prices[p[1]][0];
      return { key: k, name: it.name + (v ? ", " + v.toLowerCase() : ""), qty: round[k], each: price(p[0], +p[1]) };
    });
  }
  function add(key, n) {
    round[key] = Math.min(99, (round[key] || 0) + n); if (round[key] <= 0) delete round[key];
    store.set("v7round", round); paintRound();
  }
  function paintRound() {
    var L = lines(), count = L.reduce(function (a, l) { return a + l.qty; }, 0), sum = L.reduce(function (a, l) { return a + l.qty * l.each; }, 0);
    var b = $("#roundbtn"); b.hidden = !count; b.textContent = "Your round: " + count + (count === 1 ? " item, " : " items, ") + rs(sum);
    $("#round-list").innerHTML = L.map(function (l) {
      return '<li><span>' + esc(l.name) + '</span><span class="qty"><button type="button" data-k="' + l.key + '" data-n="-1" aria-label="One less ' + esc(l.name) + '">−</button><b>' + l.qty + '</b><button type="button" data-k="' + l.key + '" data-n="1" aria-label="One more ' + esc(l.name) + '">+</button></span><span class="amt">' + rs(l.qty * l.each) + '</span></li>';
    }).join("") || "<li>Nothing here yet. Tap the plus on any dish.</li>";
    $("#total").innerHTML = rs(sum) + "<span>" + rs(Math.ceil(sum / people)) + " each for " + people + "</span>";
    $("#round-book").disabled = !count;
    var a = $("#attached"); a.hidden = !count;
    a.textContent = count ? "Going with your booking: " + L.map(function (l) { return l.qty + " × " + l.name; }).join("; ") + "." : "";
    $$(".add").forEach(function (x) { var q = round[x.dataset.k]; x.classList.toggle("has", !!q); $("i", x).textContent = q || "+"; });
  }
  var dlg = $("#round");
  $("#roundbtn").onclick = function () { dlg.showModal(); };
  $("#round-x").onclick = function () { dlg.close(); };
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  $("#round-list").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) add(b.dataset.k, +b.dataset.n); });
  $("#round-clear").onclick = function () { round = {}; store.set("v7round", round); paintRound(); dlg.close(); };
  $("#round-book").onclick = function () { dlg.close(); $("#book").scrollIntoView(); };
  $("#people").value = people;
  $("#people").oninput = function () { people = Math.max(1, Math.min(60, Math.floor(+this.value) || 1)); store.set("v7people", people); paintRound(); };

  /* ---------- The record ---------- */
  (function () {
    var picks = [
      ["wings-peri-peri-wings", 0, "wings", "Sticky fingers guaranteed. Order extra napkins."],
      ["tandoor-paneer-ajwani-tikka", 0, "paneer", "Charred at the corners, soft in the middle, carom seed all through."],
      ["zero-v7-punch", 0, "punch", "Cranberry, grape and mint over vanilla ice cream. Dessert pretending to be a drink."],
      ["biryani-murg-dum-biryani", 0, "biryani", "Sealed, slow cooked, and better at midnight."],
      ["nibbles-butter-garlic-prawns", 0, "prawns", "Gone before the second pint lands."],
      ["nibbles-french-fries", 2, "fries", "The cheese ones. You were going to order them anyway."],
      ["dessert-sizzling-brownie", 0, "brownie", "Arrives hissing, with ice cream trying to survive."]
    ];
    var rec = $("#record"), plates = [], ang = 0, v = 0, target = null, cur = -1, drag = null, STEP = 360 / 7, raf = 0;
    picks.forEach(function (p) { var im = new Image(); im.src = "/" + p[2] + ".jpg"; im.alt = ""; im.className = "plate"; im.loading = "lazy"; rec.appendChild(im); plates.push(im); });
    var mob = matchMedia("(max-width:900px)");
    function paint() {
      var base = mob.matches ? 90 : 0;
      rec.style.transform = "rotate(" + ang + "deg)";
      plates.forEach(function (im, i) { var a = i * STEP + base; im.style.transform = "rotate(" + a + "deg) translateX(172%) rotate(" + (-a - ang) + "deg)"; });
      var i = ((Math.round(-ang / STEP) % 7) + 7) % 7;
      if (i !== cur) {
        cur = i; plates.forEach(function (p, n) { p.classList.toggle("on", n === i); });
        var p = picks[i], it = all[p[0]];
        $("#now-name").textContent = it.name + (p[1] === 2 ? ", cheese" : ""); $("#now-desc").textContent = p[3];
        $("#now-price").textContent = rs(price(p[0], p[1]));
      }
    }
    function go() { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
    function tick() {
      if (drag) return;
      if (target === null) { ang += v; v *= .982; if (Math.abs(v) < .5) target = Math.round(ang / STEP) * STEP; }
      else { ang += (target - ang) * .12; if (Math.abs(target - ang) < .05) { ang = target; paint(); return; } }
      paint(); go();
    }
    function move(n) { target = (Math.round((target === null ? ang : target) / STEP) - n) * STEP; if (calm) { ang = target; paint(); } else go(); }
    $("#next").onclick = function () { move(1); }; $("#prev").onclick = function () { move(-1); };
    $("#spin").onclick = function () { if (calm) return move(1 + Math.floor(Math.random() * 6)); target = null; v = -(13 + Math.random() * 11); go(); };
    $("#now-add").onclick = function () { add(picks[cur][0] + ":" + picks[cur][1], 1); };
    function at(e) { var r = rec.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.2958; }
    rec.addEventListener("pointerdown", function (e) { drag = { a: at(e) }; v = 0; target = null; rec.setPointerCapture(e.pointerId); });
    rec.addEventListener("pointermove", function (e) { if (!drag) return; var a = at(e), d = ((a - drag.a + 540) % 360) - 180; drag.a = a; ang += d; v = v * .6 + d * .4; paint(); });
    ["pointerup", "pointercancel"].forEach(function (n) { rec.addEventListener(n, function () { if (drag) { drag = null; go(); } }); });
    mob.addEventListener("change", paint); paint();
    window.__repaintRecord = function () { cur = -1; paint(); };
  })();

  /* ---------- Menu ---------- */
  var side = "food", ofAge = store.get("v7age", false);
  var mark = { v: '<span class="dot veg-dot" role="img" aria-label="Veg"></span>', n: '<span class="dot non-dot" role="img" aria-label="Non-veg"></span>', b: '<span class="both"><span class="dot veg-dot" role="img" aria-label="Veg"></span><span class="dot non-dot" role="img" aria-label="Non-veg"></span></span>', "": "" };
  function fold(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function paintMenu() {
    var q = fold($("#q").value.trim()), veg = $("#veg").checked && side === "food", locked = side === "bar" && !ofAge;
    $("#gate").hidden = !locked; $("#list").hidden = locked; $("#cats").hidden = locked; $("#veglabel").hidden = side === "bar";
    var cats = MENU[side].map(function (c) {
      return { c: c, items: c.items.filter(function (i) {
        return (!veg || i.type !== "n") && (!q || fold(i.name + " " + i.desc + " " + c.name).indexOf(q) >= 0);
      }) };
    }).filter(function (x) { return x.items.length; });
    $("#cats").innerHTML = cats.map(function (x) { return '<button type="button" data-c="' + x.c.id + '">' + x.c.name + "</button>"; }).join("");
    $("#list").innerHTML = cats.map(function (x) {
      return '<section class="cat" id="c-' + x.c.id + '"><div class="cat-h"><img loading="lazy" alt="" src="/' + x.c.img + '.jpg"><h3>' + x.c.name + "</h3></div><ul>" + x.items.map(function (i) {
        var sold = live.soldOut.indexOf(i.id) >= 0;
        var opts = sold ? "Finished tonight" : i.prices.map(function (p, k) {
          if (veg && i.type === "b" && /non-veg|chicken|seafood/i.test(p[0])) return "";
          return '<button type="button" class="add" data-k="' + i.id + ":" + k + '" aria-label="Add ' + esc(i.name + " " + p[0]) + ", " + rs(price(i.id, k)) + '">' + (p[0] ? "<small>" + p[0] + "</small>" : "") + rs(price(i.id, k)) + "<i>+</i></button>";
        }).join("");
        return '<li class="item' + (sold ? " sold" : "") + '"' + (i.img ? ' data-img="' + i.img + '"' : "") + '><span class="mk">' + mark[i.type] + '</span><div class="item-b">' + (i.img ? '<img loading="lazy" alt="" src="/' + i.img + '.jpg">' : "") + '<div><p class="item-n">' + esc(i.name) + "</p>" + (i.desc ? '<p class="item-d">' + esc(i.desc) + "</p>" : "") + '</div></div><div class="opts">' + opts + "</div></li>";
      }).join("") + "</ul></section>";
    }).join("") || '<p class="none">Nothing matches that. Try a shorter word, or check the ' + (side === "food" ? "bar" : "kitchen") + " list.</p>";
    paintRound(); spy();
  }
  function setSide(s) {
    side = s; $("#tab-food").setAttribute("aria-selected", s === "food"); $("#tab-bar").setAttribute("aria-selected", s === "bar");
    $("#list").setAttribute("aria-labelledby", "tab-" + s); paintMenu();
  }
  $("#tab-food").onclick = function () { setSide("food"); }; $("#tab-bar").onclick = function () { setSide("bar"); };
  $(".tabs").addEventListener("keydown", function (e) { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { setSide(side === "food" ? "bar" : "food"); $("#tab-" + side).focus(); } });
  $("#age").onclick = function () { ofAge = true; store.set("v7age", true); paintMenu(); $("#tab-bar").focus(); };
  $("#q").oninput = paintMenu; $("#veg").onchange = paintMenu;
  $("#list").addEventListener("click", function (e) {
    var b = e.target.closest(".add"); if (!b) return; add(b.dataset.k, 1);
    b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
  });
  $("#cats").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) $("#c-" + b.dataset.c).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); });
  var spyT;
  function spy() {
    var best = null, bd = 1e9;
    $$(".cat").forEach(function (c) { var d = Math.abs(c.getBoundingClientRect().top - 150); if (d < bd) { bd = d; best = c.id.slice(2); } });
    $$("#cats button").forEach(function (b) {
      var on = b.dataset.c === best;
      if (on && !b.classList.contains("on")) { var p = b.parentNode; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.clientWidth / 2 }); }
      b.classList.toggle("on", on);
    });
  }
  addEventListener("scroll", function () { if (!spyT) spyT = setTimeout(function () { spyT = 0; spy(); }, 120); }, { passive: true });
  var peek = $("#peek");
  if (matchMedia("(hover:hover)").matches) {
    $("#list").addEventListener("pointermove", function (e) {
      var li = e.target.closest(".item[data-img]");
      if (!li || e.target.closest(".opts")) { peek.classList.remove("on"); return; }
      var src = "/" + li.dataset.img + ".jpg"; if (peek.getAttribute("src") !== src) peek.src = src;
      var x = e.clientX + 30, y = Math.min(innerHeight - 240, Math.max(130, e.clientY - 115)); if (x > innerWidth - 250) x = e.clientX - 260;
      peek.style.transform = "translate(" + x + "px," + y + "px)"; peek.classList.add("on");
    });
    $("#list").addEventListener("pointerleave", function () { peek.classList.remove("on"); });
    addEventListener("scroll", function () { peek.classList.remove("on"); }, { passive: true });
  }

  /* ---------- Nights ---------- */
  (function () {
    var text = {
      roof: "Open air, warm bulbs, New DP Road humming underneath. Ask for the rooftop when you book.",
      dj: "A proper floor, a DJ, and room to be bad at dancing. It gets going late, so eat first.",
      mic: "Karaoke, open mic and live music inside. Your colleagues already know which song you'll pick.",
      match: "Live sport on the screens with a beer tower on the table. Book ahead for the big games."
    };
    var s = "", i, b = [120, 210, 90, 260, 150, 300, 110, 190, 240, 130, 280, 100, 220, 170, 250, 140], x = 0;
    for (i = 0; i < 16; i++) {
      s += '<rect x="' + x + '" y="' + (900 - b[i]) + '" width="101" height="' + b[i] + '" fill="#05030f"/>';
      for (var w = 0; w < 5; w++) if ((i * 7 + w * 5) % 4 < 2) s += '<rect x="' + (x + 16 + (w % 3) * 26) + '" y="' + (900 - b[i] + 22 + w * 17) + '" width="11" height="9" fill="#f9ae0a" opacity=".7"/>';
      x += 100;
    }
    [[60, 170, 170], [330, 90, 300], [170, 420, 420]].forEach(function (l, n) {
      s += '<path d="M-20 ' + l[0] + " Q800 " + (l[1] + l[2]) + " 1620 " + l[1] + '" fill="none" stroke="#000" stroke-width="4"/>';
      for (var k = 1; k < 17; k++) {
        var u = k / 17, px = (1 - u) * (1 - u) * -20 + 2 * (1 - u) * u * 800 + u * u * 1620, py = (1 - u) * (1 - u) * l[0] + 2 * (1 - u) * u * (l[1] + l[2]) + u * u * l[1];
        s += '<g class="bulb" style="animation-delay:-' + ((k * 7 + n * 3) % 10) * .4 + 's"><circle cx="' + px + '" cy="' + (py + 16) + '" r="52" fill="url(#bg)"/><circle cx="' + px + '" cy="' + (py + 14) + '" r="10" fill="#ffedb0"/></g>';
      }
    });
    $("#roof").innerHTML = '<defs><radialGradient id="bg"><stop offset="0" stop-color="#ffd36b" stop-opacity=".85"/><stop offset=".35" stop-color="#ffb020" stop-opacity=".35"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient></defs>' + s;
    function pick(k) {
      $$("#picks button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.s === k); });
      $$(".scene").forEach(function (d) { if (d.dataset.s === k && d.dataset.bg) { d.style.backgroundImage = "url(/" + d.dataset.bg + ")"; } d.classList.toggle("on", d.dataset.s === k); });
      $("#scene-text").textContent = text[k];
    }
    $("#picks").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) pick(b.dataset.s); });
    pick("roof");
  })();

  /* ---------- Video clips ----------
     Each clip first looks for your own file in this folder (party.mp4, dj.mp4, mug.mp4, shaker.mp4, tap.mp4).
     If it isn't there, it streams the licensed stock clip below. */
  var STOCK = { party: 4344, dj: 836, mug: 8692, shaker: 4174, tap: 8709 };
  var paused = store.get("v7still", calm), saver = navigator.connection && navigator.connection.saveData;
  var clips = $$("video[data-clip]");
  function runClip(v) {
    var go = !paused && !saver && v.dataset.seen === "1" && (!v.closest(".scene") || v.closest(".scene").classList.contains("on"));
    if (!go) return v.pause();
    if (!v.getAttribute("src")) {
      var id = STOCK[v.dataset.clip];
      v.onerror = function () { v.onerror = null; v.src = "https://assets.mixkit.co/videos/" + id + "/" + id + "-720.mp4"; v.play().catch(function () {}); };
      v.src = "/" + v.dataset.clip + ".mp4";
    }
    v.play().catch(function () {});
  }
  var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.dataset.seen = e.isIntersecting ? "1" : "0"; runClip(e.target); }); }, { rootMargin: "120px" });
  clips.forEach(function (v) { v.muted = true; seen.observe(v); });
  $("#picks").addEventListener("click", function () { clips.forEach(runClip); });
  $$(".clip").forEach(function (b) { b.onclick = function () {
    $("#q").value = ""; setSide("bar");
    (ofAge ? $("#c-" + b.dataset.go) : $("#menu")).scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  }; });

  /* ---------- Mirror ball and moving lights (slow, no strobe) ---------- */
  var disco = (function () {
    var cv = $("#disco"), c = cv.getContext("2d"), W, H, t = 40, on = true, raf = 0, last = 0;
    var cols = ["255,47,142", "255,178,15", "70,110,255", "190,60,255"], spots = [];
    for (var i = 0; i < 70; i++) spots.push({ a: Math.random() * 6.283, d: .18 + Math.random() * 1.1, r: 2 + Math.random() * 6, c: cols[i % 4] });
    function size() { var r = cv.getBoundingClientRect(); W = cv.width = Math.round(r.width); H = cv.height = Math.round(r.height); draw(); }
    function draw() {
      c.clearRect(0, 0, W, H);
      var m = W < 900, R = m ? 34 : Math.min(74, W * .048), bx = m ? W - 62 : W * .53, by = m ? 74 : H * .2, i, k;
      [[0, 0], [.33, 1], [.68, 2], [1, 3]].forEach(function (b) {
        var x = W * b[0], a = Math.sin(t * .35 + b[1] * 1.9) * .5 + (.5 - b[0]) * .9, L = H * 1.35, w = .075;
        var g = c.createRadialGradient(x, -20, 0, x, -20, L); g.addColorStop(0, "rgba(" + cols[b[1]] + ",.5)"); g.addColorStop(1, "rgba(" + cols[b[1]] + ",0)");
        c.fillStyle = g; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + Math.sin(a - w) * L, Math.cos(a - w) * L); c.lineTo(x + Math.sin(a + w) * L, Math.cos(a + w) * L); c.fill();
      });
      spots.forEach(function (s) {
        var a = s.a + t * .11, x = bx + Math.cos(a) * s.d * W * .62, y = by + Math.sin(a) * s.d * H * .85, e = 1 + s.d;
        c.fillStyle = "rgba(" + s.c + ",.42)"; c.beginPath(); c.ellipse(x, y, s.r * e * 1.5, s.r * e, a, 0, 7); c.fill();
      });
      c.strokeStyle = "#8f86a8"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - R); c.stroke();
      var halo = c.createRadialGradient(bx, by, R * .6, bx, by, R * 3); halo.addColorStop(0, "rgba(255,225,190,.42)"); halo.addColorStop(1, "rgba(255,225,190,0)"); c.fillStyle = halo; c.fillRect(bx - R * 3, by - R * 3, R * 6, R * 6);
      c.fillStyle = "#17122a"; c.beginPath(); c.arc(bx, by, R, 0, 7); c.fill();
      var rows = 11;
      for (i = 0; i < rows; i++) {
        var la = (i + .5) / rows * Math.PI - Math.PI / 2, la2 = Math.PI / rows * .43, n = Math.max(6, Math.round(26 * Math.cos(la)));
        for (k = 0; k < n; k++) {
          var lo = k / n * 6.283 + t * .5, z = Math.cos(lo) * Math.cos(la); if (z <= .04) continue;
          var x1 = Math.sin(lo - 2.7 / n) * Math.cos(la) * R, x2 = Math.sin(lo + 2.7 / n) * Math.cos(la) * R, y1 = Math.sin(la - la2) * R, y2 = Math.sin(la + la2) * R;
          var sh = Math.pow(Math.abs(Math.sin(lo * 2.5 + i * 1.7 + t * .4)), 5), tint = (i * 3 + k) % 7, base = 60 + z * 70;
          c.fillStyle = sh > .55 ? (tint === 0 ? "#ff8dbd" : tint === 3 ? "#ffd070" : tint === 5 ? "#9db4ff" : "#fffaf0") : "rgb(" + (base + 25 | 0) + "," + (base + 10 | 0) + "," + (base + 48 | 0) + ")";
          c.fillRect(bx + x1, by + y1, x2 - x1, y2 - y1);
        }
      }
    }
    function loop(ts) { if (!on || paused) { raf = 0; return; } if (ts - last > 30) { t += Math.min(.06, (ts - last) / 1000); last = ts; draw(); } raf = requestAnimationFrame(loop); }
    function kickoff() { if (!raf && on && !paused) { last = performance.now(); raf = requestAnimationFrame(loop); } }
    addEventListener("resize", size); size();
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; kickoff(); }).observe(cv);
    return { kick: kickoff };
  })();
  function paintStill() { $("#still").textContent = paused ? "Play the lights" : "Pause the lights"; $("#still").setAttribute("aria-pressed", paused); clips.forEach(runClip); disco.kick(); }
  $("#still").onclick = function () { paused = !paused; store.set("v7still", paused); paintStill(); };
  paintStill();

  /* ---------- Booking ---------- */
  var guests = 2, clock = function (t) { var h = +t.slice(0, 2); return (h % 12 || 12) + ":" + t.slice(3) + (h >= 12 ? " PM" : " AM"); };
  (function () {
    var g = $("#glasses");
    for (var i = 1; i <= 9; i++) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.dataset.n = i;
      b.setAttribute("aria-label", i === 9 ? "9 or more guests" : i + (i === 1 ? " guest" : " guests"));
      b.innerHTML = '<svg viewBox="0 0 58 78" aria-hidden="true"><path d="M40 26h8q6 0 6 7v16q0 7-6 7h-8" fill="none" stroke="#fff0d0" stroke-width="4"/><rect class="beer" x="8" y="18" width="32" height="52" rx="3"/><rect x="7" y="15" width="34" height="57" rx="5" fill="none" stroke="#fff0d0" stroke-width="4"/><g class="head" fill="#fffaf0" stroke="#1d0b04" stroke-width="2"><path d="M5 20q-3-9 6-10 3-8 12-5 8-5 13 3 9 1 7 11z"/></g></svg><span>' + (i === 9 ? "9+" : i) + "</span>";
      g.appendChild(b);
    }
    function set(n) {
      guests = n; $("#more").hidden = n < 9; if (n >= 9) guests = +$("#many").value || 9;
      $$("button", g).forEach(function (b) { var v = +b.dataset.n; b.classList.toggle("full", v <= n); b.setAttribute("aria-checked", v === n); b.tabIndex = v === n ? 0 : -1; });
    }
    g.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) set(+b.dataset.n); });
    g.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault();
      var n = Math.max(1, Math.min(9, +document.activeElement.dataset.n + d)); set(n); $$("button", g)[n - 1].focus();
    });
    $("#many").oninput = function () { guests = +this.value; };
    set(2);
    var now = ist(), iso = function (d) { return d.toISOString().slice(0, 10); }, d = $("#date");
    d.min = d.value = iso(now); d.max = iso(new Date(+now + 60 * 864e5));
    function times() {
      var n = ist(), today = d.value === iso(n), mins = n.getUTCHours() * 60 + n.getUTCMinutes(), o = "";
      for (var m = 17 * 60; m <= 24 * 60 + 30; m += 30) {
        if (today && m < mins + 20) continue;
        var t = ("0" + Math.floor(m / 60) % 24).slice(-2) + ":" + ("0" + m % 60).slice(-2); if (m >= 1440) t = "00:" + t.slice(3);
        o += '<option value="' + t + '"' + (m === 20 * 60 ? " selected" : "") + ">" + clock(t) + (m >= 1440 ? " (after midnight)" : "") + "</option>";
      }
      $("#time").innerHTML = o || '<option value="">No tables left today</option>';
    }
    d.onchange = times; times();
  })();

  function waLink(b, ref) {
    var L = lines(), when = new Date(b.date + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
    var m = "Hi Vintage 7, I'd like a table.\n" + b.guests + " guests, " + when + ", " + clock(b.time) + "\nName: " + b.name + "\nMobile: " + b.phone +
      (b.area !== "No preference" ? "\nSeating: " + b.area : "") + (b.occasion ? "\nOccasion: " + b.occasion : "") + (b.note ? "\nNote: " + b.note : "") +
      (L.length ? "\n\nOur round:\n" + L.map(function (l) { return l.qty + " x " + l.name; }).join("\n") : "") + "\n\nRef: " + ref;
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(m);
  }
  function capsBurst() {
    if (calm || !document.body.animate) return;
    for (var i = 0; i < 26; i++) (function () {
      var c = document.createElement("i"); c.className = "cap"; document.body.appendChild(c);
      var x = innerWidth * (.3 + Math.random() * .5), y = innerHeight * .6, dx = (Math.random() - .5) * 700, up = 260 + Math.random() * 320;
      c.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "translate(" + (x + dx * .6) + "px," + (y - up) + "px) rotate(400deg)", easing: "cubic-bezier(.4,0,1,.6)" }, { transform: "translate(" + (x + dx) + "px," + (innerHeight + 60) + "px) rotate(900deg)" }], { duration: 1500 + Math.random() * 700, easing: "cubic-bezier(0,.5,.5,1)" }).onfinish = function () { c.remove(); };
    })();
  }
  $("#form").addEventListener("submit", function (e) {
    e.preventDefault();
    var b = { guests: guests, website: $("#website").value, round: lines().map(function (l) { return { name: l.name, qty: l.qty }; }) };
    ["date", "time", "area", "occasion", "name", "phone", "note"].forEach(function (k) { b[k] = $("#" + k).value.trim(); });
    $$("[aria-invalid]", this).forEach(function (x) { x.removeAttribute("aria-invalid"); });
    var fail = function (m, f) { $("#err").textContent = m; var x = f === "guests" ? $("#many") : f && $("#" + f); if (x) { x.setAttribute("aria-invalid", "true"); x.focus(); } };
    $("#err").textContent = "";
    var digits = b.phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!b.date) return fail("Pick a date.", "date");
    if (!b.time) return fail("Pick another date, tonight is done.", "date");
    if (!(b.guests >= 1 && b.guests <= 60)) return fail("Online requests cover up to 60 guests. Call us for more.", "guests");
    if (b.name.length < 2) return fail("Enter the name for the table.", "name");
    if (!/^[6-9]\d{9}$/.test(digits)) return fail("Enter a 10-digit Indian mobile number.", "phone");
    var btn = $("#send"); btn.disabled = true; btn.textContent = "Sending";
    var done = function (r) {
      btn.disabled = false; btn.textContent = "Request the table";
      var t = $("#ticket"), when = new Date(b.date + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
      var wa = '<a class="btn btn-lager btn-big" target="_blank" rel="noopener" href="' + esc(waLink(b, r.ref)) + '">';
      t.innerHTML = "<h3>" + (r.stored ? "Request received" : "One tap left") + "</h3><p>" + esc(b.name) + ", table for " + b.guests + "<br>" + when + ", " + clock(b.time) + '</p><p class="ref">' + r.ref + "</p>" +
        (r.stored ? "<p>This isn't confirmed yet. The team will call or message you on " + digits + ".</p>" + wa + "Message us too</a>" : "<p>Send this to the bar on WhatsApp to finish. Everything is already typed out for you.</p>" + wa + "Send on WhatsApp</a>") +
        '<button class="linkish" type="button" id="again">Change the details</button>';
      $("#form").hidden = true; t.hidden = false; t.focus({ preventScroll: true }); t.scrollIntoView({ block: "center" }); if (r.stored) capsBurst();
      $("#again").onclick = function () { t.hidden = true; $("#form").hidden = false; };
    };
    fetch("/api/booking", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().then(function (j) { return { s: r.status, j: j }; }); })
      .then(function (r) {
        if (r.s === 422 || r.s === 429) { btn.disabled = false; btn.textContent = "Request the table"; return fail(r.j.error, r.j.field); }
        if (r.s !== 200) throw 0; done(r.j);
      })
      .catch(function () { done({ ref: "WEB-" + Date.now().toString(36).slice(-5).toUpperCase(), stored: false }); });
  });

  /* ---------- Live settings from the staff page ---------- */
  function applyLive() {
    $("#banner").hidden = !live.banner; $("#banner").textContent = live.banner;
    var today = ist().toISOString().slice(0, 10), ev = live.events.filter(function (e) { return e.date >= today; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).slice(0, 5);
    $("#events").hidden = !ev.length;
    $("#events").innerHTML = ev.map(function (e) { return '<div class="ev"><b>' + new Date(e.date + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }) + "</b><div><strong>" + esc(e.title) + "</strong><br>" + esc(e.detail) + "</div></div>"; }).join("");
    paintMenu(); window.__repaintRecord();
  }
  paintMenu();
  if (location.protocol !== "file:") fetch("/api/state").then(function (r) { return r.ok ? r.json() : null; }).then(function (s) { if (s) { live = Object.assign(live, s); applyLive(); } }).catch(function () {});
})();
