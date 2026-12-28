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

  function atualizarBraco() {
    let angulo = -10;

    if (atual && agulhaNaFaixa) {
      const duracao = duracaoAtual();
      const progresso = duracao ? Math.min(1, tempoAgora() / duracao) : 0;
      angulo = -22 - 18 * progresso;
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

    if (atual && agulhaNaFaixa) {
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
