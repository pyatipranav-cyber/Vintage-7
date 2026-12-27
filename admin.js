(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var token = "", demo = false, bookings = [], state = { soldOut: [], prices: {}, banner: "", events: [] }, allDays = false, timer;
  try { token = sessionStorage.getItem("v7t") || ""; } catch (e) {}
  var today = function () { return new Date(Date.now() + 5.5 * 3600000 - 3 * 3600000).toISOString().slice(0, 10); }; // the "night" rolls over at 3 AM
  var clock = function (t) { var h = +t.slice(0, 2); return (h % 12 || 12) + ":" + t.slice(3) + (h >= 12 ? " PM" : " AM"); };
  var nice = function (d) { return new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); };
  var sortKey = function (b) { return b.date + (b.time < "05" ? "z" : "a") + b.time; };
  function toast(m) { $("#toast").textContent = m; clearTimeout(toast.t); toast.t = setTimeout(function () { $("#toast").textContent = ""; }, 3500); }
  function call(route, body) {
    if (demo) return Promise.resolve(demoCall(route, body));
    return fetch("/api/" + route, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().then(function (j) { if (r.status === 401 && route !== "login") { signOut(); } if (!r.ok) { var e = new Error(j.error); e.setup = j.setup; throw e; } return j; }); });
  }
  function demoCall(route, body) {
    if (route === "bookings") return { bookings: bookings };
    if (route === "status") { bookings = bookings.filter(function (b) { return !(b.ref === body.ref && body.status === "delete"); }).map(function (b) { return b.ref === body.ref ? Object.assign({}, b, { status: body.status }) : b; }); return { ok: true }; }
    if (route === "save") return body;
    return state;
  }
  function signOut() { token = ""; demo = false; clearInterval(timer); try { sessionStorage.removeItem("v7t"); } catch (e) {} $("#app").hidden = true; $("#login").hidden = false; }
  $("#out").onclick = signOut;
  $("#lf").onsubmit = function (e) {
    e.preventDefault(); $("#lerr").textContent = "";
    call("login", { password: $("#pw").value }).then(function (r) { token = r.token; try { sessionStorage.setItem("v7t", token); } catch (x) {} $("#pw").value = ""; open(); }).catch(function (x) { $("#lerr").textContent = x.message || "Could not reach the server."; });
  };
  $("#demo").onclick = function () {
    demo = true; var d = today();
    bookings = [
      { ref: "V7-DEMO01", name: "Sample guest A", phone: "9000000001", date: d, time: "20:00", guests: 4, area: "Rooftop", occasion: "Birthday", note: "Bringing a cake", status: "new", round: [{ name: "Peri peri wings", qty: 2 }, { name: "Margherita", qty: 1 }] },
      { ref: "V7-DEMO02", name: "Sample guest B", phone: "9000000002", date: d, time: "21:30", guests: 15, area: "Near the dance floor", occasion: "Office party", note: "", status: "confirmed", round: [{ name: "French fries, cheese", qty: 4 }, { name: "Murg dum biryani", qty: 5 }] },
      { ref: "V7-DEMO03", name: "Sample guest C", phone: "9000000003", date: d, time: "19:00", guests: 2, area: "Indoors", occasion: "", note: "", status: "seated", round: [] }
    ]; open();
  };
  function open() {
    $("#login").hidden = true; $("#app").hidden = false; $("#day").value = today(); $("#warn").hidden = true;
    if (demo) { $("#warn").hidden = false; $("#warn").textContent = "Demo. These bookings are samples and nothing you change here is saved."; }
    call("state").then(function (s) { state = Object.assign({ soldOut: [], prices: {}, banner: "", events: [] }, s); paintMenu(); paintSite(); }).catch(function (e) { toast(e.message); });
    load(); clearInterval(timer); timer = setInterval(load, 30000);
  }
  function load() {
    call("bookings").then(function (r) { bookings = r.bookings; paint(); }).catch(function (e) { if (e.setup) { $("#warn").hidden = false; $("#warn").textContent = e.message + " Until then bookings arrive on WhatsApp."; clearInterval(timer); } paint(); });
  }
  function paint() {
    var day = $("#day").value, L = bookings.filter(function (b) { return allDays ? b.date >= today() : b.date === day; }).sort(function (a, b) { return sortKey(a) < sortKey(b) ? -1 : 1; });
    var act = L.filter(function (b) { return b.status !== "cancelled" && b.status !== "no-show"; });
    var fresh = bookings.filter(function (b) { return b.status === "new" && b.date >= today(); }).length;
    $("#newn").textContent = fresh || ""; document.title = (fresh ? "(" + fresh + ") " : "") + "Vintage 7 staff";
    $("#sum").textContent = act.length + (act.length === 1 ? " table, " : " tables, ") + act.reduce(function (a, b) { return a + b.guests; }, 0) + " guests";
    $("#cards").innerHTML = L.map(function (b) {
      var msg = "Hi " + b.name + ", your table for " + b.guests + " at Vintage 7 is confirmed for " + nice(b.date) + ", " + clock(b.time) + ". Ref " + b.ref + ". See you on the rooftop.";
      var btn = function (s, t, m) { return '<button data-r="' + b.ref + '" data-s="' + s + '"' + (m ? ' class="main"' : "") + ">" + t + "</button>"; };
      return '<article class="bk ' + b.status + '"><div class="tm">' + clock(b.time) + "<small>" + nice(b.date) + "</small></div><div><p><strong>" + esc(b.name) + ", " + b.guests + " guests</strong> (" + b.status + ')</p><p><a href="tel:+91' + b.phone + '">' + b.phone + "</a>, " + esc(b.area.toLowerCase()) + (b.occasion ? ", " + esc(b.occasion.toLowerCase()) : "") + "</p>" + (b.note ? "<p>Note: " + esc(b.note) + "</p>" : "") + (b.round && b.round.length ? "<p>Pre-picked: " + b.round.map(function (r) { return r.qty + " × " + esc(r.name); }).join(", ") + "</p>" : "") + "<p>" + b.ref + '</p></div><div class="act">' +
        (b.status === "new" ? btn("confirmed", "Confirm", 1) : "") + (b.status === "confirmed" ? '<a class="main" target="_blank" rel="noopener" href="https://wa.me/91' + b.phone + "?text=" + encodeURIComponent(msg) + '">WhatsApp guest</a>' + btn("seated", "Seated") + btn("no-show", "No-show") : "") +
        (b.status === "new" || b.status === "confirmed" ? btn("cancelled", "Cancel") : btn("delete", "Delete")) + "</div></article>";
    }).join("") || "<p>No bookings for this night yet.</p>";
  }
  $("#cards").onclick = function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.s === "delete" && !confirm("Delete this booking for good?")) return;
    call("status", { ref: b.dataset.r, status: b.dataset.s }).then(function () { toast(b.dataset.s === "delete" ? "Booking deleted" : "Marked " + b.dataset.s); load(); }).catch(function (x) { toast(x.message); });
  };
  $("#day").onchange = function () { allDays = false; $("#alldays").setAttribute("aria-pressed", false); paint(); };
  $("#alldays").onclick = function () { allDays = !allDays; this.setAttribute("aria-pressed", allDays); paint(); };
  $$("header nav button").forEach(function (b) { b.onclick = function () { $$("header nav button").forEach(function (x) { x.setAttribute("aria-selected", x === b); $("#t-" + x.dataset.t).hidden = x !== b; }); }; });

  function paintMenu() {
    var q = $("#mq").value.toLowerCase(), chk = $("#onlycheck").checked;
    $("#mlist").innerHTML = MENU.food.concat(MENU.bar).map(function (c) {
      var it = c.items.filter(function (i) { return (!q || (i.name + c.name).toLowerCase().indexOf(q) >= 0) && (!chk || i.check); });
      return it.length ? "<h2>" + c.name + "</h2>" + it.map(function (i) {
        return '<div class="mr"><input type="checkbox" class="sw" data-i="' + i.id + '" aria-label="' + esc(i.name) + ' available"' + (state.soldOut.indexOf(i.id) < 0 ? " checked" : "") + "><span>" + esc(i.name) + (i.check ? '<span class="flag">confirm</span>' : "") + '</span><span class="ps">' + i.prices.map(function (p, k) { return "<label>" + (p[0] || "Price") + ' <input type="number" min="1" data-p="' + i.id + ":" + k + '" data-d="' + p[1] + '" value="' + (state.prices[i.id + ":" + k] || p[1]) + '"></label>'; }).join("") + "</span></div>";
      }).join("") : "";
    }).join("") || "<p>No dish matches that.</p>";
  }
  $("#mq").oninput = paintMenu; $("#onlycheck").onchange = paintMenu;
  $("#mlist").addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.i) { state.soldOut = state.soldOut.filter(function (x) { return x !== t.dataset.i; }); if (!t.checked) state.soldOut.push(t.dataset.i); }
    if (t.dataset.p) { if (+t.value > 0 && +t.value !== +t.dataset.d) state.prices[t.dataset.p] = +t.value; else delete state.prices[t.dataset.p]; }
  });
  function paintSite() {
    $("#ban").value = state.banner;
    $("#evs").innerHTML = state.events.map(function (e, n) { return '<div class="evr" data-n="' + n + '"><label>Date <input type="date" data-f="date" value="' + esc(e.date) + '"></label><label>Title <input data-f="title" maxlength="60" value="' + esc(e.title) + '"></label><label>Details <input data-f="detail" maxlength="140" value="' + esc(e.detail) + '"></label><button class="chip" data-x="' + n + '">Remove</button></div>'; }).join("") || "<p>No events listed. The site hides the section until you add one.</p>";
  }
  $("#ban").oninput = function () { state.banner = this.value; };
  $("#addev").onclick = function () { state.events.push({ date: today(), title: "", detail: "" }); paintSite(); };
  $("#evs").addEventListener("input", function (e) { var r = e.target.closest(".evr"); if (r) state.events[+r.dataset.n][e.target.dataset.f] = e.target.value; });
  $("#evs").addEventListener("click", function (e) { if (e.target.dataset.x) { state.events.splice(+e.target.dataset.x, 1); paintSite(); } });
  $$(".save").forEach(function (b) { b.onclick = function () {
    var bad = state.events.filter(function (e) { return !e.date || !e.title.trim(); }).length;
    if (bad) return toast("Every event needs a date and a title.");
    call("save", { soldOut: state.soldOut, prices: state.prices, banner: state.banner, events: state.events }).then(function () { toast(demo ? "Demo only, not saved" : "Saved. Live on the site now."); }).catch(function (x) { toast(x.message); });
  }; });
  if (token) open();
})();
