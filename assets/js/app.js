const CONFIG = {
  displayName: "Mon pseudo",
  username: "@monpseudo",
  bio: "Des stories, des souvenirs et de bonnes vibes ✨",
  snapchatUrl: "https://www.snapchat.com/"
};

const $ = (s) => document.querySelector(s);
const number = (v) => v == null ? "—" : new Intl.NumberFormat("fr-FR").format(v);
const compact = (v) => v == null ? "—" : new Intl.NumberFormat("fr-FR",{notation:"compact",maximumFractionDigits:1}).format(v);

$("#profile-name").textContent = CONFIG.displayName;
$("#profile-handle").textContent = CONFIG.username;
$("#profile-bio").textContent = CONFIG.bio;
$("#avatar-letter").textContent = (CONFIG.displayName.trim()[0] || "S").toUpperCase();
$("#footer-name").textContent = CONFIG.displayName.toUpperCase();
$("#year").textContent = new Date().getFullYear();
$("#snap-link").href = CONFIG.snapchatUrl;
$("#snap-link-bottom").href = CONFIG.snapchatUrl;

function renderStats(data) {
  document.querySelectorAll('[data-stat="subscriberCount"]').forEach(el => el.textContent = number(data.subscriberCount));
  document.querySelectorAll('[data-stat="storiesCount"]').forEach(el => el.textContent = number(data.storiesCount));
  document.querySelectorAll('[data-stat="averageViews"]').forEach(el => el.textContent = compact(data.averageViews));
  const synced = data.updatedAt ? new Date(data.updatedAt) : null;
  $("#last-sync").textContent = synced && !Number.isNaN(synced.getTime())
    ? synced.toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})
    : "—";
  const ok = data.status === "connected" && synced;
  $("#data-status").textContent = ok ? "Source officielle synchronisée" : (data.message || "En attente d’une connexion officielle");
  $("#sync-label").textContent = ok ? "DONNÉES SYNCHRONISÉES" : "STATISTIQUES EN ATTENTE";
  $("#sync-label").previousElementSibling.style.background = ok ? "#7cf2b0" : "#ffcb54";
  drawHistory(Array.isArray(data.history) ? data.history : []);
}

function drawHistory(history) {
  const canvas = $("#history-chart"), empty = $("#history-empty");
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1, rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, rect.width*dpr); canvas.height = Math.max(1, rect.height*dpr);
  ctx.scale(dpr,dpr); ctx.clearRect(0,0,rect.width,rect.height);
  if (history.length < 2) { empty.hidden = false; return; }
  empty.hidden = true;
  const vals = history.map(x => Number(x.subscriberCount)).filter(Number.isFinite);
  if (vals.length < 2) { empty.hidden = false; return; }
  const min = Math.min(...vals), max = Math.max(...vals), range = Math.max(1,max-min);
  const pad = 18, w = rect.width-pad*2, h = rect.height-pad*2;
  const pts = vals.map((v,i)=>({x:pad+(i/(vals.length-1))*w,y:pad+h-((v-min)/range)*h}));
  ctx.strokeStyle = "rgba(255,255,255,.09)"; ctx.lineWidth=1;
  for(let i=0;i<4;i++){const y=pad+(h/3)*i;ctx.beginPath();ctx.moveTo(pad,y);ctx.lineTo(rect.width-pad,y);ctx.stroke();}
  const grad=ctx.createLinearGradient(0,pad,0,rect.height);grad.addColorStop(0,"rgba(255,223,54,.25)");grad.addColorStop(1,"rgba(255,223,54,0)");
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(pts.at(-1).x,pad+h);ctx.lineTo(pts[0].x,pad+h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
  ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#ffdf36";ctx.lineWidth=2.5;ctx.lineJoin="round";ctx.stroke();
  pts.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,3,0,Math.PI*2);ctx.fillStyle="#ffdf36";ctx.fill();});
}

async function loadStats() {
  try {
    const response = await fetch(`data/stats.json?t=${Date.now()}`, {cache:"no-store"});
    if (!response.ok) throw new Error("Fichier de statistiques indisponible");
    renderStats(await response.json());
  } catch (error) {
    renderStats({status:"unavailable",message:"Données indisponibles pour le moment."});
  }
}
loadStats();
window.addEventListener("resize", () => loadStats());

const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if(entry.isIntersecting){entry.target.classList.add("visible");revealObserver.unobserve(entry.target);}
}),{threshold:.12});
document.querySelectorAll(".reveal").forEach(el=>revealObserver.observe(el));