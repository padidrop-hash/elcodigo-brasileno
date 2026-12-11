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

// Grava no src do checkout o botão que levou o visitante à oferta e as UTMs do anúncio.
// A Hotmart não guarda UTM, mas devolve o src na venda ("Origem") e no webhook; o nosso
// servidor separa os pedaços. Formato: botao.o-<source>.m-<medium>.c-<campaign>.s-<term>.a-<content>
const PEDACOS_UTM = [["o", "utm_source"], ["m", "utm_medium"], ["c", "utm_campaign"], ["s", "utm_term"], ["a", "utm_content"]];
const limpar = (v, max) =>
  String(v).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, max).replace(/-+$/, "");

export function conBoton(destino, boton, busquedaPagina = "") {
  let url;
  try {
    url = new URL(destino);
  } catch {
    return destino;
  }
  const nome = typeof boton === "string" && /^[a-z0-9-]{1,40}$/.test(boton) ? boton : "sem-nome";
  const partes = [];
  const anterior = url.searchParams.get("src");
  if (anterior) partes.push(limpar(anterior, 20));
  partes.push(nome);
  let pagina;
  try {
    pagina = new URLSearchParams(busquedaPagina || "");
  } catch {
    pagina = new URLSearchParams();
  }
  for (const [letra, chave] of PEDACOS_UTM) {
    const v = limpar(pagina.get(chave) || "", 36);
    if (v) partes.push(`${letra}-${v}`);
  }
  url.searchParams.set("src", partes.filter(Boolean).join(".").slice(0, 160).replace(/[.-]+$/, ""));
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
