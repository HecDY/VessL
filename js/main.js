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

  function atualizarContador() {
    if (!discos.length) {
      contador.textContent = "nenhum disco ainda";
      return;
    }

    const palavra = discos.length === 1 ? "disco" : "discos";
    contador.textContent = `${discos.length} ${palavra}${usandoExemplo ? " de exemplo" : ""}`;
  }

  function montar() {
    VessL.estante.montar(discos, (disco, indice) => escolher(indice, true));
    atualizarContador();
    botaoAnterior.disabled = !discos.length;
    botaoProxima.disabled = !discos.length;
  }

  function escolher(indice, tocar) {
    if (!discos.length) {
      return;
    }

    indiceAtual = (indice + discos.length) % discos.length;
    const disco = discos[indiceAtual];
    VessL.estante.marcarSelecionado(disco.id);
    VessL.vitrola.colocar(disco, { tocar: Boolean(tocar) });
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
    escolher(0, true);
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
    aoPedirPlaySemDisco: () => escolher(0, true),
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
})();
