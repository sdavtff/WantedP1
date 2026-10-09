/* ===== Configuração ===== */
const CONFIG = {
  communityName: "Wanted P1",
  logoUrl: "logo.png",
  discordUrl: "https://discord.gg/U636cPPFhk",
  suggestionEndpoint: "" // URL do backend de sugestões, quando existir
};

const PAGES = [
  ["index.html", "Início"],
  ["servidor.html", "O servidor"],
  ["loja.html", "Loja"],
  [CONFIG.discordUrl, "Discord"]
];
const current = document.body.dataset.page;
const logo = (cls) => `<span class="${cls}"><img src="${CONFIG.logoUrl}" alt="Logo ${CONFIG.communityName}"></span>`;
const links = PAGES.map(([h, l]) => `<li><a href="${h}"${h === current ? ' aria-current="page"' : ""}${h.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${l}</a></li>`).join("");

/* Cabeçalho */
const header = document.getElementById("site-header");
if (header) header.innerHTML = `
  <div class="wrap nav" id="nav">
    <a href="index.html" class="logo" aria-label="Início">${logo("logo-mark")}<span class="logo-name">${CONFIG.communityName}</span></a>
    <ul id="menu">${links}</ul>
    <div class="account" id="account"><a href="login.html" class="btn btn-red cta">Entrar com Roblox</a></div>
    <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
  </div>`;

/* Rodapé */
const footer = document.getElementById("site-footer");
if (footer) footer.innerHTML = `
  <div class="wrap">
    <div class="foot">
      <div class="stack" style="gap:12px">
        <a href="index.html" class="logo">${logo("logo-mark")}<span class="logo-name">${CONFIG.communityName}</span></a>
        <p class="note">Servidor de Roblox com mapa inspirado no GTA V. Lançamento previsto para o final de outubro.</p>
        <a class="btn btn-ghost" style="justify-self:start" href="${CONFIG.discordUrl}" target="_blank" rel="noopener">Entrar no Discord</a>
      </div>
      <div><h4>Navegação</h4><ul>${PAGES.map(([h, l]) => `<li><a href="${h}"${h.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${l}</a></li>`).join("")}</ul></div>
      <div><h4>Legal</h4><ul>
        <li><a href="#privacidade">Política de privacidade</a></li>
        <li><a href="#termos">Termos de uso</a></li>
      </ul></div>
    </div>
    <div class="doc" id="privacidade"><strong>Política de privacidade:</strong> o documento completo será publicado antes da ativação de contas e do envio de sugestões. Hoje este site não coleta nem armazena dados.</div>
    <div class="doc" id="termos"><strong>Termos de uso:</strong> o documento completo será publicado junto com o lançamento da plataforma.</div>
    <div class="legal">
      <span>© ${new Date().getFullYear()} ${CONFIG.communityName}.</span>
      <span>Roblox e GTA V são marcas de seus respectivos proprietários. A Wanted P1 é um projeto independente, sem ligação oficial com a Roblox Corporation ou a Rockstar Games.</span>
    </div>
  </div>`;

document.querySelectorAll("[data-logo]").forEach(e => { e.innerHTML = `<img src="${CONFIG.logoUrl}" alt="Logo ${CONFIG.communityName}">`; });
document.querySelectorAll("[data-discord]").forEach(a => { a.href = CONFIG.discordUrl; a.target = "_blank"; a.rel = "noopener"; });

/* Conta do jogador */
async function refreshUser() {
  const box = document.getElementById("account");
  if (!box) return;
  let user = null;
  try {
    const r = await fetch("api/auth/me.php", { credentials: "same-origin", cache: "no-store" });
    if (r.ok && (r.headers.get("content-type") || "").includes("json")) user = (await r.json()).user;
  } catch { /* servidor indisponível: continua mostrando "Entrar" */ }
  if (!user) {
    box.innerHTML = `<a href="login.html" class="btn btn-red cta">Entrar com Roblox</a>`;
    return;
  }
  const safe = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const avatar = user.avatar ? `<img src="${safe(user.avatar)}" alt="">` : `<span>${safe(user.displayName[0] || "?")}</span>`;
  box.innerHTML = `
    <button class="user-btn" id="userBtn" aria-expanded="false" aria-haspopup="true">
      <span class="user-av">${avatar}</span><span class="user-name">${safe(user.displayName)}</span>
    </button>
    <div class="user-menu" id="userMenu" hidden>
      <p><strong>${safe(user.displayName)}</strong><br><span>@${safe(user.name)}</span></p>
      <button class="btn btn-ghost" id="logoutBtn" type="button">Sair</button>
    </div>`;
  const ub = document.getElementById("userBtn"), um = document.getElementById("userMenu");
  ub.addEventListener("click", () => { um.hidden = !um.hidden; ub.setAttribute("aria-expanded", !um.hidden); });
  document.getElementById("logoutBtn").addEventListener("click", async () => {
    try { await fetch("api/auth/logout.php", { method: "POST", credentials: "same-origin" }); } catch {}
    refreshUser();
  });
}
window.WP1 = { refreshUser };
refreshUser();

/* Menu mobile */
const nav = document.getElementById("nav"), mb = document.getElementById("menuBtn");
if (mb) mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });

/* Formulário de sugestões */
const f = document.getElementById("form");
if (f) {
  const msg = document.getElementById("f-msg"), st = document.getElementById("status"), btn = document.getElementById("send");
  msg.addEventListener("input", () => document.getElementById("count").textContent = msg.value.length + " / 800");
  const clean = s => s.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
  const setErr = (id, t) => { const e = document.getElementById(id); e.textContent = t || ""; e.hidden = !t; };
  const show = (k, t) => { st.className = "status " + k; st.textContent = t; st.hidden = false; };
  let last = 0;
  f.addEventListener("submit", async ev => {
    ev.preventDefault(); st.hidden = true;
    const nome = clean(document.getElementById("f-nome").value);
    const cat = document.getElementById("f-cat").value;
    const sug = clean(msg.value);
    let ok = true;
    setErr("e-nome", nome.length < 2 ? "Informe um nome ou apelido com pelo menos 2 caracteres." : ""); ok &&= nome.length >= 2;
    setErr("e-cat", !cat ? "Escolha uma categoria." : ""); ok &&= !!cat;
    setErr("e-msg", sug.length < 10 ? "Escreva a sugestão com pelo menos 10 caracteres." : ""); ok &&= sug.length >= 10;
    if (!ok) return;
    if (document.getElementById("f-site").value) return; // honeypot anti-spam
    if (Date.now() - last < 15000) return show("bad", "Aguarde alguns segundos antes de enviar outra sugestão.");
    if (!CONFIG.suggestionEndpoint) {
      return show("warn", "Sugestão validada, mas ainda não foi enviada: o recebimento de sugestões está pendente de integração com o servidor. Enquanto isso, você pode compartilhar a ideia no Discord da comunidade.");
    }
    btn.disabled = true; btn.textContent = "Enviando…";
    try {
      const r = await fetch(CONFIG.suggestionEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nome, categoria: cat, sugestao: sug }) });
      if (!r.ok) throw new Error();
      last = Date.now(); f.reset(); msg.dispatchEvent(new Event("input"));
      show("warn", "Sugestão recebida. Obrigado!");
    } catch { show("bad", "Não foi possível enviar agora. Verifique sua conexão e tente novamente."); }
    finally { btn.disabled = false; btn.textContent = "Enviar sugestão"; }
  });
}
