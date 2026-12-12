const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const Store = {
  get(){ try { return JSON.parse(localStorage.getItem("naf_session")); } catch(e){ return null; } },
  set(v){ try { v ? localStorage.setItem("naf_session", JSON.stringify(v)) : localStorage.removeItem("naf_session"); } catch(e){} }
};
let me = Store.get(), mine = [], tab = "indoor", mode = "login", curSeg = null, pay = "bkash", ac;

/* ===== API (Google Apps Script -> Google Sheet) ===== */
async function api(action, data) {
  const body = { action, ...(me ? { email: me.email, token: me.token } : {}), ...data };
  try {
    const r = await fetch(CONFIG.API_URL, { method: "POST", body: JSON.stringify(body) });
    return await r.json();
  } catch (e) { return { ok: false, error: "Network error. Please try again." }; }
}
const track = ev => { if (CONFIG.API_URL.startsWith("http")) api("track", { event: ev }); };

/* ===== SOUND (generated, no files needed) ===== */
function tone(f, t, d, v, type) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(v, ac.currentTime + t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t + d);
  o.connect(g).connect(ac.destination); o.start(ac.currentTime + t); o.stop(ac.currentTime + t + d + 0.05);
}
function snd(k) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    if (k === "ok") [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.7, 0.35, "triangle"));
    else if (k === "err") { tone(220, 0, 0.5, 0.3, "sawtooth"); tone(165, 0.15, 0.6, 0.3, "sawtooth"); }
    else { tone(784, 0, 0.6, 0.35, "triangle"); tone(1175, 0.09, 0.8, 0.3); }
  } catch (e) {}
}
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); setTimeout(() => t.classList.remove("on"), 2800); }

/* ===== CLICK SOUND + CLICK TRACKING (every click is logged to the Sheet) ===== */
document.addEventListener("click", e => {
  const el = e.target.closest("button,a,.tab,label"); if (!el) return;
  snd("click");
  track(el.dataset.t || "click:" + (el.textContent || "").trim().slice(0, 30));
}, true);

/* ===== PAGES (hash routing: #home, #segments) ===== */
function route() {
  let h = location.hash.slice(1); if (!["home", "segments"].includes(h)) h = "home";
  document.querySelectorAll(".pg").forEach(p => p.classList.toggle("on", p.id === "p-" + h));
  track("page:" + h);
}
addEventListener("hashchange", () => { route(); scrollTo(0, 0); });
document.querySelector(".brand").addEventListener("click", () => scrollTo(0, 0));

/* ===== COUNTDOWN ===== */
function tick() {
  const s = Math.max(0, Math.floor((new Date(CONFIG.EVENT_DATE) - new Date()) / 1000));
  const v = [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s % 86400 / 3600)], ["Mins", Math.floor(s % 3600 / 60)], ["Secs", s % 60]];
  $("#cd").innerHTML = v.map(x => `<div><b>${x[1]}</b><i>${x[0]}</i></div>`).join("");
}
tick(); setInterval(tick, 1000);

/* ===== SEGMENTS ===== */
const label = st => st === "Verified" ? "✅ Verified" : st === "Rejected" ? "❌ Rejected" : "⏳ Admin processing";
const regOf = name => mine.find(r => r.segment === name);
function render() {
  $("#grid").innerHTML = CONFIG.SEGMENTS[tab].map((s, i) => {
    const r = regOf(s[0]);
    return `<div class="card"><div class="e">${s[1]}</div><h3>${esc(s[0])}</h3><div class="n">#${tab.toUpperCase()}</div>
      <div class="pr grad">৳${s[2]}</div>
      <button class="btn ${r ? (r.status === "Verified" ? "ver" : "on") : ""}" data-t="segment:${esc(s[0])}" data-k="${tab}" data-i="${i}">${r ? label(r.status) : "Register"}</button>${r && r.up ? `<button class="btn o" style="margin-top:8px" data-t="upload:${esc(s[0])}" data-up="${esc(r.regId)}">📤 Upload files</button>` : ""}</div>`;
  }).join("");
  $("#login").style.display = me ? "none" : ""; $("#logout").style.display = me ? "" : "none"; $("#my").style.display = me ? "" : "none";
}
document.querySelectorAll(".tab").forEach(b => b.onclick = () => {
  tab = b.dataset.k; document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x === b)); render();
});
$("#grid").onclick = e => {
  const up = e.target.closest("[data-up]"); if (up) { openUp(up.dataset.up); return; }
  const b = e.target.closest("[data-i]"); if (!b) return;
  if (!me) { openAuth("login"); toast("Please log in to register"); return; }  // LOGIN IS REQUIRED
  const s = CONFIG.SEGMENTS[b.dataset.k][+b.dataset.i];
  if (regOf(s[0])) { toast("You already registered for " + s[0]); return; }
  openReg(s);
};

