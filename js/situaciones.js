import { REGATES } from "./regates.js";

// Interação "¿Cómo te marca el defensor?": cada situação aponta para um regate.
export const SITUACIONES = [
  {
    id: "parado-de-frente",
    etiqueta: "Parado de frente",
    regateId: "bicicleta",
    gratis: true, // amostra grátis: passo a passo completo na página
    pasos: [
      "Llega al defensor con el balón a un paso, sin frenar del todo.",
      "Pasa el pie por encima del balón, de dentro hacia fuera.",
      "Deja caer el peso hacia ese lado: el defensor lo sigue.",
      "Sal con el exterior del otro pie, hacia el lado contrario.",
    ],
  },
  {
    id: "viene-corriendo",
    etiqueta: "Viene corriendo",
    regateId: "amago-de-cuerpo",
    pasos: [
      "Espera a que el defensor se comprometa y acelere hacia ti.",
      "Inclina hombros y cadera hacia un lado, sin tocar el balón.",
      "Cuando cargue el peso, sal fuerte hacia el otro lado.",
    ],
  },
  {
    id: "pegado-por-detras",
    etiqueta: "Pegado por detrás",
    regateId: "ruleta",
    pasos: [
      "Pisa el balón con la suela del pie dominante.",
      "Gira el cuerpo de espaldas al defensor, arrastrando el balón.",
      "Termina el giro pisando con el otro pie.",
      "Sal hacia el espacio que dejó el defensor.",
    ],
  },
  {
    id: "en-la-banda",
    etiqueta: "En la banda",
    regateId: "giro-de-cruyff",
    pasos: [
      "Amaga un centro o un pase largo con el pie de fuera.",
      "En vez de golpear, toca el balón con el interior por detrás de la pierna de apoyo.",
      "Gira el cuerpo y sal en sentido contrario, lejos del defensor.",
    ],
  },
  {
    id: "dos-defensores",
    etiqueta: "Entre dos defensores",
    regateId: "croqueta",
    pasos: [
      "Conduce hacia el hueco entre los dos defensores.",
      "Toca el balón con el interior de un pie hacia el otro.",
      "Recíbelo al instante con el interior del otro pie.",
      "Acelera por el hueco antes de que se cierre.",
    ],
  },
];

export function buscarSituacion(id) {
  return SITUACIONES.find((s) => s.id === id) ?? null;
}

// Na página, só o regate grátis mostra todos os passos; os outros mostram o
// primeiro e avisam em que nível estão os demais (o produto entrega o resto).
export function vistaPasos(situacion) {
  if (situacion.gratis) return { pasos: situacion.pasos, bloqueado: null };
  const nivel = REGATES.find((r) => r.id === situacion.regateId)?.nivel;
  const resto = situacion.pasos.length - 1;
  return { pasos: situacion.pasos.slice(0, 1), bloqueado: `Los otros ${resto} pasos están en el Nivel ${nivel}.` };
}
