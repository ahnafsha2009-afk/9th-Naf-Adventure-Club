/* ===== TICKETS PAGE: every Verified registration gets a ticket (same layout as the email). Open / Print / Download ===== */
const TF = '"Arial","Helvetica",sans-serif';
let tkSig = "";
const logoImg = new Image();   // = the ticket template picture (images/ticket-template.png)
logoImg.onload = () => { tkSig = ""; renderTickets(); };
logoImg.src = "images/ticket-template.png";

function fit(c, s, w, z, wt) { do { c.font = wt + " " + z + "px " + TF; z -= 2; } while (c.measureText(s).width > w && z > 14); }

// Writes the person's details on top of the template (positions measured from the 2576px-wide original)
function drawTicket(cv, r) {
  const W = 1600, k = W / 2576, c = cv.getContext("2d");
  const H = logoImg.naturalWidth ? Math.round(W * logoImg.naturalHeight / logoImg.naturalWidth) : 900;
  cv.width = W; cv.height = H;
  if (logoImg.naturalWidth) c.drawImage(logoImg, 0, 0, W, H); else { c.fillStyle = "#2e0014"; c.fillRect(0, 0, W, H); }
  c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = "#111";
  [[535, 607, r.name || me.name], [705, 778, r.inst || me.inst], [873, 946, r.segment], [1043, 1116, r.regId]].forEach(x => {
    const v = String(x[2] || "").toUpperCase();
    c.fillStyle = "#efa0a6"; c.fillRect(800 * k, x[0] * k, 1510 * k, 134 * k); c.fillStyle = "#111";   // clears the sample text in the template
    fit(c, v, 1420 * k, 72 * k, "400"); c.fillText(v, 832 * k, x[1] * k);
  });
}

function renderTickets() {
  const box = $("#tgrid"); if (!box) return;
  const sig = JSON.stringify([me && me.email, mine, logoImg.complete]);
  if (sig === tkSig) return; tkSig = sig;
  if (!me) { box.innerHTML = '<div class="mut">Please log in to see your tickets.</div><button class="btn" id="tkl" style="margin-top:12px">Login / Sign up</button>'; return; }
  const ok = mine.filter(r => r.status === "Verified"), wait = mine.filter(r => r.status !== "Verified" && r.status !== "Rejected");
  box.innerHTML = (wait.length ? `<div class="note">⏳ Waiting for admin verification: ${wait.map(r => esc(r.segment) + " (" + esc(r.regId) + ")").join(", ")}</div>` : "")
    + (ok.length ? ok.map(r => `<div class="tcard"><canvas data-id="${esc(r.regId)}"></canvas><div class="tkb">
        <button class="btn o" data-tk="open" data-id="${esc(r.regId)}">🔍 Open</button>
        <button class="btn" data-tk="print" data-id="${esc(r.regId)}">🖨 Print</button>
        <button class="btn o" data-tk="dl" data-id="${esc(r.regId)}">⬇ Download</button></div></div>`).join("")
      : '<div class="mut" style="margin-top:12px">No verified tickets yet. Your ticket appears here after the admin verifies your payment.</div>');
  ok.forEach(r => drawTicket(box.querySelector(`canvas[data-id="${r.regId}"]`), r));
}

$("#tgrid").onclick = e => {
  if (e.target.closest("#tkl")) { openAuth("login"); return; }
  const b = e.target.closest("[data-tk]"); if (!b) return;
  const id = b.dataset.id, cv = $(`canvas[data-id="${id}"]`); if (!cv) return;
  const url = cv.toDataURL("image/png");
  if (b.dataset.tk === "dl") { const a = document.createElement("a"); a.href = url; a.download = "NAF-Ticket-" + id + ".png"; a.click(); return; }
  const w = window.open("", "_blank"); if (!w) { toast("Please allow popups to open the ticket"); return; }
  w.document.write(`<!doctype html><title>NAF Ticket ${esc(id)}</title><style>@page{size:landscape;margin:0}html,body{margin:0;background:#1a000b}body{display:flex;flex-direction:column;align-items:center;min-height:100vh}img{width:100%;max-width:1100px;display:block}.b{margin:14px;padding:10px 26px;border:0;border-radius:99px;background:#ffd3a3;font:700 16px sans-serif;cursor:pointer}@media print{.b{display:none}body{background:#2e0014;min-height:0}img{width:auto;max-width:100%;max-height:100vh;margin:0 auto}}</style><img src="${url}"><button class="b" onclick="print()">🖨 Print</button>${b.dataset.tk === "print" ? "<script>onload=function(){setTimeout(print,300)}<\/script>" : ""}`);
  w.document.close();
};

// app.js only knows #home and #segments, so this shows the #tickets page itself
function showTk() { if (location.hash === "#tickets") document.querySelectorAll(".pg").forEach(p => p.classList.toggle("on", p.id === "p-tickets")); renderTickets(); }
addEventListener("hashchange", showTk); showTk();
setInterval(renderTickets, 1500);   // redraws only when login/registration data changes
renderTickets();
