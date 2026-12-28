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

    const svg = [
      [STRIPPED 64 bytes],
      "<defs>",
      '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1">',
      '<stop offset="0" stop-color="' + cor + '"/>',
      '<stop offset="1" stop-color="' + cor2 + '"/>',
      "</linearGradient>",
      "</defs>",
      '<rect width="600" height="600" fill="url(#g)"/>',
      '<circle cx="435" cy="150" r="195" fill="rgba(237,230,214,0.14)"/>',
      '<circle cx="435" cy="150" r="120" fill="none" stroke="rgba(237,230,214,0.35)" stroke-width="3"/>',
      '<rect x="26" y="26" width="548" height="548" fill="none" stroke="rgba(237,230,214,0.28)" stroke-width="2"/>',
      '<text x="48" y="515" font-family="Georgia, serif" font-size="148" fill="#EDE6D6">' + iniciais + "</text>",
      '<rect x="52" y="542" width="120" height="6" fill="#C5A059"/>',
      "</svg>",
    ].join("");

    return "data:image/svg+xml;charset=UTF-8,[STRIPPED] + encodeURIComponent(svg);
  }

  function marcarSelecionado(id) {
    document.querySelectorAll(".lp").forEach((lp) => {
      lp.classList.toggle("selecionado", lp.dataset.id === String(id));
    });
  }

  function marcarTocando(id, tocando) {
    document.querySelectorAll(".lp").forEach((lp) => {
      lp.classList.toggle(
        "tocando",
        Boolean(tocando) && lp.dataset.id === String(id),
      );
    });
  }

  function montar(discos, aoEscolher) {
    prateleira.innerHTML = "";

    if (!discos.length) {
      const vazio = document.createElement("p");
      vazio.className = "estante-vazia";
      vazio.textContent = "jogue seus áudios em acervo/ e gere o catálogo.";
      prateleira.appendChild(vazio);
      return;
    }

    discos.forEach((disco, indice) => {
      const fragmento = modelo.content.cloneNode(true);
      const lp = fragmento.querySelector(".lp");
      const capa = fragmento.querySelector(".lp-capa");
      const titulo = fragmento.querySelector(".lp-titulo");
      const artista = fragmento.querySelector(".lp-artista");

      lp.dataset.id = String(disco.id);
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

  VessL.estante = {
    montar,
    marcarSelecionado,
    marcarTocando,
    capaDeMentira,
  };
})();
