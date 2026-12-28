(function () {
  const VessL = (window.VessL = window.VessL || {});
  const volume = document.querySelector("#volume");
  const audio = document.querySelector("#audio");
  const chiado = document.querySelector("#chiado");

  let aoTerminar = null;
  let aoMetadados = null;

  let contextoAudio = null;
  let ganhoChiado = null;
  let timerEstalos = null;

  function sincronizarVolume() {
    if (!volume) {
      return;
    }

    const valor = Number(volume.value);
    volume.style.setProperty("--volume", String(valor / 100));

    if (audio) {
      audio.volume = valor / 100;
    }

    atualizarChiado();
  }

  function garantirChiado() {
    if (contextoAudio) {
      contextoAudio.resume();
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      return;
    }

    contextoAudio = new AudioCtx();

    const duracao = 2;
    const buffer = contextoAudio.createBuffer(
      1,
      contextoAudio.sampleRate * duracao,
      contextoAudio.sampleRate,
    );
    const dados = buffer.getChannelData(0);
    let ultimo = 0;

    for (let i = 0; i < dados.length; i++) {
      const branco = Math.random() * 2 - 1;
      ultimo = (ultimo + 0.02 * branco) / 1.02;
      dados[i] = ultimo * 3.4;
    }

    const fonte = contextoAudio.createBufferSource();
    fonte.buffer = buffer;
    fonte.loop = true;

    const filtro = contextoAudio.createBiquadFilter();
    filtro.type = "lowpass";
    filtro.frequency.value = 5200;
    filtro.Q.value = 0.4;

    ganhoChiado = contextoAudio.createGain();
    ganhoChiado.gain.value = 0;

    fonte.connect(filtro);
    filtro.connect(ganhoChiado);
    ganhoChiado.connect(contextoAudio.destination);
    fonte.start();
  }

  function estalo() {
    if (!contextoAudio) {
      return;
    }

    const agora = contextoAudio.currentTime;
    const duracao = 0.012 + Math.random() * 0.02;
    const buffer = contextoAudio.createBuffer(
      1,
      Math.ceil(contextoAudio.sampleRate * duracao),
      contextoAudio.sampleRate,
    );
    const dados = buffer.getChannelData(0);

    for (let i = 0; i < dados.length; i++) {
      dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length);
    }

    const fonte = contextoAudio.createBufferSource();
    fonte.buffer = buffer;

    const filtro = contextoAudio.createBiquadFilter();
    filtro.type = "highpass";
    filtro.frequency.value = 1800;

    const ganho = contextoAudio.createGain();
    ganho.gain.setValueAtTime(0.025 + Math.random() * 0.05, agora);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + duracao);

    fonte.connect(filtro);
    filtro.connect(ganho);
    ganho.connect(contextoAudio.destination);
    fonte.start();
  }

  function iniciarEstalos() {
    if (timerEstalos) {
      return;
    }

    const agendar = () => {
      timerEstalos = setTimeout(
        () => {
          if (chiado && chiado.checked && audio && !audio.paused && Math.random() < 0.75) {
            estalo();
          }
          agendar();
        },
        90 + Math.random() * 420,
      );
    };

    agendar();
  }

  function pararEstalos() {
    if (timerEstalos) {
      clearTimeout(timerEstalos);
      timerEstalos = null;
    }
  }

  function atualizarChiado() {
    const ativo = Boolean(chiado && chiado.checked && audio && !audio.paused);

    if (ativo) {
      garantirChiado();
      iniciarEstalos();
    } else {
      pararEstalos();
    }

    if (contextoAudio && ganhoChiado) {
      const nivelVolume = volume ? Number(volume.value) / 100 : 0.8;
      const alvo = ativo ? 0.02 * nivelVolume : 0;
      ganhoChiado.gain.setTargetAtTime(alvo, contextoAudio.currentTime, 0.08);
    }
  }

  if (volume) {
    volume.addEventListener("input", sincronizarVolume);
  }

  if (chiado) {
    chiado.addEventListener("change", atualizarChiado);
  }

  if (audio) {
    audio.addEventListener("play", atualizarChiado);
    audio.addEventListener("pause", atualizarChiado);

    audio.addEventListener("ended", () => {
      atualizarChiado();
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

  function buscar(segundos) {
    if (!audio || !audio.src) {
      return;
    }
    const limite = Number.isFinite(audio.duration) ? audio.duration : segundos;
    audio.currentTime = Math.min(Math.max(segundos || 0, 0), Math.max(0, limite - 0.05));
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
    buscar,
    definirTaxa,
    tempoAtual,
    duracao,
    definirCallbacks,
  };
})();
