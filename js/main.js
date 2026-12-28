(function () {
  const VessL = window.VessL;

  function mostrarEscolha(disco) {
    console.log("disco escolhido:", disco);
    document.getElementById("faixa-titulo").textContent = disco.titulo;
    document.getElementById("faixa-artista").textContent = disco.artista;
    document.getElementById("selo-titulo").textContent = disco.titulo;
    document.getElementById("selo-artista").textContent = disco.artista;
  }

  async function iniciar() {
    try {
      const { discos, exemplo } = await VessL.biblioteca.carregar();
      VessL.estante.montar(discos, mostrarEscolha);

      if (exemplo && discos.length) {
        document.getElementById("contador-discos").textContent += " de exemplo";
      }
    } catch (erro) {
      console.error(erro);
      document.getElementById("contador-discos").textContent = "sem catálogo";
      const prateleira = document.getElementById("prateleira");
      prateleira.innerHTML = "";
      const aviso = document.createElement("p");
      aviso.className = "estante-vazia";
      aviso.textContent =
        "não consegui ler o catálogo. confere se tu abriu pelo servidor local";
      prateleira.appendChild(aviso);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
