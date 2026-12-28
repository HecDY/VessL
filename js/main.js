(function () {
  const VessL = window.VessL;
  const contador = document.querySelector("#contador-discos");
  const botaoAnterior = document.querySelector("#botao-anterior");
  const botaoProxima = document.querySelector("#botao-proxima");

  const cores = [
    ["#315C5B", "#142726"],
    ["#8A5A2B", "#2E1D10"],
    ["#7A3B2E", "#2A140F"],
    ["#4B4E7A", "#191A2E"],
    ["#6B7A3A", "#232A12"],
    ["#8C3A4B", "#2E1219"],
  ];

  let discos = [];
  let indiceAtual = -1;
  let usandoExemplo = false;
  let vooAtual = null;
  let elementoVoo = null;
  let tokenEscolha = 0;

  function atualizarContador() {
    if (!discos.length) {
      contador.textContent = "nenhum disco ainda";
      return;
    }

    const palavra = discos.length === 1 ? "disco" : "discos";
    contador.textContent = `${discos.length} ${palavra}${usandoExemplo ? " de exemplo" : ""}`;
  }

  function montar() {
    VessL.estante.montar(discos, (disco, indice, elemento) => escolher(indice, false, elemento));
    atualizarContador();
    botaoAnterior.disabled = !discos.length;
    botaoProxima.disabled = !discos.length;
  }

  function cancelarVoo() {
    if (vooAtual) {
      const animacao = vooAtual;
      vooAtual = null;
      animacao.cancel();
    }
    document.querySelectorAll(".disco-voador").forEach((el) => el.remove());
    if (elementoVoo) {
      elementoVoo.classList.remove("lancando");
      elementoVoo = null;
    }
  }

  function animarDiscoAtePrato(disco, elementoOrigem, aoChegar) {
    const alvoEl = document.querySelector("#disco");
    const reduzMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!elementoOrigem || !alvoEl || reduzMovimento) {
      aoChegar();
      return;
    }

    const origemEl =
      elementoOrigem.querySelector(".lp-vinil") ||
      elementoOrigem.querySelector(".lp-capa") ||
      elementoOrigem;
    const origem = origemEl.getBoundingClientRect();
    const alvo = alvoEl.getBoundingClientRect();

    if (!origem.width || !alvo.width) {
      aoChegar();
      return;
    }

    const clone = document.createElement("div");
    clone.className = "disco-voador";
    clone.setAttribute("aria-hidden", "true");
    clone.style.width = origem.width + "px";
    clone.style.height = origem.height + "px";
    clone.style.left = origem.left + "px";
    clone.style.top = origem.top + "px";

    const selo = document.createElement("span");
    selo.className = "disco-voador-selo";
    const capa = disco.capa || (VessL.estante.capaDeMentira ? VessL.estante.capaDeMentira(disco) : "");
    if (capa) {
      selo.style.backgroundImage = `url("${encodeURI(capa)}")`;
    }
    clone.appendChild(selo);
    document.body.appendChild(clone);

    elementoVoo = elementoOrigem;
    elementoOrigem.classList.add("lancando");

    const dx = alvo.left + alvo.width / 2 - (origem.left + origem.width / 2);
    const dy = alvo.top + alvo.height / 2 - (origem.top + origem.height / 2);
    const escala = alvo.width / origem.width;
    const saidaX = origem.width * 0.34;
    const saidaY = -origem.height * 0.06;

    const animacao = clone.animate(
      [
        { transform: "translate(0, 0) rotate(0deg) scale(1)", opacity: 1, offset: 0 },
        {
          transform: `translate(${saidaX}px, ${saidaY}px) rotate(110deg) scale(1.03)`,
          opacity: 1,
          offset: 0.3,
        },
        {
          transform: `translate(${dx}px, ${dy - 24}px) rotate(430deg) scale(${escala})`,
          opacity: 1,
          offset: 0.82,
        },
        {
          transform: `translate(${dx}px, ${dy}px) rotate(540deg) scale(${escala})`,
          opacity: 0,
          offset: 1,
        },
      ],
      { duration: 780, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", fill: "forwards" },
    );

    vooAtual = animacao;

    animacao.onfinish = () => {
      clone.remove();
      elementoOrigem.classList.remove("lancando");
      if (elementoVoo === elementoOrigem) {
        elementoVoo = null;
      }
      if (vooAtual === animacao) {
        vooAtual = null;
      }
      aoChegar();
    };

    animacao.oncancel = () => {
      clone.remove();
      elementoOrigem.classList.remove("lancando");
      if (elementoVoo === elementoOrigem) {
        elementoVoo = null;
      }
    };
  }

  function escolher(indice, tocar, elementoOrigem) {
    if (!discos.length) {
      return;
    }

    indiceAtual = (indice + discos.length) % discos.length;
    const disco = discos[indiceAtual];
    VessL.estante.marcarSelecionado(disco.id);

    const token = ++tokenEscolha;
    cancelarVoo();

    const colocar = () => {
      if (token !== tokenEscolha) {
        return;
      }
      VessL.vitrola.colocar(disco, {
        tocar: Boolean(tocar),
        semPouso: Boolean(elementoOrigem),
        atrasoTocar: elementoOrigem ? 140 : 620,
      });
    };

    if (elementoOrigem) {
      if (VessL.vitrola.pausar) {
        VessL.vitrola.pausar();
      }
      animarDiscoAtePrato(disco, elementoOrigem, colocar);
    } else {
      colocar();
    }
  }

  function tituloDoArquivo(nome) {
    const limpo = nome
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .trim();

    if (!limpo) {
      return "Sem título";
    }

    return limpo.charAt(0).toUpperCase() + limpo.slice(1);
  }

  function ehAudio(arquivo) {
    return (
      arquivo.type.startsWith("audio/") ||
      /\.(mp3|wav|ogg|oga|flac|m4a|aac)$/i.test(arquivo.name)
    );
  }

  function receberArquivos(arquivos) {
    const audios = [...arquivos].filter(ehAudio);
    if (!audios.length) {
      return;
    }

    if (usandoExemplo) {
      discos = [];
      usandoExemplo = false;
      indiceAtual = -1;
    }

    const novos = audios.map((arquivo, indice) => {
      const [cor, cor2] = cores[(discos.length + indice) % cores.length];
      return {
        id: `solta-${Date.now()}-${indice}-${arquivo.name}`,
        titulo: tituloDoArquivo(arquivo.name),
        artista: "arquivo solto na vitrola",
        album: "",
        arquivo: URL.createObjectURL(arquivo),
        capa: null,
        duracao: null,
        cor,
        cor2,
      };
    });

    discos = [...novos, ...discos];
    montar();
    escolher(0, false);
  }

  ["dragenter", "dragover"].forEach((evento) => {
    window.addEventListener(evento, (e) => {
      e.preventDefault();
      document.body.classList.add("arrastando");
    });
  });

  window.addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) {
      document.body.classList.remove("arrastando");
    }
  });

  window.addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("arrastando");
    receberArquivos(e.dataTransfer.files);
  });

  botaoAnterior.addEventListener("click", () => {
    escolher(indiceAtual < 0 ? 0 : indiceAtual - 1, true);
  });

  botaoProxima.addEventListener("click", () => {
    escolher(indiceAtual < 0 ? 0 : indiceAtual + 1, true);
  });

  VessL.vitrola.definirCallbacks({
    aoTerminar: () => {
      if (indiceAtual < discos.length - 1) {
        escolher(indiceAtual + 1, true);
      } else {
        VessL.vitrola.desligar();
      }
    },
    aoMudarEstado: (tocando, disco) => {
      if (disco) {
        VessL.estante.marcarTocando(disco.id, tocando);
      }
    },
    aoPedirPlaySemDisco: () => escolher(0, false),
  });

  async function iniciar() {
    try {
      const resultado = await VessL.biblioteca.carregar();
      discos = resultado.discos;
      usandoExemplo = resultado.exemplo;
    } catch (erro) {
      console.error(erro);
      discos = [];
      usandoExemplo = false;
      contador.textContent = "não consegui ler o catálogo";
    }

    montar();
  }

  iniciar();
  let volumeAntesMudo = null;

  function ajustarVolume(delta) {
    const volumeEl = document.querySelector("#volume");
    if (!volumeEl) {
      return;
    }
    const atual = Number(volumeEl.value);
    volumeEl.value = String(Math.min(100, Math.max(0, atual + delta)));
    volumeEl.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function alternarMudo() {
    const volumeEl = document.querySelector("#volume");
    if (!volumeEl) {
      return;
    }
    const atual = Number(volumeEl.value);
    if (atual > 0) {
      volumeAntesMudo = atual;
      volumeEl.value = "0";
    } else {
      volumeEl.value = String(volumeAntesMudo || 80);
    }
    volumeEl.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function atalhosTeclado(evento) {
    if (evento.metaKey || evento.ctrlKey || evento.altKey) {
      return;
    }

    const alvo = evento.target;
    const digitando =
      alvo &&
      (alvo.isContentEditable ||
        alvo.tagName === "TEXTAREA" ||
        alvo.tagName === "SELECT" ||
        (alvo.tagName === "INPUT" && !["range", "checkbox"].includes(alvo.type)));

    if (digitando) {
      return;
    }

    const tecla = evento.key;

    if (tecla === " " || tecla === "Spacebar") {
      evento.preventDefault();
      if (!evento.repeat) {
        const botaoPlay = document.querySelector("#botao-play");
        if (botaoPlay) {
          botaoPlay.click();
        }
      }
      return;
    }

    if (tecla === "ArrowRight") {
      evento.preventDefault();
      botaoProxima.click();
      return;
    }

    if (tecla === "ArrowLeft") {
      evento.preventDefault();
      botaoAnterior.click();
      return;
    }

    if (tecla === "ArrowUp") {
      evento.preventDefault();
      ajustarVolume(5);
      return;
    }

    if (tecla === "ArrowDown") {
      evento.preventDefault();
      ajustarVolume(-5);
      return;
    }

    if (/^[1-9]$/.test(tecla) && !evento.repeat) {
      const indice = Number(tecla) - 1;
      if (discos[indice]) {
        evento.preventDefault();
        escolher(indice, false, document.querySelectorAll(".lp")[indice]);
      }
      return;
    }

    const letra = tecla.toLowerCase();

    if (letra === "c" && !evento.repeat) {
      const chiadoEl = document.querySelector("#chiado");
      if (chiadoEl) {
        evento.preventDefault();
        chiadoEl.checked = !chiadoEl.checked;
        chiadoEl.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }

    if (letra === "m" && !evento.repeat) {
      evento.preventDefault();
      alternarMudo();
    }
  }

  document.addEventListener("keydown", atalhosTeclado);

  const botaoPlayEl = document.querySelector("#botao-play");
  if (botaoPlayEl) {
    botaoPlayEl.title = "play/pause (espaço)";
  }
  botaoAnterior.title = "disco anterior (seta esquerda)";
  botaoProxima.title = "próximo disco (seta direita)";

})();
