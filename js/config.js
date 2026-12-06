// Dados do dono. Tudo que ainda não existe fica com o marcador PENDIENTE;
// scripts/verificar.mjs --produccion bloqueia a publicação enquanto houver algum.
export const CONFIG = {
  // Teste de venda: só o plano básico. O de 27 € volta quando o plano completo existir.
  checkout: {
    basico: "https://pay.hotmart.com/F108816970R?checkoutMode=10", // página personalizada (order bump Físico de partido)
  },
  precios: { basico: 19.97 },
  pixelId: "966572166389489",
  // Servidor de eventos na VPS (API de Conversões). Vazio = só o pixel do navegador.
  eventos: "https://eventos.vbuenos.com/e",
  dominio: "elcodigo.vbuenos.com",
};
