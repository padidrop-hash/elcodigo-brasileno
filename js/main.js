// Liga a página: preços, checkout com UTMs, cookies + pixel, vídeos e interações.
import { CONFIG } from "./config.js";
import { urlCheckout, formatearPrecio, conMarcaVisita, conBoton } from "./checkout.js";
import { crearEstadoConsentimiento } from "./consentimiento.js";
import { crearPixel, inyectarScriptFbq } from "./pixel.js";
import { idsMeta, crearEnviador, idVisitante, gerarVid } from "./servidor.js";
import { activarClarity, inyectarScriptClarity } from "./clarity.js";
import { REGATES } from "./regates.js";
import { buscarSituacion, vistaPasos } from "./situaciones.js";
import { reproducirSeguro, observarVideos, cambiarVideo } from "./video.js";
import { iniciarAnimaciones } from "./animaciones.js";
import { rotuloEnTiempo } from "./rotulos.js";
import { instalarSalida } from "./salida.js";

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

function obtenerStorage() {
  try {
    return window.localStorage;
  } catch {
    return null; // Safari privado / cookies bloqueadas
  }
}
const consentimiento = crearEstadoConsentimiento(obtenerStorage());

// Preços
for (const el of $$("[data-precio]")) {
  const plan = el.dataset.precio;
  if (plan in CONFIG.precios) el.textContent = formatearPrecio(CONFIG.precios[plan]);
}

// Preço âncora riscado (5× o preço do plano, pedido do dono 13/12/2026)
for (const el of $$("[data-precio-ancora]")) {
  const plan = el.dataset.precioAncora;
  if (plan in CONFIG.precios) el.querySelector("s").textContent = formatearPrecio(CONFIG.precios[plan] * 5);
}

// Pixel (só existe depois de "aceptado")
let pixel = { activo: false, track() {} };
let ids = { fbp: null, fbc: null, vid: null };
function prepararIdsMeta() {
  ids = idsMeta({
    cookie: document.cookie,
    busqueda: location.search,
    ahora: Date.now(),
    aleatorio: () => Math.floor(Math.random() * 2147483647),
  });
  const dominio = location.hostname.endsWith("vbuenos.com") ? "; domain=vbuenos.com" : "";
  for (const [nombre, valor] of ids.gravar) {
    document.cookie = `${nombre}=${valor}; max-age=7776000; path=/; SameSite=Lax; Secure${dominio}`;
  }
  const visitante = idVisitante({ cookie: document.cookie, gerar: () => gerarVid() });
  ids.vid = visitante.vid;
  if (visitante.gravar) {
    document.cookie = `rc_vid=${visitante.vid}; max-age=31536000; path=/; SameSite=Lax; Secure${dominio}`;
  }
}
function activarPixel() {
  if (consentimiento.valor === "aceptado") prepararIdsMeta(); // cookies da Meta só com "aceptado"
  pixel = crearPixel({
    id: CONFIG.pixelId,
    consentimiento: consentimiento.valor,
    inyectarScript: (id) => inyectarScriptFbq(id, window, document, ids.vid ? { external_id: ids.vid } : null),
    enviarServidor: crearEnviador({
      endpoint: CONFIG.eventos,
      fetch: (...a) => fetch(...a),
      contexto: () => ({ event_source_url: location.href, fbp: ids.fbp, fbc: ids.fbc, vid: ids.vid }),
    }),
  });
  pixel.track("PageView");
  pixel.track("ViewContent", { content_name: "El Codigo Brasileno", currency: "EUR", value: CONFIG.precios.completo });
}
function activarMedicion() {
  activarPixel();
  activarClarity({ id: CONFIG.clarityId, consentimiento: consentimiento.valor, inyectar: (id) => inyectarScriptClarity(id) });
}
activarMedicion();

// Qual botão levou à oferta (só em memória, sem cookie). Quem chega rolando fica como "rolando".
let botonOferta = "rolando";
for (const a of $$("[data-cta]")) a.addEventListener("click", () => { botonOferta = a.dataset.cta; });

// Botões de compra
for (const a of $$("[data-checkout]")) {
  const plan = a.dataset.plan;
  const destino = urlCheckout(CONFIG.checkout[plan] ?? "", location.search);
  a.href = conBoton(conMarcaVisita(destino, ids.vid), botonOferta, location.search);
  a.addEventListener("click", () => {
    if (destino.startsWith("#")) return; // checkout ainda pendente: fica na oferta
    // quem aceitou depois de a página carregar também leva a marca; o src diz qual botão o trouxe
    a.href = conBoton(conMarcaVisita(destino, ids.vid), botonOferta, location.search);
    pixel.track("InitiateCheckout", { value: CONFIG.precios[plan], currency: "EUR", content_name: plan });
  });
}

// Banner de cookies
const banner = $("#cookies");
if (consentimiento.valor === null) banner.hidden = false;
for (const b of $$("[data-cookies]", banner)) {
  b.addEventListener("click", () => {
    const valor = b.dataset.cookies;
    const estabaActivo = pixel.activo;
    consentimiento.elegir(valor); // vale nesta visita mesmo se não gravar
    banner.hidden = true;
    if (valor === "aceptado" && !estabaActivo) activarMedicion();
    if (valor === "rechazado" && estabaActivo) location.reload(); // descarrega o pixel
  });
}
for (const b of $$("[data-abrir-cookies]")) b.addEventListener("click", () => { banner.hidden = false; });

