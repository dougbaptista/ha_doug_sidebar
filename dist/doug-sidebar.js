// Doug Sidebar: gaveta extra na borda da tela, em todos os painéis do Home Assistant.
// - Abre por clique ou ao passar o mouse; fecha sozinha depois de N segundos (ou nunca).
// - Mostra os painéis que você escolher (ordem e atalhos extras ficam salvos neste aparelho).
// - Convive com a barra lateral nativa: nada dela é escondido.
// Instalar: copiar para /config/www/ e registrar em lovelace > resources: /local/doug-sidebar.js?v=1 (module).
// Configuração: engrenagem dentro da gaveta. Fica no localStorage ("doug-sidebar"), por aparelho.

const CHAVE = "doug-sidebar";
const PADRAO = { abrir: "clique", ocultar: 5, lado: "esquerda", itens: null, extras: [], secoes: [] };
// itens: lista de {id, visivel, secao} na ordem escolhida (null = todos os painéis do HA, na ordem dele).
// secoes: grupos de atalhos estilo Slack: {id, titulo, fechada}. secao "" = sem seção (aparece no topo).
// extras: atalhos manuais {id, titulo, caminho, icone}.

// A configuração é de cada usuário do Home Assistant: fica guardada no perfil dele (vale em todos os aparelhos dele)
// e em cache no navegador. Um usuário não enxerga nem altera a gaveta do outro.
const hass = () => document.querySelector("home-assistant")?.hass;
const CHAVE_HA = "doug_sidebar";
const chaveLocal = () => `${CHAVE}-${hass()?.user?.id || "anonimo"}`;
const ler = () => {
  try {
    let bruto = localStorage.getItem(chaveLocal());
    if (!bruto && localStorage.getItem(CHAVE)) { bruto = localStorage.getItem(CHAVE); localStorage.removeItem(CHAVE); } // adota a gaveta antiga (por aparelho) uma única vez
    return { ...PADRAO, ...JSON.parse(bruto || "{}") };
  } catch { return { ...PADRAO }; }
};
const gravar = (c) => {
  localStorage.setItem(chaveLocal(), JSON.stringify(c));
  hass()?.callWS({ type: "frontend/set_user_data", key: CHAVE_HA, value: c }).catch(() => {});
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif); }
.zona { position: fixed; top: 0; bottom: 0; right: 0; left: var(--off, 0px); overflow: hidden; pointer-events: none; z-index: 9998; }
.dir .zona { left: 0; }
.aba, .fundo, .gaveta { pointer-events: auto; }
.aba { position: absolute; top: 50%; transform: translateY(-50%); z-index: 2; width: 22px; height: 72px; display: flex; align-items: center; justify-content: center;
  background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); cursor: pointer; opacity: .85; transition: opacity .15s, width .15s;
  box-shadow: 0 2px 8px rgba(0,0,0,.35); border: 0; padding: 0; }
