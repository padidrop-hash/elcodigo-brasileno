import { REGATES } from "./regates.js";

// Interação "¿Cómo te marca el defensor?": cada situação aponta para um regate.
// Os passos são as falas das aulas (producto/aulas/<aula>/guion.json), conferidas quadro a quadro.
export const SITUACIONES = [
  {
    id: "parado-de-frente",
    etiqueta: "Parado de frente",
    regateId: "bicicleta-y-salida",
    pasos: [
      "Conduce de cara, con el balón cerca del pie.",
      "Pasa la pierna derecha por encima del balón, de dentro hacia fuera.",
      "La pierna vuelve y se apoya al otro lado del balón. Piernas abiertas, balón en medio.",
      "Sal hacia tu izquierda con el balón.",
    ],
  },
  {
    id: "se-lanza-a-bloquear",
    etiqueta: "Se lanza a bloquear",
    regateId: "amago-y-recorte",
    pasos: [
      "Arma como para centrar. Todo el peso en la pierna de apoyo, rodilla flexionada.",
      "Él se tira a bloquear. Tu pie llega al lado del balón, pero no golpea.",
      "Recorta con el interior y deja caer el peso sobre ese pie.",
      "Empuja desde ese apoyo y sal con dos pasos cortos y rápidos.",
    ],
  },
  {
    id: "pegado-por-detras",
    etiqueta: "Pegado por detrás",
    regateId: "la-ruleta",
    pasos: [
      "Pisa el balón con la suela de la derecha.",
      "Pasa el pie por encima y apóyalo al otro lado. Empiezas a girar.",
      "Gira de espaldas, protegiendo el balón con el cuerpo.",
      "Arrástralo con la suela de la izquierda y sal.",
    ],
  },
  {
    id: "en-la-banda",
    etiqueta: "En la banda",
    regateId: "pisada-y-vuelta",
    pasos: [
      "Arma el disparo de verdad: brazos arriba y todo el peso en la pierna de apoyo.",
      "En vez de golpear, pisa el balón con la suela y ruédalo hacia dentro.",
      "Con el interior del otro pie, devuélvelo hacia fuera, por delante de la pierna de apoyo.",
      "Sal detrás del balón por la banda.",
    ],
  },
  {
    id: "abre-las-piernas",
    etiqueta: "Abre las piernas",
    regateId: "el-cano",
    gratis: true, // aula grátis: passo a passo completo na página
    pasos: [
      "De frente a él, gira la cintura y cruza la izquierda por delante del balón.",
      "Apoya la derecha y, con su lateral, deja el balón preparado.",
      "Con el lateral de la izquierda, tócalo entre sus piernas.",
      "Gira la cintura y acelera por el otro lado a buscarlo.",
    ],
  },
];

export function buscarSituacion(id) {
  return SITUACIONES.find((s) => s.id === id) ?? null;
}

// Na página, só o regate grátis mostra todos os passos; os outros mostram o
// primeiro e avisam em que nível estão os demais (o produto entrega o resto).
// O vídeo dos não grátis fica borrado (main.js usa `gratis`): a página mostra a situação, o curso entrega o regate.
export function vistaPasos(situacion) {
  if (situacion.gratis) return { pasos: situacion.pasos, bloqueado: null };
  const nivel = REGATES.find((r) => r.id === situacion.regateId)?.nivel;
  const resto = situacion.pasos.length - 1;
  return { pasos: situacion.pasos.slice(0, 1), bloqueado: `Los otros ${resto} pasos están en el Nivel ${nivel}.` };
}
