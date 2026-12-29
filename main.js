/* ============ MEU ZAP (.exe) - VERSÃO 1 ============ */
/* Abre o WhatsApp Web oficial numa janela própria */
const { app, BrowserWindow, shell, session } = require("electron");

/* ENDEREÇO DO WHATSAPP: não troque, é o oficial */
const SITE = "https://web.whatsapp.com";

/* o programa se apresenta como o Chrome, para o WhatsApp aceitar */
app.userAgentFallback = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" +
  process.versions.chrome.split(".")[0] + ".0.0.0 Safari/537.36";

let janela = null;
const doWhatsApp = url => (url || "").startsWith(SITE);

function criarJanela() {
  janela = new BrowserWindow({
    /* TAMANHO QUANDO NÃO ESTÁ MAXIMIZADA: troque os números abaixo */
    width: 1100,
    height: 750,
    autoHideMenuBar: true
  });
  janela.maximize(); /* abre ocupando a tela toda */

  /* links de fora abrem no seu navegador normal */
  janela.webContents.setWindowOpenHandler(({ url }) => {
    if (doWhatsApp(url)) return { action: "allow" };
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  janela.webContents.on("will-navigate", (e, url) => {
    if (!doWhatsApp(url)) e.preventDefault();
  });

  /* se a internet falhar, tenta de novo em 5 segundos */
  janela.webContents.on("did-fail-load", (e, codigo, texto, url, principal) => {
    if (principal && codigo !== -3) setTimeout(() => janela && janela.loadURL(SITE), 5000);
  });

  janela.on("closed", () => { janela = null; });
  janela.loadURL(SITE);
}

/* só deixa abrir o programa uma vez */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!janela) return;
    if (janela.isMinimized()) janela.restore();
    janela.focus();
  });
  app.whenReady().then(() => {
    app.setAppUserModelId("com.meuapp.meuzap"); /* avisos do Windows */
    /* microfone, câmera e avisos: só para o WhatsApp */
    session.defaultSession.setPermissionRequestHandler((conteudo, permissao, responder, detalhes) =>
      responder(doWhatsApp(detalhes.requestingUrl)));
    criarJanela();
  });
  app.on("window-all-closed", () => app.quit());
}