.aba:hover { opacity: 1; width: 28px; }
.esq .aba { left: 0; border-radius: 0 12px 12px 0; }
.dir .aba { right: 0; border-radius: 12px 0 0 12px; }
.aba ha-icon { --mdc-icon-size: 20px; }
.fundo { position: absolute; inset: 0; z-index: 1; background: rgba(0,0,0,.35); opacity: 0; pointer-events: none !important; transition: opacity .2s; }
.aberta .fundo { opacity: 1; pointer-events: auto !important; }
.gaveta { position: absolute; top: 0; bottom: 0; z-index: 3; width: 300px; max-width: 85vw; display: flex; flex-direction: column;
  background: linear-gradient(var(--card-background-color, #fff), var(--card-background-color, #fff)), var(--primary-background-color, #fff); background-color: var(--primary-background-color, #fff); color: var(--primary-text-color, #212121); box-shadow: 0 0 24px rgba(0,0,0,.45); transition: transform .22s ease, visibility .22s; }
.esq .gaveta { left: 0; transform: translateX(-105%); visibility: hidden; border-radius: 0 16px 16px 0; }
.dir .gaveta { right: 0; transform: translateX(105%); visibility: hidden; border-radius: 16px 0 0 16px; }
.aberta .gaveta { transform: none; visibility: visible; }
.topo { display: flex; align-items: center; gap: 4px; padding: 14px 10px 10px 18px; border-bottom: 1px solid var(--divider-color, #ddd); }
.topo h2 { flex: 1; margin: 0; font-size: 13px; letter-spacing: .12em; text-transform: uppercase; font-weight: 700; opacity: .8; }
.bt { background: none; border: 0; color: inherit; cursor: pointer; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
.bt:hover { background: var(--secondary-background-color, rgba(128,128,128,.18)); }
.lista { flex: 1; overflow-y: auto; padding: 8px; }
.item { display: flex; align-items: center; gap: 14px; padding: 11px 12px; border-radius: 12px; cursor: pointer; color: inherit; text-decoration: none; font-size: 15px; }
.item:hover { background: var(--secondary-background-color, rgba(128,128,128,.15)); }
.item.atual { background: color-mix(in srgb, var(--primary-color, #03a9f4) 18%, transparent); color: var(--primary-color, #03a9f4); font-weight: 600; }
.item ha-icon { --mdc-icon-size: 22px; flex: none; }
.vazio { padding: 20px; opacity: .7; font-size: 14px; }
.sec { display: flex; align-items: center; gap: 4px; margin: 10px 2px 2px; padding: 6px 8px; border-radius: 8px; cursor: pointer; user-select: none;
  font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; opacity: .7; }
.sec:hover { background: var(--secondary-background-color, rgba(128,128,128,.15)); opacity: 1; }
.sec ha-icon { --mdc-icon-size: 18px; flex: none; transition: transform .15s; }
.sec.fechada ha-icon { transform: rotate(-90deg); }
.sec span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sec .cont { flex: none; font-size: 11px; font-weight: 600; opacity: .7; }
.sec.atual { color: var(--primary-color, #03a9f4); opacity: 1; }
.secoes-cfg .linha { opacity: 1; }
.secoes-cfg input[type=text] { flex: 1; min-width: 0; }
.linha { flex-wrap: wrap; }
.linha select { order: 9; flex: 1 1 100%; margin: 0 0 2px 44px; font-size: 12px; padding: 3px 6px; }
/* configuração */
.cfg { padding: 8px 14px 18px; overflow-y: auto; flex: 1; font-size: 14px; }
.cfg h3 { margin: 16px 0 8px; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; opacity: .65; }
.cfg label { display: flex; align-items: center; gap: 10px; padding: 6px 0; }
.cfg select, .cfg input[type=number], .cfg input[type=text] { background: var(--secondary-background-color, #f0f0f0); color: inherit; border: 1px solid var(--divider-color, #ccc); border-radius: 8px; padding: 6px 8px; font-size: 14px; }
.cfg input[type=number] { width: 70px; }
.linha { display: flex; align-items: center; gap: 4px; padding: 3px 0; }
.linha span { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.linha { padding: 4px 6px; border-radius: 10px; border-left: 4px solid transparent; opacity: .5; transition: background .15s, opacity .15s; }
.linha.on { opacity: 1; font-weight: 600; background: color-mix(in srgb, var(--primary-color, #03a9f4) 20%, transparent); border-left-color: var(--primary-color, #03a9f4); }
.linha.on ha-icon { color: var(--primary-color, #03a9f4); }
.linha input[type=checkbox] { accent-color: var(--primary-color, #03a9f4); width: 18px; height: 18px; }
.mini { background: none; border: 0; color: inherit; cursor: pointer; width: 28px; height: 28px; border-radius: 50%; font-size: 16px; }
.mini:hover { background: var(--secondary-background-color, rgba(128,128,128,.18)); }
.mini:disabled { opacity: .25; cursor: default; }
.add { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-top: 6px; }
.add input { width: 100%; }
.btn { margin-top: 8px; background: var(--primary-color, #03a9f4); color: var(--text-primary-color, #fff); border: 0; border-radius: 10px; padding: 8px 14px; cursor: pointer; font-size: 14px; }
.dica { font-size: 12px; opacity: .65; margin-top: 4px; }
`;

class DougSidebar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.cfg = ler();
    this.aberta = false;
    this.modoCfg = false;
    this.timer = null;
    this.sr = this.shadowRoot;
    this.sr.innerHTML = `<style>${CSS}</style><div class="raiz"></div>`;
    this.raiz = this.sr.querySelector(".raiz");
    this.raiz.addEventListener("click", (e) => this.clique(e));
    this.raiz.addEventListener("change", (e) => this.muda(e));
    this.raiz.addEventListener("mouseover", (e) => this.sobre(e));
    this.raiz.addEventListener("mousemove", () => this.armar());
    this.raiz.addEventListener("mouseleave", () => this.armar());
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && this.aberta) this.fechar(); });
    window.addEventListener("location-changed", () => this.desenhar());
    this.desenhar();
  }
  // Atributos (style) só podem ser mexidos depois que o elemento entra na página, nunca no constructor.
  async carregarDoPerfil() {
    try {
      const r = await hass().callWS({ type: "frontend/get_user_data", key: CHAVE_HA });
      if (r?.value) { this.cfg = { ...PADRAO, ...r.value }; localStorage.setItem(chaveLocal(), JSON.stringify(this.cfg)); this.desenhar(); }
      else gravar(this.cfg); // primeira vez deste usuário: guarda o que já está em uso
    } catch (e) {}
  }
  connectedCallback() {
    this.carregarDoPerfil();
    this.medirNativa();
    clearInterval(this.medidor);
    this.medidor = setInterval(() => this.medirNativa(), 700);
  }
  disconnectedCallback() { clearInterval(this.medidor); }

  // ---- convivência com a barra nativa: a aba e a gaveta nascem ao lado dela
  medirNativa() {
    const sb = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main")?.shadowRoot?.querySelector("ha-sidebar");
    const w = sb ? Math.max(0, Math.round(sb.getBoundingClientRect().right)) : 0;
    if (w !== this.off) { this.off = w; this.style.setProperty("--off", `${w}px`); }
  }

  // ---- dados
  paineis() {
    const h = hass();
    const todos = Object.values(h?.panels || {}).filter((p) => p.title && p.icon && p.url_path);
    const base = todos.map((p) => ({ id: p.url_path, titulo: h.localize?.(`panel.${p.title}`) || p.title, caminho: `/${p.url_path}`, icone: p.icon, extra: false }));
    const extras = (this.cfg.extras || []).map((x) => ({ id: x.id, titulo: x.titulo, caminho: x.caminho, icone: x.icone || "mdi:link-variant", extra: true }));
    const tudo = [...base, ...extras];
    if (!this.cfg.itens) return tudo.map((p) => ({ ...p, visivel: true, secao: "" }));
    const mapa = new Map(tudo.map((p) => [p.id, p]));
    const ordem = this.cfg.itens.filter((i) => mapa.has(i.id)).map((i) => ({ ...mapa.get(i.id), visivel: i.visivel, secao: i.secao || "" }));
    const jaTem = new Set(ordem.map((p) => p.id));
    return [...ordem, ...tudo.filter((p) => !jaTem.has(p.id)).map((p) => ({ ...p, visivel: true, secao: "" }))];
  }
  async carregarPicker() {
    if (customElements.get("ha-icon-picker")) return;
    try {
      const h = await window.loadCardHelpers();
      const c = await h.createCardElement({ type: "button", entity: "light.x" });
      await c.constructor.getConfigElement();
      await customElements.whenDefined("ha-icon-picker");
      if (this.modoCfg) this.desenhar();
    } catch (e) {}
  }
  async carregarViews() {
    if (this.views || this.carregando) return;
    this.carregando = true;
    const h = hass(), out = [];
    try {
      let dashs = [];
      try { dashs = await h.callWS({ type: "lovelace/dashboards/list" }); } catch (e) {}
      const fontes = [{ url_path: null, title: "Painel principal" }, ...dashs];
      for (const d of fontes) {
        try {
          const c = await h.callWS(d.url_path ? { type: "lovelace/config", url_path: d.url_path } : { type: "lovelace/config" });
          (c.views || []).forEach((v, i) => {
            if (v.subview) return;
            out.push({ grupo: d.title || d.url_path, titulo: v.title || v.path || `Aba ${i + 1}`, icone: v.icon || "mdi:view-dashboard", caminho: `/${d.url_path || "lovelace"}/${v.path ?? i}` });
          });
        } catch (e) {}
      }
    } finally { this.views = out; this.carregando = false; if (this.modoCfg) this.desenhar(); }
  }
  salvarItens(lista) { this.cfg.itens = lista.map((p) => ({ id: p.id, visivel: p.visivel, secao: p.secao || "" })); gravar(this.cfg); }

  // ---- abrir/fechar
  abrir() { this.aberta = true; this.modoCfg = false; this.desenhar(); this.armar(); }
  fechar() { this.aberta = false; clearTimeout(this.timer); this.desenhar(); }
  armar() {
    clearTimeout(this.timer);
    const s = Number(this.cfg.ocultar) || 0;
    if (this.aberta && s > 0 && !this.modoCfg) this.timer = setTimeout(() => this.fechar(), s * 1000);
  }
  sobre(e) {
    if (this.cfg.abrir === "hover" && !this.aberta && e.composedPath().some((n) => n.classList?.contains("aba"))) this.abrir();
  }

  // ---- eventos
  clique(e) {
    const el = e.target.closest("[data-acao]");
    if (!el) return;
    const a = el.dataset.acao, id = el.dataset.id;
    if (a === "aba") return this.aberta ? this.fechar() : this.abrir();
    if (a === "fundo" || a === "fechar") return this.fechar();
    if (a === "cfg") { this.modoCfg = !this.modoCfg; if (this.modoCfg) { this.carregarViews(); this.carregarPicker(); } clearTimeout(this.timer); this.desenhar(); if (!this.modoCfg) this.armar(); return; }
    if (a === "ir") {
      const p = this.paineis().find((x) => x.id === id);
      if (p) { history.pushState(null, "", p.caminho); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
      this.fechar();
      return;
    }
    if (a === "sobe" || a === "desce") {
      const l = this.paineis(); const i = l.findIndex((x) => x.id === id); const j = a === "sobe" ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < l.length) { [l[i], l[j]] = [l[j], l[i]]; this.salvarItens(l); this.desenhar(); }
      return;
    }
    if (a === "remover") {
      this.cfg.extras = (this.cfg.extras || []).filter((x) => x.id !== id); this.cfg.itens = (this.cfg.itens || []).filter((x) => x.id !== id); gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "adicionar-view") {
      const v = (this.views || [])[Number(this.sr.querySelector("#sel-view").value)];
      if (!v) return;
      this.cfg.extras = [...(this.cfg.extras || []), { id: `extra-${Date.now()}`, titulo: v.titulo, caminho: v.caminho, icone: v.icone }];
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "adicionar") {
      const t = this.sr.querySelector("#novo-titulo").value.trim(), c = this.sr.querySelector("#novo-caminho").value.trim(), ic = (this.sr.querySelector("#novo-icone").value || "").trim();
      if (!t || !c) return;
      const caminho = c.startsWith("/") ? c : `/${c}`;
      this.cfg.extras = [...(this.cfg.extras || []), { id: `extra-${Date.now()}`, titulo: t, caminho, icone: ic || "mdi:link-variant" }];
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "alt-sec") {
      this.cfg.secoes = (this.cfg.secoes || []).map((x) => (x.id === id ? { ...x, fechada: !x.fechada } : x));
      gravar(this.cfg); this.desenhar(); this.armar(); return;
    }
    if (a === "nova-secao") {
      const campo = this.sr.querySelector("#nova-secao"), t = (campo?.value || "").trim();
      if (!t) return;
      this.cfg.secoes = [...(this.cfg.secoes || []), { id: `sec-${Date.now()}`, titulo: t, fechada: false }];
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "sec-sobe" || a === "sec-desce") {
      const l = [...(this.cfg.secoes || [])]; const i = l.findIndex((x) => x.id === id); const j = a === "sec-sobe" ? i - 1 : i + 1;
      if (i >= 0 && j >= 0 && j < l.length) { [l[i], l[j]] = [l[j], l[i]]; this.cfg.secoes = l; gravar(this.cfg); this.desenhar(); }
      return;
    }
    if (a === "sec-remover") {
      // os atalhos da seção apagada voltam para o topo, sem seção
      this.cfg.secoes = (this.cfg.secoes || []).filter((x) => x.id !== id);
      if (this.cfg.itens) this.cfg.itens = this.cfg.itens.map((x) => (x.secao === id ? { ...x, secao: "" } : x));
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "restaurar") { this.cfg = { ...PADRAO }; gravar(this.cfg); this.desenhar(); }
  }
  muda(e) {
    const t = e.target;
    if (t.dataset.cfg === "abrir") this.cfg.abrir = t.value;
    else if (t.dataset.cfg === "ocultar") this.cfg.ocultar = Math.max(0, Number(t.value) || 0);
    else if (t.dataset.cfg === "lado") this.cfg.lado = t.value;
    else if (t.dataset.secnome !== undefined) {
      const nome = t.value.trim();
      if (!nome) { this.desenhar(); return; }
      this.cfg.secoes = (this.cfg.secoes || []).map((x) => (x.id === t.dataset.secnome ? { ...x, titulo: nome } : x));
    }
    else if (t.dataset.secde !== undefined) { const l = this.paineis(); const p = l.find((x) => x.id === t.dataset.secde); if (p) { p.secao = t.value; this.salvarItens(l); this.desenhar(); } return; }
    else if (t.dataset.vis) { const l = this.paineis(); const p = l.find((x) => x.id === t.dataset.vis); if (p) { p.visivel = t.checked; this.salvarItens(l); } return; }
    else return;
    gravar(this.cfg); this.desenhar();
  }

  viewsLivres() {
    if (!this.views) return `<div class="dica">Carregando suas telas…</div>`;
    const usados = new Set(this.paineis().map((p) => p.caminho));
    const grupos = {};
    this.views.forEach((v, i) => { if (!usados.has(v.caminho)) (grupos[v.grupo] ||= []).push(`<option value="${i}">${esc(v.titulo)}</option>`); });
    const g = Object.entries(grupos);
    if (!g.length) return `<div class="dica">Todas as telas já estão na lista.</div>`;
    return `<select id="sel-view" style="width:100%">${g.map(([n, o]) => `<optgroup label="${esc(n)}">${o.join("")}</optgroup>`).join("")}</select><button class="btn" data-acao="adicionar-view">Adicionar à gaveta</button>`;
  }

  // ---- desenho
  desenhar() {
    const rolagem = this.sr?.querySelector(".cfg")?.scrollTop || 0;
    const esq = this.cfg.lado !== "direita";
    const atualPath = location.pathname;
    const lista = this.paineis();
    const secoes = this.cfg.secoes || [];
    const idsSecao = new Set(secoes.map((x) => x.id));
    const linkItem = (p) => {
      const atual = atualPath === p.caminho || atualPath.startsWith(p.caminho + "/");
      return { atual, html: `<a class="item ${atual ? "atual" : ""}" data-acao="ir" data-id="${esc(p.id)}"><ha-icon icon="${esc(p.icone)}"></ha-icon><span>${esc(p.titulo)}</span></a>` };
    };
    const visiveis = lista.filter((p) => p.visivel);
    // sem seção (ou seção que não existe mais) no topo; depois cada seção, recolhível, na ordem escolhida
    const soltos = visiveis.filter((p) => !idsSecao.has(p.secao)).map(linkItem).map((x) => x.html).join("");
    const blocos = secoes.map((sc) => {
      const dela = visiveis.filter((p) => p.secao === sc.id).map(linkItem);
      if (!dela.length) return "";
      const temAtual = dela.some((x) => x.atual);
      return `<div class="sec ${sc.fechada ? "fechada" : ""} ${sc.fechada && temAtual ? "atual" : ""}" data-acao="alt-sec" data-id="${esc(sc.id)}"><ha-icon icon="mdi:chevron-down"></ha-icon><span>${esc(sc.titulo)}</span><span class="cont">${dela.length}</span></div>${sc.fechada ? "" : dela.map((x) => x.html).join("")}`;
    }).join("");
    const itens = (soltos + blocos) || `<div class="vazio">Nenhum painel escolhido. Toque na engrenagem para escolher.</div>`;
    const opcoesSecao = (atual) => `<option value="">Sem seção</option>${secoes.map((x) => `<option value="${esc(x.id)}" ${x.id === atual ? "selected" : ""}>${esc(x.titulo)}</option>`).join("")}`;
    const cfg = !this.modoCfg ? "" : `
      <div class="cfg">
        <h3>Como abrir</h3>
        <label><input type="radio" name="abrir" data-cfg="abrir" value="clique" ${this.cfg.abrir === "clique" ? "checked" : ""}> Clicar na aba</label>
        <label><input type="radio" name="abrir" data-cfg="abrir" value="hover" ${this.cfg.abrir === "hover" ? "checked" : ""}> Passar o mouse na aba</label>
        <h3>Ocultar sozinha</h3>
        <label>Depois de <input type="number" min="0" max="120" data-cfg="ocultar" value="${Number(this.cfg.ocultar) || 0}"> segundos</label>
        <div class="dica">0 = nunca fechar sozinha (clique fora ou Esc).</div>
        <h3>Lado da tela</h3>
        <label><select data-cfg="lado"><option value="esquerda" ${esq ? "selected" : ""}>Esquerda</option><option value="direita" ${!esq ? "selected" : ""}>Direita</option></select></label>
        <h3>Seções (grupos de atalhos)</h3>
        <div class="secoes-cfg">${secoes.map((x, i) => `<div class="linha"><input type="text" data-secnome="${esc(x.id)}" value="${esc(x.titulo)}">
          <button class="mini" data-acao="sec-sobe" data-id="${esc(x.id)}" ${i === 0 ? "disabled" : ""}>▲</button><button class="mini" data-acao="sec-desce" data-id="${esc(x.id)}" ${i === secoes.length - 1 ? "disabled" : ""}>▼</button>
          <button class="mini" data-acao="sec-remover" data-id="${esc(x.id)}" title="Apagar a seção (os atalhos ficam no topo)">✕</button></div>`).join("")}</div>
        <div class="add" style="grid-template-columns:1fr auto"><input type="text" id="nova-secao" placeholder="Nova seção (ex.: Casa, Energia)"><button class="btn" style="margin-top:0" data-acao="nova-secao">Criar</button></div>
        <div class="dica">Depois escolha a seção de cada atalho na lista abaixo. Toque no título da seção na gaveta para recolher.</div>
        <h3>Painéis na gaveta</h3>
        ${lista.map((p, i) => `<div class="linha${p.visivel ? " on" : ""}"><input type="checkbox" data-vis="${esc(p.id)}" ${p.visivel ? "checked" : ""}><ha-icon icon="${esc(p.icone)}" style="--mdc-icon-size:18px"></ha-icon><span>${esc(p.titulo)}</span>
          ${secoes.length && p.visivel ? `<select data-secde="${esc(p.id)}" title="Seção">${opcoesSecao(idsSecao.has(p.secao) ? p.secao : "")}</select>` : ""}
          <button class="mini" data-acao="sobe" data-id="${esc(p.id)}" ${i === 0 ? "disabled" : ""}>▲</button><button class="mini" data-acao="desce" data-id="${esc(p.id)}" ${i === lista.length - 1 ? "disabled" : ""}>▼</button>
          ${p.extra ? `<button class="mini" data-acao="remover" data-id="${esc(p.id)}">✕</button>` : ""}</div>`).join("")}
        <h3>Adicionar uma tela existente</h3>
        ${this.viewsLivres()}
        <h3>Atalho manual</h3>
        <div class="add"><input type="text" id="novo-titulo" placeholder="Nome"><input type="text" id="novo-caminho" placeholder="/lovelace/musica">${customElements.get("ha-icon-picker") ? `<ha-icon-picker id="novo-icone" label="Ícone (busque pelo nome)" style="grid-column:1/3"></ha-icon-picker>` : `<input type="text" id="novo-icone" placeholder="mdi:music" style="grid-column:1/3">`}</div>
        <button class="btn" data-acao="adicionar">Adicionar atalho</button>
        <button class="btn" data-acao="restaurar" style="background:transparent;color:inherit;border:1px solid var(--divider-color,#ccc)">Restaurar padrão</button>
      </div>`;
    this.raiz.className = `raiz ${esq ? "esq" : "dir"} ${this.aberta ? "aberta" : ""}`;
    this.raiz.innerHTML = `
      <div class="zona">
      <button class="aba" data-acao="aba" title="Abrir menu extra"><ha-icon icon="${esq ? "mdi:chevron-right" : "mdi:chevron-left"}"></ha-icon></button>
      <div class="fundo" data-acao="fundo"></div>
      <div class="gaveta">
        <div class="topo"><h2>${this.modoCfg ? "Configurar" : "Atalhos"}</h2>
          <button class="bt" data-acao="cfg" title="Configurar"><ha-icon icon="${this.modoCfg ? "mdi:check" : "mdi:cog"}"></ha-icon></button>
          <button class="bt" data-acao="fechar" title="Fechar"><ha-icon icon="mdi:close"></ha-icon></button></div>
        ${this.modoCfg ? cfg : `<div class="lista">${itens}</div>`}
      </div></div>`;
    const pk = this.sr.querySelector("ha-icon-picker"); if (pk) pk.hass = hass();
    const cf = this.sr.querySelector(".cfg"); if (cf && rolagem) cf.scrollTop = rolagem;
  }
}

if (!customElements.get("doug-sidebar")) customElements.define("doug-sidebar", DougSidebar);
// Espera o Home Assistant carregar (hass com painéis) e monta uma única vez.
const iniciar = () => {
  if (window.__dougSidebar) return;
  if (!hass()?.panels) return void setTimeout(iniciar, 500);
  window.__dougSidebar = document.body.appendChild(document.createElement("doug-sidebar"));
};
iniciar();
