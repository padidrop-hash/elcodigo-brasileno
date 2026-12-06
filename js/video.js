export function alternarCamaraLenta(video) {
  const lenta = video.playbackRate === 1;
  video.playbackRate = lenta ? 0.35 : 1;
  video.defaultPlaybackRate = video.playbackRate; // sobrevive a um load()
  return lenta ? "lenta" : "normal";
}

// Autoplay bloqueado (modo economia, dados móveis): mostra o pôster com o ▶.
export async function reproducirSeguro(video, contenedor) {
  try {
    await video.play();
    contenedor?.classList.remove("video--pausado");
    return true;
  } catch {
    contenedor?.classList.add("video--pausado");
    return false;
  }
}

// Os vídeos só baixam quando entram na tela, e pausam quando saem.
export function observarVideos(raiz, crearObserver, { esMovil = false } = {}) {
  const cargados = new WeakSet();
  const observer = crearObserver((entradas) => {
    for (const { target: video, isIntersecting } of entradas) {
      if (isIntersecting) {
        if (!cargados.has(video)) {
          cargados.add(video);
          video.src = (esMovil && video.dataset.srcMovil) || video.dataset.src;
          video.load();
        }
        if (video.getAttribute("data-autoplay") !== null) {
          reproducirSeguro(video, video.closest(".video"));
        }
      } else {
        video.pause();
      }
    }
  });
  for (const video of raiz.querySelectorAll("video[data-src]")) observer.observe(video);
  return observer;
}

// Troca o vídeo de um <video> já observado (seletor de situação).
export function cambiarVideo(video, base) {
  video.poster = `${base}.jpg`;
  video.dataset.src = `${base}.mp4`;
  video.src = `${base}.mp4`;
  video.load();
  return reproducirSeguro(video, video.closest(".video"));
}
