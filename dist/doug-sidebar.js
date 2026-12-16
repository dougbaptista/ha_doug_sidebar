// Doug Sidebar: gaveta extra na borda da tela, em todos os painéis do Home Assistant.
// - Abre por clique ou ao passar o mouse; fecha sozinha depois de N segundos (ou nunca).
// - Tela de configuração em tela cheia, em etapas (Atalhos, Seções, Organizar, Comportamento), com prévia.
// - Catálogo em ordem alfabética: menu padrão, Configurações, dashboards e telas; avisa o que repete o menu lateral.
// - Convive com a barra lateral nativa: nada dela é escondido.
// Instalar: copiar para /config/www/ e registrar em lovelace > resources: /local/doug-sidebar.js?v=1 (module).
// A configuração fica no perfil do usuário do HA (e em cache no localStorage).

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
/* ===== tela de configuração (tela cheia) ===== */
.ct { --ds-r1: 8px; --ds-r2: 12px; --ds-r3: 16px; --ds-bg: var(--primary-background-color, #fafafa); --ds-card: var(--card-background-color, #fff);
  --ds-line: var(--divider-color, rgba(128,128,128,.3)); --ds-pri: var(--primary-color, #03a9f4); --ds-mut: var(--secondary-text-color, #727272);
  --ds-pri-soft: color-mix(in srgb, var(--ds-pri) 16%, transparent); --ds-warn: var(--warning-color, #ffa600);
  position: fixed; top: 0; right: 0; bottom: 0; left: var(--off, 0px); z-index: 10000; display: flex; flex-direction: column; background: var(--ds-bg); color: var(--primary-text-color, #212121); font-size: 14px; }
.ct-top { flex: none; display: flex; align-items: center; gap: 12px; padding: 0 20px; height: 64px; border-bottom: 1px solid var(--ds-line); background: var(--ds-card); }
.ct-top h1 { margin: 0; font-size: 18px; font-weight: 600; }
.ct-top .legenda { color: var(--ds-mut); font-size: 13px; flex: 1; }
.ct-corpo { flex: 1; min-height: 0; display: grid; grid-template-columns: 250px minmax(0, 1fr) 300px; }
.ct-nav { padding: 16px 12px; border-right: 1px solid var(--ds-line); display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
.passo { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 0; border-radius: var(--ds-r2); background: none; color: inherit; cursor: pointer; text-align: left; width: 100%; font: inherit; }
.passo:hover { background: var(--secondary-background-color, rgba(128,128,128,.12)); }
.passo.ativo { background: var(--ds-pri-soft); }
.passo .num { flex: none; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 13px; border: 2px solid var(--ds-line); }
.passo.ativo .num { background: var(--ds-pri); border-color: var(--ds-pri); color: var(--text-primary-color, #fff); }
.passo .tx { flex: 1; min-width: 0; }
.passo .tx b { display: block; font-size: 14px; font-weight: 600; }
.passo .tx small { display: block; color: var(--ds-mut); font-size: 12px; margin-top: 1px; }
.passo .qt { flex: none; font-size: 12px; font-weight: 700; padding: 2px 8px; border-radius: 99px; background: var(--secondary-background-color, rgba(128,128,128,.15)); }
.ct-main { overflow-y: auto; padding: 28px 32px 48px; }
.ct-main > .col { max-width: 760px; margin: 0 auto; }
.ct-prev { border-left: 1px solid var(--ds-line); padding: 20px 20px 28px; overflow-y: auto; background: color-mix(in srgb, var(--ds-card) 50%, var(--ds-bg)); }
.ct-prev .rot { font-size: 12px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--ds-mut); margin-bottom: 10px; }
.mock { border: 1px solid var(--ds-line); border-radius: var(--ds-r3); background: var(--ds-card); padding: 8px; pointer-events: none; box-shadow: 0 6px 20px rgba(0,0,0,.25); }
.mock .item { cursor: default; }
.h2 { margin: 0 0 4px; font-size: 22px; font-weight: 700; }
.lead { margin: 0 0 20px; color: var(--ds-mut); font-size: 14px; line-height: 1.45; }
.card { background: var(--ds-card); border: 1px solid var(--ds-line); border-radius: var(--ds-r3); padding: 16px 18px; margin-bottom: 16px; }
.card h3 { margin: 0 0 2px; font-size: 15px; font-weight: 600; text-transform: none; letter-spacing: 0; opacity: 1; }
.card .d { margin: 0 0 12px; color: var(--ds-mut); font-size: 13px; }
.seg { display: inline-flex; border: 1px solid var(--ds-line); border-radius: var(--ds-r2); padding: 3px; gap: 2px; background: var(--ds-bg); flex-wrap: wrap; }
.seg label { display: block; padding: 0; margin: 0; }
.seg input { position: absolute; opacity: 0; pointer-events: none; }
.seg span { display: block; padding: 8px 16px; border-radius: 9px; cursor: pointer; font-weight: 600; font-size: 13px; }
.seg input:checked + span { background: var(--ds-pri); color: var(--text-primary-color, #fff); }
.seg input:focus-visible + span { outline: 2px solid var(--ds-pri); outline-offset: 2px; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
.chip { border: 1px solid var(--ds-line); background: var(--ds-card); color: inherit; border-radius: 99px; padding: 7px 14px; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; gap: 8px; align-items: center; }
.chip:hover { border-color: var(--ds-pri); }
.chip.ativo { background: var(--ds-pri); border-color: var(--ds-pri); color: var(--text-primary-color, #fff); }
.chip small { font-weight: 700; opacity: .75; }
.busca { position: relative; margin-bottom: 14px; }
.busca ha-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); --mdc-icon-size: 20px; color: var(--ds-mut); }
.busca input { width: 100%; padding: 12px 14px 12px 42px; border-radius: var(--ds-r2); border: 1px solid var(--ds-line); background: var(--ds-card); color: inherit; font: inherit; }
.busca input:focus { outline: 2px solid var(--ds-pri); outline-offset: 0; border-color: transparent; }
.grp { margin-bottom: 22px; }
.grp > h4 { margin: 0 0 2px; font-size: 15px; font-weight: 700; display: flex; align-items: baseline; gap: 10px; }
.grp > h4 small { font-size: 12px; font-weight: 600; color: var(--ds-mut); }
.grp > .d { margin: 0 0 10px; color: var(--ds-mut); font-size: 13px; }
.sub { margin: 14px 0 6px; font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: var(--ds-mut); }
.rows { background: var(--ds-card); border: 1px solid var(--ds-line); border-radius: var(--ds-r2); overflow: hidden; }
.row { display: flex; align-items: center; gap: 12px; padding: 10px 14px; cursor: pointer; border-top: 1px solid var(--ds-line); border-left: 4px solid transparent; margin: 0; }
.row:first-child { border-top: 0; }
.row:hover { background: var(--secondary-background-color, rgba(128,128,128,.1)); }
.row.on { background: var(--ds-pri-soft); border-left-color: var(--ds-pri); }
.row.dup { border-left-color: var(--ds-warn); }
.row > ha-icon { --mdc-icon-size: 22px; flex: none; color: var(--ds-mut); }
.row.on > ha-icon { color: var(--ds-pri); }
.row .txt { flex: 1; min-width: 0; }
.row .txt b { display: block; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.row .txt small { display: block; color: var(--ds-mut); font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tag { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 99px; background: color-mix(in srgb, var(--ds-warn) 22%, transparent); color: var(--ds-warn); }
.tag ha-icon { --mdc-icon-size: 14px; }
.sw { flex: none; position: relative; width: 42px; height: 24px; }
.sw input { position: absolute; inset: 0; opacity: 0; margin: 0; cursor: pointer; z-index: 2; }
.sw i { position: absolute; inset: 0; border-radius: 99px; background: var(--ds-line); transition: background .15s; }
.sw i::after { content: ""; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: transform .15s; box-shadow: 0 1px 3px rgba(0,0,0,.4); }
.sw input:checked + i { background: var(--ds-pri); }
.sw input:checked + i::after { transform: translateX(18px); }
.sw input:focus-visible + i { outline: 2px solid var(--ds-pri); outline-offset: 2px; }
.acc { border-top: 1px solid var(--ds-line); }
.acc:first-child { border-top: 0; }
.acc-h { display: flex; align-items: center; gap: 10px; padding: 12px 14px; cursor: pointer; font-weight: 600; user-select: none; }
.acc-h:hover { background: var(--secondary-background-color, rgba(128,128,128,.1)); }
.acc-h ha-icon { --mdc-icon-size: 20px; transition: transform .15s; }
.acc-h.fechado ha-icon { transform: rotate(-90deg); }
.acc-h span { flex: 1; }
.acc-h small { color: var(--ds-mut); font-weight: 700; }
.aviso-dup { display: flex; align-items: center; gap: 12px; padding: 12px 14px; margin-bottom: 14px; border-radius: var(--ds-r2); background: color-mix(in srgb, var(--ds-warn) 14%, transparent); border: 1px solid color-mix(in srgb, var(--ds-warn) 45%, transparent); }
.aviso-dup span { flex: 1; font-size: 13px; line-height: 1.4; }
.vazio-cfg { padding: 28px 16px; text-align: center; color: var(--ds-mut); }
.btn { background: var(--ds-pri); color: var(--text-primary-color, #fff); border: 0; border-radius: var(--ds-r2); padding: 10px 18px; cursor: pointer; font: inherit; font-weight: 600; }
.btn:hover { filter: brightness(1.08); }
.btn.sec2 { background: transparent; color: inherit; border: 1px solid var(--ds-line); }
.btn.peri { background: var(--error-color, #db4437); }
.btn.peq { padding: 6px 12px; font-size: 13px; }
.btn:focus-visible, .chip:focus-visible, .passo:focus-visible, .mini:focus-visible { outline: 2px solid var(--ds-pri); outline-offset: 2px; }
.rodape { display: flex; gap: 10px; justify-content: space-between; margin-top: 24px; }
.campo { width: 100%; background: var(--ds-bg); color: inherit; border: 1px solid var(--ds-line); border-radius: var(--ds-r1); padding: 9px 12px; font: inherit; }
.campo:focus { outline: 2px solid var(--ds-pri); border-color: transparent; }
.num-campo { width: 90px; }
.fila { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
.mini { background: none; border: 0; color: inherit; cursor: pointer; width: 32px; height: 32px; border-radius: 50%; font-size: 15px; flex: none; }
.mini:hover { background: var(--secondary-background-color, rgba(128,128,128,.18)); }
.mini:disabled { opacity: .25; cursor: default; }
.ln { display: flex; align-items: center; gap: 8px; padding: 8px 12px; border-top: 1px solid var(--ds-line); }
.ln:first-child { border-top: 0; }
.ln ha-icon { --mdc-icon-size: 20px; color: var(--ds-mut); flex: none; }
.ln .nm { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ln select { background: var(--ds-bg); color: inherit; border: 1px solid var(--ds-line); border-radius: var(--ds-r1); padding: 6px 8px; font: inherit; font-size: 13px; max-width: 170px; }
.ln .campo { flex: 1; width: auto; }
.mais { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
.mais .larga { grid-column: 1 / 3; }
@media (max-width: 1180px) { .ct-corpo { grid-template-columns: 230px minmax(0, 1fr); } .ct-prev { display: none; } }
@media (max-width: 760px) {
  .ct-corpo { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
  .ct-nav { flex-direction: row; overflow-x: auto; border-right: 0; border-bottom: 1px solid var(--ds-line); padding: 8px; }
  .passo { width: auto; flex: none; padding: 8px 10px; } .passo .tx small { display: none; }
  .ct-main { padding: 18px 14px 40px; } .ct-top .legenda { display: none; } .ct-top { padding: 0 12px; }
  .row .txt small { display: none; } .ln select { max-width: 110px; }
}
`;

const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const az = (a, b) => String(a.titulo).localeCompare(String(b.titulo), "pt-BR", { sensitivity: "base" });

// Páginas da tela de Configurações do Home Assistant, agrupadas como o próprio HA agrupa.
const CONFIG = [
  ["Dispositivos e serviços", "Integrações", "/config/integrations", "mdi:puzzle"],
  ["Dispositivos e serviços", "Dispositivos", "/config/devices/dashboard", "mdi:devices"],
  ["Dispositivos e serviços", "Entidades", "/config/entities", "mdi:shape"],
  ["Dispositivos e serviços", "Auxiliares", "/config/helpers", "mdi:tools"],
  ["Automações e cenas", "Automações", "/config/automation/dashboard", "mdi:robot"],
  ["Automações e cenas", "Cenas", "/config/scene/dashboard", "mdi:palette"],
  ["Automações e cenas", "Scripts", "/config/script/dashboard", "mdi:script-text"],
  ["Automações e cenas", "Blueprints", "/config/blueprint/dashboard", "mdi:file-cad"],
  ["Áreas, etiquetas e zonas", "Áreas", "/config/areas/dashboard", "mdi:texture-box"],
  ["Áreas, etiquetas e zonas", "Etiquetas", "/config/labels", "mdi:label-multiple"],
  ["Áreas, etiquetas e zonas", "Zonas", "/config/zone", "mdi:map-marker-radius"],
  ["Assistentes, apps e tags", "Assistentes de voz", "/config/voice-assistants/assistants", "mdi:microphone-message"],
  ["Assistentes, apps e tags", "Tags", "/config/tags", "mdi:nfc-variant"],
  ["Pessoas", "Pessoas", "/config/person", "mdi:account"],
  ["Pessoas", "Usuários", "/config/users", "mdi:account-badge"],
  ["Painéis", "Gerenciar dashboards", "/config/lovelace/dashboards", "mdi:view-dashboard-edit"],
  ["Sistema", "Atualizações", "/config/updates", "mdi:update"],
  ["Sistema", "Backups", "/config/backup", "mdi:backup-restore"],
  ["Sistema", "Reparos", "/config/repairs", "mdi:lifebuoy"],
  ["Sistema", "Registros (logs)", "/config/logs", "mdi:math-log"],
  ["Sistema", "Rede", "/config/network", "mdi:network"],
  ["Sistema", "Armazenamento", "/config/storage", "mdi:harddisk"],
  ["Sistema", "Hardware", "/config/hardware", "mdi:memory"],
  ["Sistema", "Energia", "/config/energy", "mdi:lightning-bolt"],
  ["Sistema", "Geral", "/config/general", "mdi:cog"],
  ["Sistema", "Informações", "/config/info", "mdi:information"],
];
const PASSOS = [
  { id: "atalhos", titulo: "Atalhos", desc: "O que aparece na gaveta" },
  { id: "secoes", titulo: "Seções", desc: "Grupos, como no Slack" },
  { id: "organizar", titulo: "Organizar", desc: "Ordem e grupo de cada um" },
  { id: "comportamento", titulo: "Comportamento", desc: "Abrir, fechar e lado" },
];

class DougSidebar extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.cfg = ler();
    this.aberta = false;
    this.modoCfg = false;
    this.passo = "atalhos";
    this.filtro = "todos";
    this.busca = "";
    this.abertos = new Set();
    this.confirmaRestaurar = false;
    this.timer = null;
    this.sr = this.shadowRoot;
    this.sr.innerHTML = `<style>${CSS}</style><div class="raiz"></div>`;
    this.raiz = this.sr.querySelector(".raiz");
    this.raiz.addEventListener("click", (e) => this.clique(e));
    this.raiz.addEventListener("change", (e) => this.muda(e));
    this.raiz.addEventListener("input", (e) => { if (e.target.id === "busca") { this.busca = e.target.value; this.atualizaCatalogo(); } });
    this.raiz.addEventListener("mouseover", (e) => this.sobre(e));
    this.raiz.addEventListener("mousemove", () => this.armar());
    this.raiz.addEventListener("mouseleave", () => this.armar());
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (this.modoCfg) this.fecharCfg(); else if (this.aberta) this.fechar();
    });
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
    this.carregarDoPerfil().finally(() => this.seguirEndereco());
    window.addEventListener("hashchange", () => this.seguirEndereco());
    window.addEventListener("popstate", () => this.seguirEndereco());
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
  // O que o menu lateral nativo do HA já mostra (para avisar quando o atalho seria repetido).
  async carregarNativa() {
    try {
      const r = await hass().callWS({ type: "frontend/get_user_data", key: "sidebar" });
      this.ocultosNativa = new Set(r?.value?.hiddenPanels || []);
    } catch (e) { this.ocultosNativa = new Set(); }
    if (this.modoCfg) this.desenhar();
  }
  naNativa(id) {
    const p = hass()?.panels?.[id];
    return !!p && p.show_in_sidebar !== false && !(this.ocultosNativa || new Set()).has(id);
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
            out.push({ grupo: d.title || d.url_path, titulo: v.title || v.path || `Aba ${i + 1}`, icone: v.icon || "mdi:view-dashboard", topo: !(v.visible === false || (Array.isArray(v.visible) && !v.visible.length)), caminho: `/${d.url_path || "lovelace"}/${v.path ?? i}` });
          });
        } catch (e) {}
      }
    } finally { this.views = out; this.carregando = false; if (this.modoCfg) this.desenhar(); }
  }
  salvarItens(lista) { this.cfg.itens = lista.map((p) => ({ id: p.id, visivel: p.visivel, secao: p.secao || "" })); gravar(this.cfg); }

  // Catálogo de tudo que pode ir para a gaveta: menu padrão, configurações, dashboards e telas, personalizados.
  catalogo() {
    const h = hass(), admin = !!h?.user?.is_admin, out = [];
    Object.values(h?.panels || {}).filter((p) => p.title && p.icon && p.url_path).forEach((p) => {
      const dash = p.component_name === "lovelace";
      out.push({ chave: `p:${p.url_path}`, painel: p.url_path, titulo: h.localize?.(`panel.${p.title}`) || p.title, caminho: `/${p.url_path}`, icone: p.icon, cat: dash ? "dash" : "padrao", nativa: this.naNativa(p.url_path) });
    });
    if (admin) {
      CONFIG.forEach(([sub, titulo, caminho, icone]) => out.push({ chave: `c:${caminho}`, titulo, caminho, icone, cat: "config", sub }));
      if (h?.panels?.hassio) out.push({ chave: "c:/hassio/dashboard", titulo: "Complementos (add-ons)", caminho: "/hassio/dashboard", icone: "mdi:package-variant", cat: "config", sub: "Assistentes, apps e tags" });
    }
    (this.views || []).forEach((v) => out.push({ chave: `c:${v.caminho}`, titulo: v.titulo, caminho: v.caminho, icone: v.icone, cat: "tela", grupo: v.grupo, topo: v.topo }));
    const conhecidos = new Set(out.filter((x) => !x.painel).map((x) => x.caminho));
    (this.cfg.extras || []).filter((x) => !conhecidos.has(x.caminho)).forEach((x) => out.push({ chave: `c:${x.caminho}`, titulo: x.titulo, caminho: x.caminho, icone: x.icone || "mdi:link-variant", cat: "pers", extraId: x.id }));
    return out;
  }
  // A tela aparece nas abas do topo do dashboard? (view sem `visible: false`)
  noTopo(caminho) { return !!(this.views || []).find((v) => v.caminho === caminho)?.topo; }
  escolhido(en, lista) { return (lista || this.paineis()).some((p) => p.visivel && (en.painel ? p.id === en.painel : p.caminho === en.caminho)); }
  alternar(en, ligar) {
    if (en.painel) {
      const l = this.paineis(), p = l.find((x) => x.id === en.painel);
      if (p) { p.visivel = ligar; this.salvarItens(l); }
      return;
    }
    if (ligar) {
      if (!(this.cfg.extras || []).some((x) => x.caminho === en.caminho)) this.cfg.extras = [...(this.cfg.extras || []), { id: `extra-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, titulo: en.titulo, caminho: en.caminho, icone: en.icone }];
      const l = this.paineis(), p = l.find((x) => x.extra && x.caminho === en.caminho);
      if (p) { p.visivel = true; this.salvarItens(l); } else gravar(this.cfg);
    } else {
      const ids = (this.cfg.extras || []).filter((x) => x.caminho === en.caminho).map((x) => x.id);
      this.cfg.extras = (this.cfg.extras || []).filter((x) => !ids.includes(x.id));
      this.cfg.itens = (this.cfg.itens || []).filter((x) => !ids.includes(x.id));
      gravar(this.cfg);
    }
  }
  mover(id, dir) {
    const l = this.paineis(), i = l.findIndex((x) => x.id === id);
    if (i < 0) return;
    let j = i + dir;
    while (j >= 0 && j < l.length && !(l[j].visivel && l[j].secao === l[i].secao)) j += dir;
    if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j], l[i]];
    this.salvarItens(l);
  }

  // ---- abrir/fechar
  abrir() { this.aberta = true; this.modoCfg = false; this.desenhar(); this.armar(); }
  fechar() { this.aberta = false; clearTimeout(this.timer); this.desenhar(); }
  // A tela de configuração tem endereço próprio (#gaveta-atalhos...): atualizar a página ou voltar do navegador não a perde.
  passoDoEndereco() { const m = location.hash.match(/^#gaveta-(\w+)/); return m && PASSOS.some((p) => p.id === m[1]) ? m[1] : null; }
  marcarEndereco(passo) {
    const base = location.pathname + location.search, novo = passo ? `${base}#gaveta-${passo}` : base;
    if (passo && !this.passoDoEndereco()) history.pushState(history.state, "", novo); else history.replaceState(history.state, "", novo);
  }
  seguirEndereco() {
    const p = this.passoDoEndereco();
    if (p && !this.modoCfg) this.abrirCfg(p, true);
    else if (p && this.passo !== p) { this.passo = p; this._topo = true; this.desenhar(); }
    else if (!p && this.modoCfg) { this.modoCfg = false; this.desenhar(); }
  }
  abrirCfg(passoInicial, doEndereco) {
    if (!doEndereco) this.marcarEndereco(passoInicial || "atalhos");
    this.modoCfg = true; this.passo = passoInicial || "atalhos"; this.busca = ""; this.filtro = "todos"; this.confirmaRestaurar = false; this._topo = true;
    clearTimeout(this.timer); this.carregarViews(); this.carregarPicker(); this.carregarNativa(); this.desenhar();
  }
  fecharCfg() { if (this.passoDoEndereco()) this.marcarEndereco(null); this.modoCfg = false; this.desenhar(); this.armar(); }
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
    if (a === "cfg") return this.abrirCfg();
    if (a === "cfg-fechar") return this.fecharCfg();
    if (a === "abrir-pag") {
      e.preventDefault(); // o botão fica dentro do <label> da linha: não pode ligar/desligar o atalho
      history.pushState(null, "", el.dataset.caminho); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
      this.modoCfg = false; this.aberta = false; clearTimeout(this.timer); return this.desenhar();
    }
    if (a === "passo") { this.passo = id; this.marcarEndereco(id); this._topo = true; this.confirmaRestaurar = false; return this.desenhar(); }
    if (a === "filtro") { this.filtro = id; return this.desenhar(); }
    if (a === "alt-dash") { this.abertos.has(id) ? this.abertos.delete(id) : this.abertos.add(id); return this.atualizaCatalogo(); }
    if (a === "tirar-repetidos") {
      this.catalogo().filter((en) => en.painel && en.nativa && this.escolhido(en)).forEach((en) => this.alternar(en, false));
      return this.desenhar();
    }
    if (a === "tirar") { const en = this.catalogo().find((x) => x.chave === id); if (en) this.alternar(en, false); return this.desenhar(); }
    if (a === "ir") {
      const p = this.paineis().find((x) => x.id === id);
      if (p) { history.pushState(null, "", p.caminho); window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } })); }
      this.fechar();
      return;
    }
    if (a === "sobe" || a === "desce") { this.mover(id, a === "sobe" ? -1 : 1); return this.desenhar(); }
    if (a === "ordenar-az") { const l = this.paineis().sort(az); this.salvarItens(l); return this.desenhar(); }
    if (a === "remover") {
      this.cfg.extras = (this.cfg.extras || []).filter((x) => x.id !== id); this.cfg.itens = (this.cfg.itens || []).filter((x) => x.id !== id); gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "adicionar") {
      const t = this.sr.querySelector("#novo-titulo").value.trim(), c = this.sr.querySelector("#novo-caminho").value.trim(), ic = (this.sr.querySelector("#novo-icone").value || "").trim();
      if (!t || !c) return;
      const caminho = c.startsWith("/") ? c : `/${c}`;
      this.cfg.extras = [...(this.cfg.extras || []), { id: `extra-${Date.now()}`, titulo: t, caminho, icone: ic || "mdi:link-variant" }];
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "nova-secao") {
      const campo = this.sr.querySelector("#nova-secao"), t = (campo?.value || "").trim();
      if (!t) return;
      this.cfg.secoes = [...(this.cfg.secoes || []), { id: `sec-${Date.now()}`, titulo: t, fechada: false }];
      gravar(this.cfg); this.desenhar(); return;
    }
    if (a === "alt-sec") {
      this.cfg.secoes = (this.cfg.secoes || []).map((x) => (x.id === id ? { ...x, fechada: !x.fechada } : x));
      gravar(this.cfg); this.desenhar(); this.armar(); return;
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
    if (a === "ocultar-preset") { this.cfg.ocultar = Number(el.dataset.v); gravar(this.cfg); return this.desenhar(); }
    if (a === "restaurar") { this.confirmaRestaurar = true; return this.desenhar(); }
    if (a === "restaurar-nao") { this.confirmaRestaurar = false; return this.desenhar(); }
    if (a === "restaurar-sim") { this.cfg = { ...PADRAO }; gravar(this.cfg); this.confirmaRestaurar = false; this.desenhar(); }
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
    else if (t.dataset.pick) { const en = this.catalogo().find((x) => x.chave === t.dataset.pick); if (en) { this.alternar(en, t.checked); this.desenhar(); } return; }
    else return;
    gravar(this.cfg); this.desenhar();
  }

  // ---- peças da tela de configuração
  linhaCatalogo(en, lista) {
    const on = this.escolhido(en, lista), dup = on && en.nativa;
    const tag = en.nativa ? `<span class="tag" title="Este item já aparece no menu lateral do Home Assistant"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>No menu lateral</span>` : "";
    const tagTopo = en.cat === "tela" && en.topo ? `<span class="tag" title="Esta tela aparece nas abas do topo do dashboard. Para esconder de lá, ponha visible: false na tela (YAML)."><ha-icon icon="mdi:alert-circle-outline"></ha-icon>Na barra do topo</span>` : "";
    const rem = en.extraId ? `<button class="mini" data-acao="remover" data-id="${esc(en.extraId)}" title="Apagar este atalho">✕</button>` : "";
    const abrirBt = `<button class="mini" data-acao="abrir-pag" data-caminho="${esc(en.caminho)}" title="Abrir esta página" aria-label="Abrir ${esc(en.titulo)}"><ha-icon icon="mdi:open-in-new" style="--mdc-icon-size:18px"></ha-icon></button>`;
    return `<label class="row${on ? " on" : ""}${dup ? " dup" : ""}"><ha-icon icon="${esc(en.icone)}"></ha-icon><span class="txt"><b>${esc(en.titulo)}</b><small>${esc(en.caminho)}</small></span>${tag}${tagTopo}${rem}${abrirBt}<span class="sw"><input type="checkbox" data-pick="${esc(en.chave)}" ${on ? "checked" : ""} aria-label="${esc(en.titulo)}"><i></i></span></label>`;
  }
  htmlCatalogo() {
    const lista = this.paineis(), cat = this.catalogo(), q = norm(this.busca), f = this.filtro;
    const passa = (en) => !q || norm(`${en.titulo} ${en.caminho} ${en.sub || ""} ${en.grupo || ""}`).includes(q);
    const quer = (c) => f === "todos" || f === c;
    const partes = [];
    const cabeca = (titulo, itens, desc) => `<h4>${esc(titulo)} <small>${itens.filter((x) => this.escolhido(x, lista)).length} de ${itens.length} na gaveta</small></h4>${desc ? `<p class="d">${desc}</p>` : ""}`;

    const padrao = cat.filter((x) => x.cat === "padrao").sort(az);
    if (quer("padrao") && padrao.some(passa)) partes.push(`<section class="grp">${cabeca("Menu padrão do Home Assistant", padrao, "Os itens do menu lateral. Os marcados com <b>No menu lateral</b> já aparecem lá: colocar de novo na gaveta repete.")}<div class="rows">${padrao.filter(passa).map((x) => this.linhaCatalogo(x, lista)).join("")}</div></section>`);

    const conf = cat.filter((x) => x.cat === "config");
    if (quer("config") && conf.some(passa)) {
      const subs = [...new Set(conf.map((x) => x.sub))];
      partes.push(`<section class="grp">${cabeca("Configurações", conf, "As páginas de dentro de Configurações, no mesmo agrupamento do Home Assistant.")}${subs.map((sb) => {
        const its = conf.filter((x) => x.sub === sb && passa(x)).sort(az);
        return its.length ? `<div class="sub">${esc(sb)}</div><div class="rows">${its.map((x) => this.linhaCatalogo(x, lista)).join("")}</div>` : "";
      }).join("")}</section>`);
    }

    const dash = cat.filter((x) => x.cat === "dash").sort(az), telas = cat.filter((x) => x.cat === "tela");
    if (quer("dash") && (dash.some(passa) || telas.some(passa) || !this.views)) {
      let h = `<section class="grp">${cabeca("Dashboards e telas", [...dash, ...telas], "Os painéis que você criou e as telas (abas) de dentro de cada um.")}`;
      if (dash.some(passa)) h += `<div class="sub">Dashboards</div><div class="rows">${dash.filter(passa).map((x) => this.linhaCatalogo(x, lista)).join("")}</div>`;
      const grupos = [...new Set(telas.map((x) => x.grupo))].sort((a, b) => String(a).localeCompare(String(b), "pt-BR", { sensitivity: "base" }));
      if (!this.views) h += `<div class="sub">Telas</div><p class="d">Carregando as telas dos seus dashboards…</p>`;
      else if (grupos.length) {
        h += `<div class="sub">Telas de cada dashboard</div><div class="rows">`;
        grupos.forEach((g) => {
          const todas = telas.filter((x) => x.grupo === g).sort(az), vis = todas.filter(passa);
          if (!vis.length) return;
          // abre sozinho o dashboard que já tem telas na gaveta; tocar no título inverte (abre/fecha)
          const aberto = q ? true : (todas.some((x) => this.escolhido(x, lista)) !== this.abertos.has(g));
          h += `<div class="acc"><div class="acc-h ${aberto ? "" : "fechado"}" data-acao="alt-dash" data-id="${esc(g)}"><ha-icon icon="mdi:chevron-down"></ha-icon><span>${esc(g)}</span><small>${todas.filter((x) => this.escolhido(x, lista)).length}/${todas.length}</small></div>${aberto ? vis.map((x) => this.linhaCatalogo(x, lista)).join("") : ""}</div>`;
        });
        h += `</div>`;
      }
      partes.push(h + `</section>`);
    }

    const pers = cat.filter((x) => x.cat === "pers").sort(az);
    if (quer("pers") && pers.some(passa)) partes.push(`<section class="grp">${cabeca("Atalhos personalizados", pers)}<div class="rows">${pers.filter(passa).map((x) => this.linhaCatalogo(x, lista)).join("")}</div></section>`);

    return partes.join("") || `<div class="vazio-cfg">Nada encontrado${q ? ` para “${esc(this.busca)}”` : ""}.</div>`;
  }
  atualizaCatalogo() { const c = this.sr.querySelector("#cat"); if (c) c.innerHTML = this.htmlCatalogo(); }

  htmlAtalhos() {
    const lista = this.paineis(), cat = this.catalogo();
    const doGrupo = (c) => cat.filter((x) => (c === "dash" ? x.cat === "dash" || x.cat === "tela" : x.cat === c));
    const cont = (c) => { const its = doGrupo(c); return `${its.filter((x) => this.escolhido(x, lista)).length}/${its.length}`; };
    const chips = [["todos", "Tudo"], ["padrao", "Menu padrão"], ["config", "Configurações"], ["dash", "Dashboards e telas"], ["pers", "Personalizados"]]
      .filter(([c]) => c === "todos" || doGrupo(c).length)
      .map(([c, n]) => `<button class="chip ${this.filtro === c ? "ativo" : ""}" data-acao="filtro" data-id="${c}">${n}${c === "todos" ? "" : ` <small>${cont(c)}</small>`}</button>`).join("");
    const dups = cat.filter((x) => x.painel && x.nativa && this.escolhido(x, lista));
    const dupsTopo = cat.filter((x) => x.cat === "tela" && x.topo && this.escolhido(x, lista));
    const avisoTopo = dupsTopo.length ? `<div class="aviso-dup"><ha-icon icon="mdi:information-outline" style="color:var(--warning-color,#ffa600)"></ha-icon><span><b>${dupsTopo.length} ${dupsTopo.length === 1 ? "tela aparece" : "telas aparecem"} também na barra do topo</b> (${dupsTopo.slice(0, 4).map((x) => esc(x.titulo)).join(", ")}${dupsTopo.length > 4 ? "…" : ""}). Para ficar só na gaveta, ponha <code>visible: false</code> na tela.</span></div>` : "";
    const aviso = dups.length ? `<div class="aviso-dup"><ha-icon icon="mdi:alert-circle-outline" style="color:var(--warning-color,#ffa600)"></ha-icon><span><b>${dups.length} ${dups.length === 1 ? "atalho repete" : "atalhos repetem"} o menu lateral</b> (${dups.slice(0, 4).map((x) => esc(x.titulo)).join(", ")}${dups.length > 4 ? "…" : ""}). Na gaveta eles ficam duplicados.</span><button class="btn sec2 peq" data-acao="tirar-repetidos">Tirar os repetidos</button></div>` : "";
    const icone = customElements.get("ha-icon-picker") ? `<ha-icon-picker id="novo-icone" label="Ícone (busque pelo nome)" class="larga"></ha-icon-picker>` : `<input class="campo larga" type="text" id="novo-icone" placeholder="mdi:music">`;
    return `<h2 class="h2">Escolha os atalhos</h2>
      <p class="lead">Ligue o que você quer ver na gaveta. Cada grupo está em ordem alfabética.</p>
      ${aviso}${avisoTopo}
      <div class="busca"><ha-icon icon="mdi:magnify"></ha-icon><input id="busca" type="search" placeholder="Buscar atalho, página ou tela…" value="${esc(this.busca)}" autocomplete="off"></div>
      <div class="chips">${chips}</div>
      <div id="cat">${this.htmlCatalogo()}</div>
      <div class="card"><h3>Atalho personalizado</h3><p class="d">Para qualquer endereço do Home Assistant que não está na lista.</p>
        <div class="mais"><input class="campo" type="text" id="novo-titulo" placeholder="Nome"><input class="campo" type="text" id="novo-caminho" placeholder="/lovelace/musica">${icone}</div>
        <div class="rodape" style="margin-top:12px;justify-content:flex-end"><button class="btn" data-acao="adicionar">Adicionar atalho</button></div></div>
      <div class="rodape"><span></span><button class="btn" data-acao="passo" data-id="secoes">Próximo: Seções →</button></div>`;
  }
  htmlSecoes() {
    const secoes = this.cfg.secoes || [], lista = this.paineis().filter((p) => p.visivel);
    const linhas = secoes.map((x, i) => `<div class="ln"><ha-icon icon="mdi:folder-outline"></ha-icon><input class="campo" type="text" data-secnome="${esc(x.id)}" value="${esc(x.titulo)}" aria-label="Nome da seção">
        <span class="tag" style="background:var(--secondary-background-color,rgba(128,128,128,.15));color:inherit">${lista.filter((p) => p.secao === x.id).length} atalhos</span>
        <button class="mini" data-acao="sec-sobe" data-id="${esc(x.id)}" ${i === 0 ? "disabled" : ""} title="Subir">▲</button><button class="mini" data-acao="sec-desce" data-id="${esc(x.id)}" ${i === secoes.length - 1 ? "disabled" : ""} title="Descer">▼</button>
        <button class="mini" data-acao="sec-remover" data-id="${esc(x.id)}" title="Apagar a seção (os atalhos voltam para o topo)">✕</button></div>`).join("");
    return `<h2 class="h2">Crie seções</h2>
      <p class="lead">Seções são grupos que você recolhe e abre na gaveta, como no Slack (Casa, Energia, Vídeos…). É opcional: sem seções, os atalhos ficam numa lista só.</p>
      <div class="card"><h3>Suas seções</h3><p class="d">Edite o nome, mude a ordem ou apague. Apagar uma seção não apaga os atalhos.</p>
        ${secoes.length ? `<div class="rows">${linhas}</div>` : `<div class="vazio-cfg">Nenhuma seção ainda.</div>`}
        <div class="fila" style="margin-top:12px"><input class="campo" style="flex:1" type="text" id="nova-secao" placeholder="Nova seção (ex.: Casa, Energia)"><button class="btn" data-acao="nova-secao">Criar seção</button></div></div>
      <div class="rodape"><button class="btn sec2" data-acao="passo" data-id="atalhos">← Atalhos</button><button class="btn" data-acao="passo" data-id="organizar">Próximo: Organizar →</button></div>`;
  }
  htmlOrganizar() {
    const secoes = this.cfg.secoes || [], ids = new Set(secoes.map((x) => x.id)), lista = this.paineis(), vis = lista.filter((p) => p.visivel);
    const opcoes = (atual) => `<option value="">Sem seção</option>${secoes.map((x) => `<option value="${esc(x.id)}" ${x.id === atual ? "selected" : ""}>${esc(x.titulo)}</option>`).join("")}`;
    const bloco = (titulo, itens) => {
      if (!itens.length && titulo !== "Sem seção") return "";
      return `<div class="sub">${esc(titulo)}</div><div class="rows">${itens.length ? itens.map((p, i) => `<div class="ln"><ha-icon icon="${esc(p.icone)}"></ha-icon><span class="nm">${esc(p.titulo)}</span><button class="mini" data-acao="abrir-pag" data-caminho="${esc(p.caminho)}" title="Abrir esta página" aria-label="Abrir ${esc(p.titulo)}"><ha-icon icon="mdi:open-in-new" style="--mdc-icon-size:18px"></ha-icon></button>${!p.extra && this.naNativa(p.id) ? `<span class="tag" title="Já aparece no menu lateral do Home Assistant"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>No menu lateral</span>` : ""}${p.extra && this.noTopo(p.caminho) ? `<span class="tag" title="Aparece também nas abas do topo do dashboard"><ha-icon icon="mdi:alert-circle-outline"></ha-icon>Na barra do topo</span>` : ""}
        ${secoes.length ? `<select data-secde="${esc(p.id)}" aria-label="Seção de ${esc(p.titulo)}">${opcoes(ids.has(p.secao) ? p.secao : "")}</select>` : ""}
        <button class="mini" data-acao="sobe" data-id="${esc(p.id)}" ${i === 0 ? "disabled" : ""} title="Subir">▲</button><button class="mini" data-acao="desce" data-id="${esc(p.id)}" ${i === itens.length - 1 ? "disabled" : ""} title="Descer">▼</button>
        <button class="mini" data-acao="tirar" data-id="${esc(p.extra ? `c:${p.caminho}` : `p:${p.id}`)}" title="Tirar da gaveta">✕</button></div>`).join("") : `<div class="vazio-cfg">Nenhum atalho aqui.</div>`}</div>`;
    };
    const soltos = vis.filter((p) => !ids.has(p.secao));
    return `<h2 class="h2">Organize a gaveta</h2>
      <p class="lead">Mude a ordem e escolha a seção de cada atalho. A prévia ao lado mostra como fica.</p>
      <div class="fila" style="margin-bottom:6px"><button class="btn sec2 peq" data-acao="ordenar-az">Ordenar de A a Z</button><span style="color:var(--ds-mut);font-size:13px">${vis.length} ${vis.length === 1 ? "atalho" : "atalhos"} na gaveta</span></div>
      ${vis.length ? bloco("Sem seção", soltos) + secoes.map((sc) => bloco(sc.titulo, vis.filter((p) => p.secao === sc.id))).join("") : `<div class="vazio-cfg">Nenhum atalho escolhido. Volte à etapa Atalhos.</div>`}
      <div class="rodape"><button class="btn sec2" data-acao="passo" data-id="secoes">← Seções</button><button class="btn" data-acao="passo" data-id="comportamento">Próximo: Comportamento →</button></div>`;
  }
  htmlComportamento() {
    const esq = this.cfg.lado !== "direita", seg = Number(this.cfg.ocultar) || 0;
    const radio = (nome, valor, texto, marcado) => `<label><input type="radio" name="${nome}" data-cfg="${nome}" value="${valor}" ${marcado ? "checked" : ""}><span>${texto}</span></label>`;
    const preset = (v, t) => `<button class="chip ${seg === v ? "ativo" : ""}" data-acao="ocultar-preset" data-v="${v}">${t}</button>`;
    return `<h2 class="h2">Comportamento</h2>
      <p class="lead">Como a gaveta abre, quando ela fecha e de que lado da tela fica.</p>
      <div class="card"><h3>Como abrir</h3><p class="d">Pela aba colorida na borda da tela.</p>
        <div class="seg" role="radiogroup">${radio("abrir", "clique", "Clicar na aba", this.cfg.abrir === "clique")}${radio("abrir", "hover", "Passar o mouse na aba", this.cfg.abrir === "hover")}</div></div>
      <div class="card"><h3>Fechar sozinha</h3><p class="d">Tempo sem mexer até a gaveta se fechar. Em “Nunca”, ela só fecha ao clicar fora ou apertar Esc.</p>
        <div class="chips" style="margin-bottom:10px">${preset(0, "Nunca")}${preset(5, "5 s")}${preset(10, "10 s")}${preset(30, "30 s")}</div>
        <div class="fila">Outro valor: <input class="campo num-campo" type="number" min="0" max="120" data-cfg="ocultar" value="${seg}" aria-label="Segundos para fechar"> segundos</div></div>
      <div class="card"><h3>Lado da tela</h3><p class="d">Onde ficam a aba e a gaveta.</p>
        <div class="seg" role="radiogroup">${radio("lado", "esquerda", "Esquerda", esq)}${radio("lado", "direita", "Direita", !esq)}</div></div>
      <div class="card"><h3>Restaurar padrão</h3><p class="d">Apaga sua escolha de atalhos, seções e opções desta gaveta.</p>
        ${this.confirmaRestaurar ? `<div class="fila"><b>Apagar tudo e voltar ao padrão?</b><button class="btn peri peq" data-acao="restaurar-sim">Sim, restaurar</button><button class="btn sec2 peq" data-acao="restaurar-nao">Cancelar</button></div>` : `<button class="btn sec2 peq" data-acao="restaurar">Restaurar padrão…</button>`}</div>
      <div class="rodape"><button class="btn sec2" data-acao="passo" data-id="organizar">← Organizar</button><button class="btn" data-acao="cfg-fechar">Concluir</button></div>`;
  }
  htmlTela(itens) {
    const lista = this.paineis(), escolhidos = lista.filter((p) => p.visivel).length, nsec = (this.cfg.secoes || []).length;
    const qt = { atalhos: escolhidos, secoes: nsec };
    const corpo = { atalhos: () => this.htmlAtalhos(), secoes: () => this.htmlSecoes(), organizar: () => this.htmlOrganizar(), comportamento: () => this.htmlComportamento() }[this.passo]();
    return `<div class="ct" role="dialog" aria-label="Configurar a gaveta">
      <div class="ct-top"><button class="bt" data-acao="cfg-fechar" title="Fechar (Esc)"><ha-icon icon="mdi:arrow-left"></ha-icon></button><h1>Configurar a gaveta</h1><span class="legenda">As mudanças valem na hora.</span><button class="btn" data-acao="cfg-fechar">Concluir</button></div>
      <div class="ct-corpo">
        <nav class="ct-nav" aria-label="Etapas">${PASSOS.map((p, i) => `<button class="passo ${this.passo === p.id ? "ativo" : ""}" data-acao="passo" data-id="${p.id}"><span class="num">${i + 1}</span><span class="tx"><b>${p.titulo}</b><small>${p.desc}</small></span>${qt[p.id] !== undefined ? `<span class="qt">${qt[p.id]}</span>` : ""}</button>`).join("")}</nav>
        <main class="ct-main"><div class="col">${corpo}</div></main>
        <aside class="ct-prev"><div class="rot">Prévia da gaveta</div><div class="mock">${itens}</div></aside>
      </div></div>`;
  }

  // ---- desenho
  desenhar() {
    const rolagem = this.sr?.querySelector(".ct-main")?.scrollTop || 0;
    const rolPrev = this.sr?.querySelector(".ct-prev")?.scrollTop || 0;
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
    const itens = (soltos + blocos) || `<div class="vazio">Nenhum atalho escolhido. Toque na engrenagem para escolher.</div>`;
    this.raiz.className = `raiz ${esq ? "esq" : "dir"} ${this.aberta ? "aberta" : ""}`;
    this.raiz.innerHTML = `
      <div class="zona">
      <button class="aba" data-acao="aba" title="Abrir menu extra"><ha-icon icon="${esq ? "mdi:chevron-right" : "mdi:chevron-left"}"></ha-icon></button>
      <div class="fundo" data-acao="fundo"></div>
      <div class="gaveta">
        <div class="topo"><h2>Atalhos</h2>
          <button class="bt" data-acao="cfg" title="Configurar"><ha-icon icon="mdi:cog"></ha-icon></button>
          <button class="bt" data-acao="fechar" title="Fechar"><ha-icon icon="mdi:close"></ha-icon></button></div>
        <div class="lista">${itens}</div>
      </div></div>${this.modoCfg ? this.htmlTela(itens) : ""}`;
    const pk = this.sr.querySelector("ha-icon-picker"); if (pk) pk.hass = hass();
    const m = this.sr.querySelector(".ct-main"); if (m) m.scrollTop = this._topo ? 0 : rolagem;
    const pv = this.sr.querySelector(".ct-prev"); if (pv) pv.scrollTop = rolPrev;
    this._topo = false;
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
