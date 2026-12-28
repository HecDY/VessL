(function () {
  const VessL = (window.VessL = window.VessL || {});

  function normalizar(disco, indice) {
    return {
      id: String(disco.id ?? indice),
      titulo: disco.titulo || "sem título",
      artista: disco.artista || "artista desconhecido",
      album: disco.album || "",
      arquivo: disco.arquivo || null,
      capa: disco.capa || null,
      duracao: disco.duracao || null,
      cor: disco.cor || null,
      cor2: disco.cor2 || null,
    };
  }

  async function buscar(caminho) {
    const resposta = await fetch(caminho, { cache: "no-store" });
    if (!resposta.ok) {
      throw new Error("não achei " + caminho);
    }
    const dados = await resposta.json();
    if (!Array.isArray(dados)) {
      throw new Error(caminho + " não é uma lista de discos");
    }
    return dados.map(normalizar);
  }

  async function carregar() {
    try {
      const discos = await buscar("dados/catalogo.json");
      if (discos.length) {
        return { discos, exemplo: false };
      }
      throw new Error("catálogo vazio");
    } catch (erro) {
      return { discos: await buscar("dados/catalogo.exemplo.json"), exemplo: true };
    }
  }

  VessL.biblioteca = { carregar };
})();
