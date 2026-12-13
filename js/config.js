// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // Duas ofertas (preços de 12/12/2026): completo 27,97 € (oferta base, 20 regates + 4 bônus) e básico 19,97 €
  // (oferta irbda302, só os 20 regates; turma "Básico" sem o módulo Bonos). Físico de partido = order bump nas duas.
  checkout: {
    completo: "https://pay.hotmart.com/F108816970R?checkoutMode=10",
    basico: "https://pay.hotmart.com/F108816970R?off=irbda302&checkoutMode=10",
    // Só no back redirect (js/salida.js), para quem viu o preço e foi embora: oferta te5bxm55, turma Básico.
    salida: "https://pay.hotmart.com/F108816970R?off=te5bxm55&checkoutMode=10",
  },
  precios: { completo: 27.97, basico: 19.97, salida: 14.97 },
  pixelId: "966572166389489",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "https://eventos.vbuenos.com/e",
  dominio: "elcodigo.vbuenos.com",
  // Microsoft Clarity (funil, mapas de calor, gravações). Vazio = desligado. Só carrega com "aceptado".
  clarityId: "zq3usv8u7y",
};
