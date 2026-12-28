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
CAPAS = RAIZ / "capas"
SAIDA = RAIZ / "dados" / "catalogo.json"

EXTENSOES = {".mp3", ".wav", ".ogg", ".oga", ".flac", ".m4a", ".aac", ".opus"}

CORES = [
    ("#315C5B", "#142726"),
    ("#8A5A2B", "#2E1D10"),
    ("#7A3B2E", "#2A140F"),
    ("#4B4E7A", "#191A2E"),
    ("#6B7A3A", "#232A12"),
    ("#8C3A4B", "#2E1219"),
    ("#2E5A7A", "#10222E"),
    ("#7A5A8C", "#241A2E"),
    ("#3A7A5C", "#122A20"),
    ("#A66A2E", "#2E1E0E"),
    ("#5A3A6B", "#1D1226"),
    ("#74624A", "#241D14"),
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

def limpar_titulo(texto):
    if not texto:
        return texto
    limpo = arrumar(texto)
    if " - " not in limpo and limpo.count("-") >= 2:
        limpo = arrumar(limpo.replace("-", " "))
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

def tem_capa_embutida(arquivo):
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return False

    comando = [
        ffprobe,
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=codec_type",
        "-of", "csv=p=0",
        str(arquivo),
    ]

    try:
        resultado = subprocess.run(
            comando, capture_output=True, text=True, timeout=10, check=True
        )
    except Exception:
        return False

    return "video" in resultado.stdout

def extrair_capa(arquivo, disco_id):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg or not tem_capa_embutida(arquivo):
        return None

    CAPAS.mkdir(parents=True, exist_ok=True)
    destino = CAPAS / f"{disco_id}.jpg"
    relativo = destino.relative_to(RAIZ).as_posix()

    if destino.exists() and destino.stat().st_mtime >= arquivo.stat().st_mtime:
        return quote(relativo)

    comando = [
        ffmpeg,
        "-y",
        "-v", "error",
        "-i", str(arquivo),
        "-an",
        "-frames:v", "1",
        "-q:v", "3",
        str(destino),
    ]

    try:
        subprocess.run(comando, capture_output=True, text=True, timeout=20, check=True)
    except Exception:
        if destino.exists():
            destino.unlink()
        return None

    if destino.exists() and destino.stat().st_size > 0:
        return quote(relativo)

    return None

def cores_para(chave, usadas):
    indice = int(hashlib.sha256(chave.encode("utf-8")).hexdigest(), 16) % len(CORES)
    while CORES[indice] in usadas and len(usadas) < len(CORES):
        indice = (indice + 1) % len(CORES)
    usadas.add(CORES[indice])
    return CORES[indice]

def main():
    ACERVO.mkdir(parents=True, exist_ok=True)
    CAPAS.mkdir(parents=True, exist_ok=True)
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
    cores_usadas = set()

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

        cor, cor2 = cores_para(relativo, cores_usadas)
        capa = extrair_capa(arquivo, disco_id)

        discos.append(
            {
                "id": disco_id,
                "titulo": meta.get("titulo") or titulo_nome,
                "artista": meta.get("artista") or artista_nome,
                "album": meta.get("album") or "",
                "arquivo": quote(relativo),
                "capa": capa,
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
        marca = " (capa real)" if disco["capa"] else ""
        print(f"- {disco['titulo']}: {disco['artista']}{marca}")

if __name__ == "__main__":
    main()
