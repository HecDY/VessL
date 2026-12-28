#!/usr/bin/env python3
"""Varre a pasta acervo/ e gera dados/catalogo.json pro VessL ler."""

from pathlib import Path
from urllib.parse import quote
import hashlib
import json
import re
import shutil
import subprocess
import unicodedata

RAIZ = Path(__file__).resolve().parents[1]
ACERVO = RAIZ / "acervo"
SAIDA = RAIZ / "dados" / "catalogo.json"

EXTENSOES = {".mp3", ".wav", ".ogg", ".oga", ".flac", ".m4a", ".aac", ".opus"}

CORES = [
    ("#315C5B", "#142726"),
    ("#8A5A2B", "#2E1D10"),
    ("#7A3B2E", "#2A140F"),
    ("#4B4E7A", "#191A2E"),
    ("#6B7A3A", "#232A12"),
    ("#8C3A4B", "#2E1219"),
]

def slug(texto):
    sem_acento = unicodedata.normalize("NFKD", texto).encode("ascii", "ignore").decode()
    limpo = re.sub(r"[^a-zA-Z0-9]+", "-", sem_acento).strip("-").lower()
    return limpo or "disco"

def arrumar(texto):
    limpo = re.sub(r"\s+", " ", texto.replace("_", " ")).strip()
    if limpo and limpo == limpo.lower():
        limpo = limpo[:1].upper() + limpo[1:]
    return limpo

def titulo_e_artista_do_nome(arquivo):
    base = arrumar(arquivo.stem)
    if " - " in base:
        artista, titulo = base.split(" - ", 1)
        return arrumar(titulo), arrumar(artista)
    return base or "Sem título", "artista desconhecido"

def metadados(arquivo):
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return {}

    comando = [
        ffprobe,
        "-v", "error",
        "-show_entries", "format=duration:format_tags=title,artist,album",
        "-of", "json",
        str(arquivo),
    ]

    try:
        resultado = subprocess.run(
            comando, capture_output=True, text=True, timeout=10, check=True
        )
        formato = json.loads(resultado.stdout).get("format", {})
    except Exception:
        return {}

    tags = {chave.lower(): valor for chave, valor in formato.get("tags", {}).items()}

    duracao = None
    try:
        duracao = round(float(formato.get("duration")))
    except (TypeError, ValueError):
        pass

    return {
        "titulo": tags.get("title"),
        "artista": tags.get("artist"),
        "album": tags.get("album"),
        "duracao": duracao,
    }

def cores_para(chave):
    indice = int(hashlib.sha1(chave.encode("utf-8")).hexdigest()[:8], 16) % len(CORES)
    return CORES[indice]

def main():
    ACERVO.mkdir(parents=True, exist_ok=True)
    SAIDA.parent.mkdir(parents=True, exist_ok=True)

    arquivos = sorted(
        (
            caminho
            for caminho in ACERVO.rglob("*")
            if caminho.is_file() and caminho.suffix.lower() in EXTENSOES
        ),
        key=lambda caminho: caminho.relative_to(ACERVO).as_posix().lower(),
    )

    discos = []
    ids_usados = set()

    for arquivo in arquivos:
        relativo = arquivo.relative_to(RAIZ).as_posix()
        meta = metadados(arquivo)
        titulo_nome, artista_nome = titulo_e_artista_do_nome(arquivo)

        base_id = slug(arquivo.relative_to(ACERVO).with_suffix("").as_posix())
        disco_id = base_id
        contador = 2
        while disco_id in ids_usados:
            disco_id = f"{base_id}-{contador}"
            contador += 1
        ids_usados.add(disco_id)

        cor, cor2 = cores_para(relativo)

        discos.append(
            {
                "id": disco_id,
                "titulo": meta.get("titulo") or titulo_nome,
                "artista": meta.get("artista") or artista_nome,
                "album": meta.get("album") or "",
                "arquivo": quote(relativo),
                "capa": None,
                "duracao": meta.get("duracao"),
                "cor": cor,
                "cor2": cor2,
            }
        )

    SAIDA.write_text(
        json.dumps(discos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    print(f"{len(discos)} disco(s) no acervo, catálogo gerado em dados/catalogo.json")
    for disco in discos:
        print(f"- {disco['titulo']}: {disco['artista']}")

if __name__ == "__main__":
    main()
