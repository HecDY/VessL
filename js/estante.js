(function () {
  const VessL = (window.VessL = window.VessL || {});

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

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="${cor}"/>
            <stop offset="1" stop-color="${cor2}"/>
          </linearGradient>
        </defs>
        <rect width="600" height="600" fill="url(#g)"/>
        <circle cx="435" cy="150" r="195" fill="rgba(237,230,214,0.14)"/>
        <circle cx="435" cy="150" r="120" fill="none" stroke="rgba(237,230,214,0.35)" stroke-width="3"/>
        <rect x="26" y="26" width="548" height="548" fill="none" stroke="rgba(237,230,214,0.28)" stroke-width="2"/>
        <text x="48" y="515" font-family="Georgia, serif" font-size="148" fill="#EDE6D6">${iniciais}</text>
        <rect x="52" y="542" width="120" height="6" fill="#C5A059"/>
      </svg>`;

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function selecionar(botaoSelecionado) {
    document
      .querySelectorAll(".lp.selecionado")
      .forEach((botao) => botao.classList.remove("selecionado"));
    botaoSelecionado.classList.add("selecionado");
  }

  function montar(discos, aoEscolher) {
    const prateleira = document.getElementById("prateleira");
    const modelo = document.getElementById("modelo-disco");
    const contador = document.getElementById("contador-discos");

    prateleira.innerHTML = "";

    if (!discos.length) {
      contador.textContent = "nenhum disco ainda";
      const aviso = document.createElement("p");
      aviso.className = "estante-vazia";
      aviso.textContent = "jogue seus áudios em musicas/ e gere o catálogo";
      prateleira.appendChild(aviso);
      return;
    }

    contador.textContent =
      discos.length === 1 ? "1 disco" : discos.length + " discos";

    discos.forEach((disco) => {
      const fragmento = modelo.content.cloneNode(true);
      const botao = fragmento.querySelector(".lp");
      const capa = fragmento.querySelector(".lp-capa");

      botao.dataset.id = disco.id;
      botao.setAttribute("aria-label", disco.titulo + ", de " + disco.artista);
      capa.src = disco.capa || capaDeMentira(disco);
      capa.alt = "Capa de " + disco.titulo;
      fragmento.querySelector(".lp-titulo").textContent = disco.titulo;
      fragmento.querySelector(".lp-artista").textContent = disco.artista;

      botao.addEventListener("click", () => {
        selecionar(botao);
        if (aoEscolher) aoEscolher(disco);
      });

      prateleira.appendChild(fragmento);
    });
  }

  VessL.estante = { montar };
})();
