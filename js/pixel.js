// O pixel do Meta só existe com consentimento "aceptado" e um id real.
export function crearPixel({ id, consentimiento, inyectarScript }) {
  const valido = typeof id === "string" && id !== "" && !id.startsWith("{{PENDIENTE");
  if (consentimiento !== "aceptado" || !valido || typeof inyectarScript !== "function") {
    return { activo: false, track() {} };
  }
  const fbq = inyectarScript(id);
  return {
    activo: true,
    track(evento, datos) {
      if (datos === undefined) fbq("track", evento);
      else fbq("track", evento, datos);
    },
  };
}

// Snippet padrão do Meta, só chamado por crearPixel depois do consentimento.
export function inyectarScriptFbq(id, win = window, doc = document) {
  if (!win.fbq) {
    const n = (win.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!win._fbq) win._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const s = doc.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    doc.head.appendChild(s);
  }
  win.fbq("init", id);
  return (...args) => win.fbq(...args);
}
