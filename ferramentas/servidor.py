#!/usr/bin/env python3
"""Servidor local do VessL.

Serve os arquivos do projeto e, antes de entregar o catálogo,
varre a pasta acervo/ de novo. Assim basta jogar um mp3 lá
dentro e atualizar a página, sem rodar gerador na mão.
"""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock
from urllib.parse import urlparse
import subprocess
import sys

RAIZ = Path(__file__).resolve().parents[1]
GERADOR = RAIZ / "ferramentas" / "gerar-catalogo.py"

class Manipulador(SimpleHTTPRequestHandler):
    trava_catalogo = Lock()

    def do_GET(self):
        caminho = urlparse(self.path).path

        if caminho == "/dados/catalogo.json":
            self.atualizar_catalogo()

        super().do_GET()

    def atualizar_catalogo(self):
        with self.trava_catalogo:
            try:
                resultado = subprocess.run(
                    [sys.executable, str(GERADOR)],
                    cwd=RAIZ,
                    capture_output=True,
                    text=True,
                    timeout=30,
                    check=True,
                )
                saida = resultado.stdout.strip()
                if saida:
                    print(saida, flush=True)
            except Exception as erro:
                print(f"[VessL] não consegui atualizar o catálogo: {erro}", flush=True)

    def end_headers(self):
        caminho = urlparse(self.path).path.lower()

        if caminho == "/" or caminho.endswith((".html", ".js", ".css", ".json")):
            self.send_header("Cache-Control", "no-store")

        super().end_headers()

    def log_message(self, formato, *args):
        print(f"[VessL] {self.address_string()} {formato % args}", flush=True)

def main():
    porta = 8000
    manipulador = partial(Manipulador, directory=str(RAIZ))
    servidor = ThreadingHTTPServer(("127.0.0.1", porta), manipulador)

    print(f"VessL rodando em http://localhost:{porta}")
    print("O acervo é varrido toda vez que a página abre.")
    print("Ctrl+C para parar.")

    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("\nVessL encerrado.")

if __name__ == "__main__":
    main()
