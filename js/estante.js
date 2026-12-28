(function () {
  const VessL = (window.VessL = window.VessL || {});
  const prateleira = document.querySelector("#prateleira");
  const modelo = document.querySelector("#modelo-disco");

  function capaDeMentira(disco) {
    const cor = disco.cor || "#5A4632";
    const cor2 = disco.cor2 || "#231C16";
    const iniciais = disco.titulo
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((palavra) => palavra[0])
      .join("")
      .toUpperCase();

    const svg = [STRIPPED 836 bytes];

    return "data:image/svg+xml;charset=UTF-8,[STRIPPED] + encodeURIComponent(svg);
  }

  function marcarSelecionado(id) {
    document.querySelectorAll(".lp").forEach((lp) => {
      lp.classList.toggle("selecionado", lp.dataset.id === String(id));
    });
  }

  function marcarTocando(id, tocando) {
    document.querySelectorAll(".lp").forEach((lp) => {
      lp.classList.toggle("tocando", Boolean(tocando) && lp.dataset.id === String(id));
    });
  }

  function montar(discos, aoEscolher) {
    prateleira.innerHTML = "";

    if (!discos.length) {
      const vazia = document.createElement("p");
      vazia.className = "estante-vazia";
      vazia.id = "estante-vazia";
      vazia.textContent = "jogue seus áudios em musicas/ e gere o catálogo";
      prateleira.appendChild(vazia);
      return;
    }

    discos.forEach((disco, indice) => {
      const fragmento = modelo.content.cloneNode(true);
      const lp = fragmento.querySelector(".lp");
      const capa = fragmento.querySelector(".lp-capa");
      const titulo = fragmento.querySelector(".lp-titulo");
      const artista = fragmento.querySelector(".lp-artista");

      lp.dataset.id = disco.id;
      lp.setAttribute("aria-label", "Ouvir " + disco.titulo + ", de " + disco.artista);
      capa.src = disco.capa || capaDeMentira(disco);
      capa.alt = "Capa de " + disco.titulo;
      titulo.textContent = disco.titulo;
      artista.textContent = disco.artista;

      lp.addEventListener("click", () => {
        marcarSelecionado(disco.id);
        aoEscolher(disco, indice);
      });

      prateleira.appendChild(fragmento);
    });
  }

  VessL.estante = { montar, marcarSelecionado, marcarTocando, capaDeMentira };
})();