// Vídeos: carga lazy, autoplay com plano B
observarVideos(document, (cb) => new IntersectionObserver(cb, { rootMargin: "200px 0px" }), {
  esMovil: matchMedia("(max-width: 759px)").matches,
});
for (const b of $$(".video__play")) {
  b.addEventListener("click", () => {
    const caja = b.closest(".video");
    const video = $("video", caja);
    if (!video.src && video.dataset.src) {
      video.src = video.dataset.src;
      video.load();
    }
    reproducirSeguro(video, caja);
  });
}

// Vídeo A/B do topo: o rótulo acompanha a toma que está passando
for (const video of $$("video[data-rotulos]")) {
  const rotulo = $("[data-rotulo]", video.closest(".movil"));
  if (!rotulo) continue;
  const corte = Number(video.dataset.rotulos);
  let actual = "a";
  video.addEventListener("timeupdate", () => {
    const toma = rotuloEnTiempo(video.currentTime, corte);
    if (toma === actual) return;
    actual = toma;
    rotulo.dataset.toma = toma;
    $("[data-rotulo-letra]", rotulo).textContent = toma.toUpperCase();
    $("[data-rotulo-texto]", rotulo).textContent = rotulo.dataset[toma];
  });
}

// Interação 1: situações
const videoSituacion = $("#video-situacion");
const nombreSituacion = $("#nombre-situacion");
const pasosSituacion = $("#pasos-situacion");
const chips = $$("[data-situacion]");

export function mostrarSituacion(id) {
  const s = buscarSituacion(id);
  if (!s) return;
  for (const c of chips) c.setAttribute("aria-pressed", String(c.dataset.situacion === id));
  nombreSituacion.textContent = REGATES.find((r) => r.id === s.regateId)?.nombre ?? "";
  const vista = vistaPasos(s);
  const items = vista.pasos.map((p) => Object.assign(document.createElement("li"), { textContent: p }));
  if (vista.bloqueado) items.push(Object.assign(document.createElement("li"), { className: "pasos__bloqueado", textContent: vista.bloqueado }));
  pasosSituacion.replaceChildren(...items);
  videoSituacion.closest(".escenario__video").classList.toggle("escenario__video--borroso", !s.gratis);
  cambiarVideo(videoSituacion, `media/regates/${s.regateId}`);
}
for (const c of chips) {
  c.addEventListener("click", () => {
    const cambiar = () => mostrarSituacion(c.dataset.situacion);
    if (window.rcTransicion) window.rcTransicion($(".escenario"), cambiar);
    else cambiar();
  });
}

// Interação 2: a aula grátis usa os controles nativos do vídeo (tem narração), sem JS.

// Barra fixa: some enquanto a oferta está na tela (os botões dos planos já estão ali)
const fija = $(".fija");
const oferta = $("#oferta");
if (fija && oferta && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => fija.classList.toggle("fija--oculta", e.isIntersecting)).observe(oferta);
}

// Back redirect: 1ª tentativa de voltar mostra um aviso (versão "precio" se a pessoa viu os planes)
const salida = $("#salida");
const planes = $(".planes");
let vioPlanes = false;
if (planes && "IntersectionObserver" in window) {
  new IntersectionObserver(([e]) => { if (e.isIntersecting) vioPlanes = true; }).observe(planes);
}
for (const a of $$("[data-checkout]")) a.addEventListener("click", () => { vioPlanes = true; });
// O Chrome pula, no "voltar", entradas criadas antes de a pessoa tocar na página: só arma depois do 1º toque.
function armarSalida() {
  let sesion = null;
  try { sesion = window.sessionStorage; } catch { /* Safari privado */ }
  instalarSalida({
    history: window.history,
    storage: sesion,
    escutar: (f) => window.addEventListener("popstate", f),
    vioPrecio: () => vioPlanes,
    mostrar: (variante) => {
      for (const caja of $$("[data-salida-variante]", salida)) caja.hidden = caja.dataset.salidaVariante !== variante;
      salida.setAttribute("aria-labelledby", `salida-titulo-${variante}`);
      salida.showModal();
    },
  });
}
if (salida && typeof salida.showModal === "function") {
  const eventos = ["pointerup", "keydown"];
  const primeiroToque = () => {
    for (const ev of eventos) window.removeEventListener(ev, primeiroToque, true);
    armarSalida();
  };
  for (const ev of eventos) window.addEventListener(ev, primeiroToque, true);
  for (const b of $$("[data-salida-cerrar]", salida)) b.addEventListener("click", () => salida.close());
  for (const b of $$("[data-salida-salir]", salida)) {
    b.addEventListener("click", () => { salida.close(); window.history.back(); });
  }
}

// Animação (opcional: se falhar, a página segue funcionando)
try {
  iniciarAnimaciones(window.gsap, window.ScrollTrigger, document);
} catch (e) {
  console.warn("animaciones:", e);
}
