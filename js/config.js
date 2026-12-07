// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // Oferta única (07/12/2026): 19,97 € com os 20 regates e os 4 bônus; o Físico de partido é order bump nesta página de checkout.
  checkout: {
    basico: "https://pay.hotmart.com/F108816970R?checkoutMode=10",
  },
  precios: { basico: 19.97 },
  pixelId: "966572166389489",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "https://eventos.vbuenos.com/e",
  dominio: "elcodigo.vbuenos.com",
};
