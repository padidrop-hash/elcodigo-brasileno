// Ponte da página com o servidor de eventos (API de Conversões). Só é usada depois de "aceptado".

export function leerCookie(cookies, nombre) {
  for (const parte of String(cookies || "").split(";")) {
    const i = parte.indexOf("=");
    if (i > 0 && parte.slice(0, i).trim() === nombre) return parte.slice(i + 1).trim();
  }
  return null;
}

// _fbp identifica o navegador; _fbc guarda o clique do anúncio (fbclid). Mesmo formato do pixel da Meta,
// que reaproveita esses cookies se já existirem. Devolve também o que precisa ser gravado.
export function idsMeta({ cookie, busqueda, ahora, aleatorio }) {
  const gravar = [];
  let fbp = leerCookie(cookie, "_fbp");
  if (!fbp) {
    fbp = `fb.1.${ahora}.${aleatorio()}`;
    gravar.push(["_fbp", fbp]);
  }
  let fbc = leerCookie(cookie, "_fbc");
  let fbclid = null;
  try {
    fbclid = new URLSearchParams(busqueda || "").get("fbclid");
  } catch {
    fbclid = null;
  }
  if (fbclid && /^[A-Za-z0-9_-]{1,500}$/.test(fbclid) && !(fbc && fbc.endsWith(`.${fbclid}`))) {
    fbc = `fb.1.${ahora}.${fbclid}`;
    gravar.push(["_fbc", fbc]);
  }
  return { fbp, fbc, gravar };
}

// Identificador anônimo do visitante (64 hex aleatórios), o mesmo no pixel, no servidor e na compra.
export function idVisitante({ cookie, gerar }) {
  const atual = leerCookie(cookie, "rc_vid");
  if (atual && /^[0-9a-f]{64}$/.test(atual)) return { vid: atual, gravar: null };
  const vid = gerar();
  return { vid, gravar: ["rc_vid", vid] };
}

export function gerarVid(c = globalThis.crypto) {
  const b = new Uint8Array(32);
  c.getRandomValues(b);
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// text/plain evita a requisição prévia (preflight) do navegador; keepalive deixa o clique no
// botão de compra chegar mesmo com a troca de página para o checkout.
export function crearEnviador({ endpoint, fetch, contexto }) {
  if (!endpoint) return () => {};
  return (evento) => {
    const ctx = contexto();
    const corpo = { ...evento, event_source_url: ctx.event_source_url };
    if (ctx.fbp) corpo.fbp = ctx.fbp;
    if (ctx.fbc) corpo.fbc = ctx.fbc;
    if (ctx.vid) corpo.vid = ctx.vid;
    Promise.resolve(
      fetch(endpoint, {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify(corpo),
      }),
    ).catch(() => {});
  };
}
