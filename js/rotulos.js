// Vídeo do topo: o mesmo regate duas vezes. Antes do corte, toma A; depois, toma B.
export function rotuloEnTiempo(tiempo, corte) {
  if (!Number.isFinite(tiempo) || !Number.isFinite(corte)) return "a";
  return tiempo >= corte ? "b" : "a";
}