/* ===== REGISTRATION FORM ===== */
function setPay(k) {
  pay = k; document.querySelectorAll("#pm [data-p]").forEach(b => b.classList.toggle("on", b.dataset.p === k));
  $("#rm").textContent = CONFIG.PAYMENTS[k].label; $("#rnum").textContent = CONFIG.PAYMENTS[k].number;
}
$("#pm").onclick = e => { const b = e.target.closest("[data-p]"); if (b) setPay(b.dataset.p); };
function openReg(s) {
  curSeg = s; $("#rt").textContent = "Register: " + s[0];
  $("#rn").value = me.name || ""; $("#ri").value = me.inst || ""; $("#rp").value = me.phone || ""; $("#re").value = me.email;
  $("#rw").value = ""; $("#rx").value = ""; $("#rer").textContent = "";
  $("#rfee").textContent = "(৳" + s[2] + ")"; setPay("bkash");
  $("#reg").classList.add("on");
}
$("#rf").onsubmit = async e => {
  e.preventDefault(); const btn = $("#rs"); btn.disabled = true; btn.textContent = "Submitting...";
  const r = await api("register", { segment: curSeg[0], price: curSeg[2], name: $("#rn").value, inst: $("#ri").value, phone: $("#rp").value, whatsapp: $("#rw").value, trx: $("#rx").value, payMethod: CONFIG.PAYMENTS[pay].label });
  btn.disabled = false; btn.textContent = "Submit registration";
  if (!r.ok) { if (r.error === "auth") logout(); $("#rer").textContent = r.error; snd("err"); return; }
  mine.push({ segment: curSeg[0], price: curSeg[2], status: "Pending", regId: r.regId, up: false });
  $("#reg").classList.remove("on"); snd("ok"); toast("Registered! ID " + r.regId + ". Your request is being processed by the admin."); render();
};

/* ===== MY REGISTRATIONS ===== */
$("#my").onclick = () => {
  $("#list").innerHTML = mine.length
    ? mine.map(r => `<div class="row"><span>${esc(r.segment)} <small class="mut">${esc(r.regId || "")}</small></span><span class="${r.status === "Verified" ? "ok" : ""}">৳${esc(r.price)} · ${label(r.status)}${r.up ? ` <button class="btn o" data-up="${esc(r.regId)}" style="padding:3px 12px">📤 Upload</button>` : ""}</span></div>`).join("")
    : '<div class="mut">No registrations yet.</div>';
  $("#dash").classList.add("on");
};

$("#list").onclick = e => { const b = e.target.closest("[data-up]"); if (b) { $("#dash").classList.remove("on"); openUp(b.dataset.up); } };

/* ===== FILE UPLOAD (verified users -> straight to Google Drive, any size) ===== */
let upReg = "";
function openUp(id) { upReg = id; $("#ul").innerHTML = ""; $("#up").classList.add("on"); }
$("#uf").onchange = async e => { for (const f of e.target.files) await sendFile(f); e.target.value = ""; };
async function sendFile(f) {
  const row = document.createElement("div"); row.className = "row";
  row.innerHTML = `<span>${esc(f.name)}</span><span class="mut">Preparing...</span>`; $("#ul").appendChild(row);
  const st = row.lastChild, mime = f.type || "application/octet-stream";
  const r = await api("uploadInit", { regId: upReg, name: f.name, mime, origin: location.origin });
  if (!r.ok) { st.textContent = "❌ " + r.error; snd("err"); return; }
  await new Promise(done => {
    const x = new XMLHttpRequest(); x.open("PUT", r.url); x.setRequestHeader("Content-Type", mime);
    x.upload.onprogress = ev => { if (ev.lengthComputable) st.textContent = Math.round(ev.loaded / ev.total * 100) + "%"; };
    x.onload = () => {
      if (x.status < 300) {
        let id = ""; try { id = JSON.parse(x.responseText).id; } catch (e) {}
        st.textContent = "✅ Uploaded"; snd("ok"); api("uploadDone", { regId: upReg, fileName: f.name, size: f.size, fileId: id });
      } else st.textContent = "❌ Failed";
      done();
    };
    x.onerror = () => { st.textContent = "❌ Failed (network)"; done(); };
    x.send(f);
  });
}

/* ===== LOGIN / SIGN UP ===== */
function openAuth(m) {
  mode = m; const s = m === "signup";
  $("#su").style.display = s ? "" : "none"; $("#at").textContent = s ? "Join NAF 2027" : "Welcome back";
  $("#sb").textContent = s ? "Create account" : "Login"; $("#er").textContent = "";
  $("#swt").innerHTML = s ? 'Already have an account? <a id="sw">Login</a>' : 'New here? <a id="sw">Sign up</a>';
  $("#sw").onclick = () => openAuth(s ? "login" : "signup"); $("#auth").classList.add("on");
}
$("#login").onclick = () => openAuth("login");
$("#f").onsubmit = async e => {
  e.preventDefault(); const btn = $("#sb"); btn.disabled = true;
  const r = await api(mode, { email: $("#em").value.trim().toLowerCase(), password: $("#pw").value, name: $("#nm").value, inst: $("#in").value, phone: $("#ph").value });
  btn.disabled = false;
  if (!r.ok) { $("#er").textContent = r.error; snd("err"); return; }
  me = { ...r.user, token: r.token }; Store.set(me);
  $("#auth").classList.remove("on"); $("#f").reset(); snd("ok"); toast("Welcome, " + (me.name || "").split(" ")[0] + "! 🎉");
  loadMine();
};
function logout() { me = null; mine = []; Store.set(null); render(); }
$("#logout").onclick = () => { logout(); toast("Logged out"); };
async function loadMine() {
  if (me) { const r = await api("mine"); if (r.ok) mine = r.list; else if (r.error === "auth") logout(); }
  render();
}

/* ===== MODAL CLOSE ===== */
document.querySelectorAll("[data-close]").forEach(b => b.onclick = () => b.closest(".ov").classList.remove("on"));
document.querySelectorAll(".ov").forEach(o => o.addEventListener("mousedown", e => { if (e.target === o) o.classList.remove("on"); }));

route(); render(); loadMine();
// Refresh status every 15s so the green tick appears soon after the admin verifies
setInterval(() => { if (me && !document.hidden && CONFIG.API_URL.startsWith("http")) loadMine(); }, 15000);
