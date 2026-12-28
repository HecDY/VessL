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

    const tela = document.createElement("canvas");
    tela.width = 600;
    tela.height = 600;
    const ctx = tela.getContext("2d");

    const degrade = ctx.createLinearGradient(0, 0, 600, 600);
    degrade.addColorStop(0, cor);
    degrade.addColorStop(1, cor2);
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, 600, 600);

    ctx.beginPath();
    ctx.arc(435, 150, 195, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(237,230,214,0.14)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(435, 150, 120, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(237,230,214,0.35)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.strokeStyle = "rgba(237,230,214,0.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 548, 548);

    ctx.fillStyle = "#EDE6D6";
    ctx.font = "148px Georgia, serif";
    ctx.fillText(iniciais, 48, 515);

    ctx.fillStyle = "#C5A059";
    ctx.fillRect(52, 542, 120, 6);

    return tela.toDataURL("image/jpeg", 0.85);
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
        aoEscolher(disco, indice, lp);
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
