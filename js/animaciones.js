// Animação com GSAP: um só momento autoral (a linha do tempo se pintando com o scroll),
// mais a contagem do placar e a troca de situação. Nada aqui é necessário para ver ou comprar:
// sem JS, sem GSAP ou com prefers-reduced-motion, a página fica estática e completa.
export function animacionesActivas(matchMedia) {
  if (typeof matchMedia !== "function") return false;
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function iniciarAnimaciones(gsap, ScrollTrigger, documento, matchMedia = globalThis.matchMedia) {
  if (!gsap || !ScrollTrigger || !animacionesActivas(matchMedia)) return false;
  gsap.registerPlugin(ScrollTrigger);
  const $$ = (sel) => [...documento.querySelectorAll(sel)];

  // Números que contam
  for (const el of $$("[data-contar]")) {
    const fin = Number(el.dataset.contar);
    const obj = { n: 0 };
    gsap.to(obj, {
      n: fin, duration: 1.2, ease: "power1.out", delay: 0.4,
      onUpdate: () => { el.textContent = String(Math.round(obj.n)); },
    });
  }

  // Linha do tempo das 3 semanas se desenhando com o scroll
  for (const linea of $$("[data-linea]")) {
    gsap.fromTo(linea, { "--progreso": 0 }, {
      "--progreso": 1, ease: "none",
      scrollTrigger: { trigger: linea, start: "top 80%", end: "bottom 60%", scrub: true },
    });
    gsap.from(linea.querySelectorAll(".linea__paso"), {
      opacity: 0, x: -20, stagger: 0.25, duration: 0.6,
      scrollTrigger: { trigger: linea, start: "top 80%", once: true },
    });
  }

  // Troca de situação com crossfade de 0,25 s
  // A troca acontece já; a animação é só o fade-in (se o navegador não animar, o conteúdo já mudou).
  globalThis.rcTransicion = (el, cambiar) => {
    cambiar();
    gsap.fromTo(el, { opacity: 0.15 }, { opacity: 1, duration: 0.25, ease: "power1.out", overwrite: true });
  };

  return true;
}
