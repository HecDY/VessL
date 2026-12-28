(function () {
  const VessL = (window.VessL = window.VessL || {});
  const volume = document.querySelector("#volume");
  const audio = document.querySelector("#audio");

  if (!volume) {
    return;
  }

  function sincronizarVolume() {
    const valor = Number(volume.value);
    volume.style.setProperty("--volume", String(valor / 100));

    if (audio) {
      audio.volume = valor / 100;
    }
  }

  volume.addEventListener("input", sincronizarVolume);
  sincronizarVolume();

  VessL.som = {
    sincronizarVolume,
    volume: () => Number(volume.value) / 100,
  };
})();
