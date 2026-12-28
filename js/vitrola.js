(function () {
  const VessL = (window.VessL = window.VessL || {});

  const discoEl = document.querySelector("#disco");
  const seloArte = document.querySelector("#selo-arte");
  const seloTitulo = document.querySelector("#selo-titulo");
  const seloArtista = document.querySelector("#selo-artista");
  const braco = document.querySelector("#braco");
  const luz = document.querySelector("#luz-status");
  const faixaTitulo = document.querySelector("#faixa-titulo");
  const faixaArtista = document.querySelector("#faixa-artista");
  const tempoAtualEl = document.querySelector("#tempo-atual");
  const tempoTotalEl = document.querySelector("#tempo-total");
  const botaoPlay = document.querySelector("#botao-play");

  const VELOCIDADE_MAX = 360 / 1.82;

  let callbacks = {};
  let atual = null;
  let tocando = false;
  let agulhaNaFaixa = false;
  let ligada = false;
  let tempo = 0;
  let velocidade = 0;
  let rotacao = 0;
  let ultimoQuadro = performance.now();
  let ultimoSegundo = -1;
  let trocaTimer = null;
  let somLigado = false;
  let arrastandoAgulha = false;
  let tempoArrasto = 0;
  let tempoAntesArrasto = 0;
  let estavaTocandoArrasto = false;
  let ponteiroArrasto = null;

  function ligarSom() {
    if (somLigado || !VessL.som) {
      return;
    }

    somLigado = true;
    VessL.som.definirCallbacks({
      aoTerminar: () => {
        if (atual && atual.arquivo && tocando) {
          tempo = duracaoAtual();
          atualizarTempo(true);
          terminar();
        }
      },
      aoMetadados: () => atualizarTempo(true),
    });
  }

  function formatarTempo(segundos) {
    const total = Math.max(0, Math.floor(segundos || 0));
    const minutos = Math.floor(total / 60);
    const resto = String(total % 60).padStart(2, "0");
    return `${minutos}:${resto}`;
  }

  function duracaoAtual() {
    const doAudio = VessL.som ? VessL.som.duracao() : 0;
    return doAudio || (atual && atual.duracao) || 0;
  }

  function tempoAgora() {
    if (arrastandoAgulha) {
      return tempoArrasto;
    }
    if (atual && atual.arquivo && VessL.som) {
      return VessL.som.tempoAtual();
    }
    return tempo;
  }

  function atualizarBotao() {
    botaoPlay.textContent = tocando ? "pause" : "play";
    botaoPlay.classList.toggle("tocando", tocando);
    luz.classList.toggle("ligada", ligada);
  }

  function notificar() {
    if (callbacks.aoMudarEstado) {
      callbacks.aoMudarEstado(tocando, atual);
    }
  }

  const ANGULO_REPOUSO = -10;
  const ANGULO_INICIO = -22;
  const ANGULO_FIM = -40;

  function atualizarBraco() {
    let angulo = ANGULO_REPOUSO;

    if (atual && (agulhaNaFaixa || arrastandoAgulha)) {
      const duracao = duracaoAtual();
      const progresso = duracao ? Math.min(1, tempoAgora() / duracao) : 0;
      angulo = ANGULO_INICIO + (ANGULO_FIM - ANGULO_INICIO) * progresso;
    }

    braco.style.setProperty("--angulo-braco", `${angulo}deg`);
  }

  function atualizarTempo(forcar) {
    const agora = tempoAgora();
    const segundo = Math.floor(agora);

    if (forcar || segundo !== ultimoSegundo) {
      ultimoSegundo = segundo;
      tempoAtualEl.textContent = formatarTempo(agora);
      tempoTotalEl.textContent = formatarTempo(duracaoAtual());
      atualizarBraco();
    }
  }

  function colocar(disco, opcoes) {
    ligarSom();
    clearTimeout(trocaTimer);
    arrastandoAgulha = false;
    ponteiroArrasto = null;
    braco.classList.remove("arrastando");

    atual = disco;
    tempo = 0;
    tocando = false;
    agulhaNaFaixa = false;
    ligada = true;

    if (VessL.som) {
      VessL.som.carregar(disco);
    }

    faixaTitulo.textContent = disco.titulo;
    faixaArtista.textContent = disco.artista;
    seloTitulo.textContent = disco.titulo;
    seloArtista.textContent = disco.artista;

    const capa = disco.capa || VessL.estante.capaDeMentira(disco);
    seloArte.style.backgroundImage = `url("${encodeURI(capa)}")`;

    braco.classList.remove("seguindo", "tocando");
    atualizarBraco();
    atualizarTempo(true);
    atualizarBotao();
    notificar();

    if (!(opcoes && opcoes.semPouso) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      discoEl.animate(
        [
          { transform: "translateY(-18px) scale(0.96)", opacity: 0.35 },
          { transform: "translateY(0) scale(1)", opacity: 1 },
        ],
        { duration: 520, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)" },
      );
    }

    if (opcoes && opcoes.tocar) {
      trocaTimer = setTimeout(() => tocar(), opcoes.atrasoTocar ?? 620);
    }
  }

  function tocar() {
    ligarSom();
    clearTimeout(trocaTimer);

    if (!atual) {
      if (callbacks.aoPedirPlaySemDisco) {
        callbacks.aoPedirPlaySemDisco();
      }
      return;
    }

    const duracao = duracaoAtual();
    if (duracao && tempoAgora() >= duracao - 0.05) {
      tempo = 0;
      if (atual.arquivo && VessL.som) {
        VessL.som.reiniciar();
      }
    }

    const descendo = !agulhaNaFaixa;
    agulhaNaFaixa = true;
    tocando = true;
    ligada = true;

    if (atual.arquivo && VessL.som) {
      VessL.som.definirTaxa(Math.max(velocidade / VELOCIDADE_MAX, 0.05));
      VessL.som.tocar();
    }

    if (descendo) {
      braco.classList.remove("seguindo");
      atualizarBraco();
      setTimeout(() => braco.classList.add("seguindo"), 780);
    } else {
      braco.classList.add("seguindo");
    }

    atualizarTempo(true);
    atualizarBotao();
    notificar();
  }

  function pausar() {
    clearTimeout(trocaTimer);

    if (!atual) {
      return;
    }

    tocando = false;

    if (atual.arquivo && velocidade <= 2 && VessL.som) {
      VessL.som.pausar();
    }

    atualizarBotao();
    notificar();
  }

  function alternar() {
    if (tocando) {
      pausar();
    } else {
      tocar();
    }
  }

  function terminar() {
    tocando = false;
    agulhaNaFaixa = false;

    if (VessL.som) {
      VessL.som.pausar();
    }

    braco.classList.remove("seguindo", "tocando");
    atualizarBraco();
    atualizarBotao();
    notificar();

    if (callbacks.aoTerminar) {
      callbacks.aoTerminar();
    }
  }

  function desligar() {
    tocando = false;
    agulhaNaFaixa = false;
    ligada = false;

    if (VessL.som) {
      VessL.som.pausar();
    }

    braco.classList.remove("seguindo", "tocando");
    atualizarBraco();
    atualizarBotao();
    notificar();
  }

  function limitarTempo(valor) {
    const duracao = duracaoAtual();
    if (!duracao) {
      return 0;
    }
    return Math.min(Math.max(valor || 0, 0), Math.max(0, duracao - 0.1));
  }

  function aplicarBusca(tempoAlvo, retomar) {
    tempo = limitarTempo(tempoAlvo);
    agulhaNaFaixa = true;
    ligada = true;

    if (atual && atual.arquivo && VessL.som) {
      VessL.som.buscar(tempo);
      if (retomar) {
        tocando = true;
        VessL.som.definirTaxa(Math.max(velocidade / VELOCIDADE_MAX, 0.05));
        VessL.som.tocar();
      } else {
        tocando = false;
        VessL.som.pausar();
      }
    } else {
      tocando = Boolean(retomar);
    }

    braco.classList.add("seguindo");
    atualizarTempo(true);
    atualizarBotao();
    notificar();
  }

  function progressoDoPonteiro(evento) {
    const base = braco.querySelector(".braco-base");
    if (!base) {
      return null;
    }
    const rect = base.getBoundingClientRect();
    const dx = evento.clientX - (rect.left + rect.width / 2);
    const dy = evento.clientY - (rect.top + rect.height / 2);

    if (Math.hypot(dx, dy) < 28) {
      return null;
    }

    let angulo = (Math.atan2(dy, dx) * 180) / Math.PI - 180;
    while (angulo > 180) {
      angulo -= 360;
    }
    while (angulo < -180) {
      angulo += 360;
    }

    const limitado = Math.min(ANGULO_INICIO, Math.max(ANGULO_FIM, angulo));
    return (limitado - ANGULO_INICIO) / (ANGULO_FIM - ANGULO_INICIO);
  }

  function atualizarArrasto(evento) {
    const progresso = progressoDoPonteiro(evento);
    if (progresso !== null) {
      tempoArrasto = limitarTempo(progresso * duracaoAtual());
    }
    atualizarTempo(true);
  }

  function comecarArrasto(evento) {
    if (!atual || !duracaoAtual() || (evento.button !== undefined && evento.button !== 0)) {
      return;
    }

    evento.preventDefault();
    ligarSom();
    clearTimeout(trocaTimer);

    arrastandoAgulha = true;
    ponteiroArrasto = evento.pointerId;
    estavaTocandoArrasto = tocando;
    tempoAntesArrasto = limitarTempo(tempoAgora());
    tempoArrasto = tempoAntesArrasto;
    agulhaNaFaixa = true;
    ligada = true;

    if (atual.arquivo && VessL.som) {
      VessL.som.pausar();
    }

    braco.classList.remove("seguindo");
    braco.classList.add("arrastando");
    braco.focus({ preventScroll: true });

    try {
      braco.setPointerCapture(evento.pointerId);
    } catch (erro) {
      // sem captura tambem funciona, o ponteiro so nao pode fugir
    }

    atualizarArrasto(evento);
  }

  function moverArrasto(evento) {
    if (!arrastandoAgulha || evento.pointerId !== ponteiroArrasto) {
      return;
    }
    evento.preventDefault();
    atualizarArrasto(evento);
  }

  function finalizarArrasto(evento, cancelar) {
    if (!arrastandoAgulha || (evento && evento.pointerId !== ponteiroArrasto)) {
      return;
    }

    if (!cancelar && evento) {
      atualizarArrasto(evento);
    }

    const destino = cancelar ? tempoAntesArrasto : tempoArrasto;
    const retomar = estavaTocandoArrasto;

    arrastandoAgulha = false;
    ponteiroArrasto = null;
    braco.classList.remove("arrastando");

    aplicarBusca(destino, retomar);
  }

  braco.addEventListener("pointerdown", comecarArrasto);
  braco.addEventListener("pointermove", moverArrasto);
  braco.addEventListener("pointerup", (evento) => finalizarArrasto(evento, false));
  braco.addEventListener("pointercancel", (evento) => finalizarArrasto(evento, true));

  braco.addEventListener("keydown", (evento) => {
    if (arrastandoAgulha && evento.key === "Escape") {
      evento.preventDefault();
      evento.stopPropagation();
      finalizarArrasto(null, true);
      return;
    }

    if (!atual || !duracaoAtual()) {
      return;
    }

    const agora = tempoAgora();
    let destino = null;

    if (evento.key === "ArrowRight") {
      destino = agora + 5;
    } else if (evento.key === "ArrowLeft") {
      destino = agora - 5;
    } else if (evento.key === "PageUp") {
      destino = agora + 30;
    } else if (evento.key === "PageDown") {
      destino = agora - 30;
    } else if (evento.key === "Home") {
      destino = 0;
    } else if (evento.key === "End") {
      destino = duracaoAtual();
    }

    if (destino !== null) {
      evento.preventDefault();
      evento.stopPropagation();
      ligarSom();
      aplicarBusca(destino, tocando);
    }
  });

  function quadro(agora) {
    ligarSom();

    const dt = Math.min((agora - ultimoQuadro) / 1000, 0.05);
    ultimoQuadro = agora;

    const alvo = tocando ? VELOCIDADE_MAX : 0;
    const aceleracao = tocando ? 150 : 82;

    if (velocidade < alvo) {
      velocidade = Math.min(alvo, velocidade + aceleracao * dt);
    } else {
      velocidade = Math.max(alvo, velocidade - aceleracao * dt);
    }

    if (velocidade > 0) {
      rotacao = (rotacao + velocidade * dt) % 360;
      discoEl.style.setProperty("--rotacao", `${rotacao}deg`);
    }

    if (atual && agulhaNaFaixa && !arrastandoAgulha) {
      if (atual.arquivo && VessL.som) {
        VessL.som.definirTaxa(Math.max(velocidade / VELOCIDADE_MAX, 0.05));
        tempo = VessL.som.tempoAtual();
        atualizarTempo();

        if (!tocando && velocidade <= 2) {
          VessL.som.pausar();
        }
      } else if (velocidade > 0) {
        const limite = duracaoAtual() || Infinity;
        tempo = Math.min(limite, tempo + dt * (velocidade / VELOCIDADE_MAX));
        atualizarTempo();

        if (tocando && duracaoAtual() && tempo >= duracaoAtual()) {
          terminar();
        }
      }
    }

    requestAnimationFrame(quadro);
  }

  botaoPlay.addEventListener("click", alternar);
  requestAnimationFrame(quadro);

  VessL.vitrola = {
    colocar,
    tocar,
    pausar,
    alternar,
    desligar,
    estaTocando: () => tocando,
    definirCallbacks: (novos) => {
      callbacks = { ...callbacks, ...novos };
    },
  };
})();
