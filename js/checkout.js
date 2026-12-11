const PERMITIDOS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "fbclid", "src", "sck", "xcod",
];

export function urlCheckout(base, busquedaPagina) {
  let url;
  try {
    url = new URL(base);
  } catch {
    return "#oferta"; // link ainda pendente ou inválido: mantém o visitante na oferta
  }
  let pagina;
  try {
    pagina = new URLSearchParams(busquedaPagina || "");
  } catch {
    return base;
  }
  let cambiado = false;
  for (const clave of PERMITIDOS) {
    const valor = pagina.get(clave);
    if (valor !== null && valor !== "") {
      url.searchParams.set(clave, valor);
      cambiado = true;
    }
  }
  return cambiado ? url.toString() : base;
}

// Marca a visita no link do checkout (sck=rc + 24 hex). A Hotmart devolve o sck no aviso de venda
// e o nosso servidor liga a compra à visita. Só é chamada depois de "aceptado".
export function conMarcaVisita(destino, vid) {
  if (typeof vid !== "string" || !/^[0-9a-f]{64}$/.test(vid)) return destino;
  let url;
  try {
    url = new URL(destino);
  } catch {
    return destino;
  }
  if (url.searchParams.get("sck")) return destino;
  url.searchParams.set("sck", "rc" + vid.slice(0, 24));
  return url.toString();
}

// Grava no src do checkout o botão que levou o visitante à oferta. A Hotmart mostra o src
// no relatório de vendas e de abandono, sem depender de cookie nem do Clarity.
export function conBoton(destino, boton) {
  let url;
  try {
    url = new URL(destino);
  } catch {
    return destino;
  }
  const nome = typeof boton === "string" && /^[a-z0-9-]{1,40}$/.test(boton) ? boton : "sem-nome";
  const anterior = url.searchParams.get("src");
  url.searchParams.set("src", anterior ? `${anterior}.${nome}` : nome);
  return url.toString();
}

const FORMATO =new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 2,
});

export function formatearPrecio(n) {
  return FORMATO.format(n).replace(/ /g, " ");
}
