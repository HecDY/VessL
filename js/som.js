(function () {
  const VessL = (window.VessL = window.VessL || {});
  const volume = document.querySelector("#volume");
  const audio = document.querySelector("#audio");

  let aoTerminar = null;
  let aoMetadados = null;

  function sincronizarVolume() {
    if (!volume) {
      return;
    }

    const valor = Number(volume.value);
    volume.style.setProperty("--volume", String(valor / 100));

    if (audio) {
      audio.volume = valor / 100;
    }
  }

  if (volume) {
    volume.addEventListener("input", sincronizarVolume);
  }

  if (audio) {
    audio.addEventListener("ended", () => {
      if (aoTerminar) {
        aoTerminar();
      }
    });

    audio.addEventListener("loadedmetadata", () => {
      if (aoMetadados) {
        aoMetadados();
      }
    });
  }

  function carregar(disco) {
    if (!audio) {
      return;
    }

    if (disco && disco.arquivo) {
      if (audio.dataset.discoId !== String(disco.id)) {
        audio.dataset.discoId = String(disco.id);
        audio.src = disco.arquivo;
        audio.load();
      } else {
        audio.currentTime = 0;
      }
    } else {
      audio.pause();
      audio.removeAttribute("src");
      delete audio.dataset.discoId;
      audio.load();
    }

    sincronizarVolume();
  }

  function tocar() {
    if (!audio || !audio.src) {
      return;
    }

    const promessa = audio.play();
    if (promessa) {
      promessa.catch((erro) => console.error("[VessL] play recusado:", erro));
    }
  }

  function pausar() {
    if (audio && !audio.paused) {
      audio.pause();
    }
  }

  function reiniciar() {
    if (audio) {
      audio.currentTime = 0;
    }
  }

  function definirTaxa(taxa) {
    if (!audio) {
      return;
    }

    const segura = Math.min(1, Math.max(0.25, taxa || 0.25));
    audio.preservesPitch = false;
    audio.mozPreservesPitch = false;
    audio.webkitPreservesPitch = false;
    try {
      audio.playbackRate = segura;
    } catch (erro) {
      console.warn("[VessL] taxa não aceita:", segura, erro);
    }
  }

  function tempoAtual() {
    return audio ? audio.currentTime || 0 : 0;
  }

  function duracao() {
    return audio && Number.isFinite(audio.duration) ? audio.duration : 0;
  }

  function definirCallbacks(callbacks) {
    if (callbacks.aoTerminar) {
      aoTerminar = callbacks.aoTerminar;
    }
    if (callbacks.aoMetadados) {
      aoMetadados = callbacks.aoMetadados;
    }
  }

  sincronizarVolume();

  VessL.som = {
    sincronizarVolume,
    volume: () => (volume ? Number(volume.value) / 100 : 0.8),
    carregar,
    tocar,
    pausar,
    reiniciar,
    definirTaxa,
    tempoAtual,
    duracao,
    definirCallbacks,
  };
})();
