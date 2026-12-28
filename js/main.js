(function () {
  const VessL = window.VessL;
  const contador = document.querySelector("#contador-discos");
  const botaoAnterior = document.querySelector("#botao-anterior");
  const botaoProxima = document.querySelector("#botao-proxima");

  let discos = [];
  let indiceAtual = -1;

  function escolher(indice, tocar) {
    if (!discos.length) {
      return;
    }

    indiceAtual = ((indice % discos.length) + discos.length) % discos.length;
    const disco = discos[indiceAtual];

    VessL.estante.marcarSelecionado(disco.id);
    VessL.vitrola.colocar(disco, { tocar: tocar !== false });
  }

  botaoAnterior.addEventListener("click", () => {
    escolher(indiceAtual < 0 ? 0 : indiceAtual - 1, true);
  });

  botaoProxima.addEventListener("click", () => {
    escolher(indiceAtual < 0 ? 0 : indiceAtual + 1, true);
  });

  VessL.vitrola.definirCallbacks({
    aoPedirPlaySemDisco: () => escolher(0, true),
    aoMudarEstado: (tocando, disco) => {
      if (disco) {
        VessL.estante.marcarTocando(disco.id, tocando);
      }
    },
    aoTerminar: () => {
      if (indiceAtual < discos.length - 1) {
        escolher(indiceAtual + 1, true);
      } else {
        VessL.vitrola.desligar();
      }
    },
  });

  async function iniciar() {
    try {
      const resultado = await VessL.biblioteca.carregar();
      discos = resultado.discos;

      if (!discos.length) {
        contador.textContent = "nenhum disco ainda";
      } else if (discos.length === 1) {
        contador.textContent = resultado.exemplo ? "1 disco de exemplo" : "1 disco";
      } else {
        contador.textContent =
          discos.length + (resultado.exemplo ? " discos de exemplo" : " discos");
      }

      botaoAnterior.disabled = !discos.length;
      botaoProxima.disabled = !discos.length;

      VessL.estante.montar(discos, (disco, indice) => escolher(indice, true));
    } catch (erro) {
      console.error(erro);
      contador.textContent = "não consegui ler o catálogo";
      VessL.estante.montar([], () => {});
    }
  }

  iniciar();
})();
