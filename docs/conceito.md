# VessL, conceito

## 1. Identidade e conceito

**Nome**: VessL, de vessel, recipiente.

Cria uma metáfora direta entre o disco de vinil, o recipiente físico que guarda o som, e o navegador que abriga as suas músicas localmente, sem depender da nuvem, de assinaturas ou de algoritmos. Basta jogar seus arquivos de áudio na pasta do projeto e a coleção já aparece pronta para tocar.

## 2. A experiência visual e tátil

A interface abandona listas frias de streaming e reproduz o ritual de ouvir um disco em casa, dividida em dois momentos.

### A estante de discos (seleção)

As músicas aparecem organizadas como uma coleção real de LPs. Ao passar o cursor sobre um álbum ou single, a capa desliza levemente revelando a borda preta do vinil.

### A vitrola (reprodução)

- **O encaixe**: ao escolher um disco, uma animação fluida simula o vinil saindo da capa e sendo posicionado no prato do toca-discos.
- **O selo central**: o rótulo circular no meio do vinil é gerado dinamicamente com a arte da capa, o nome da música e o artista, girando em tempo real junto com o disco.
- **A mecânica**: o braço da agulha se desloca suavemente até a borda do vinil para iniciar a faixa e avança em direção ao centro conforme a música progride. Os controles seguem a mesma lógica física, com chaves seletoras e botões giratórios (knobs) para volume e ajustes.

## 3. Imersão sonora e física do áudio

O som acompanha o movimento visual para criar sensação de peso e realismo.

- **Aceleração e desaceleração**: ao apertar Play ou Pause, o disco ganha ou perde rotação gradualmente, fazendo o áudio acompanhar o embalo do prato como em uma vitrola mecânica de verdade.
- **Textura analógica**: um seletor físico no painel permite ativar um chiado sutil de agulha correndo nos sulcos do vinil em segundo plano, trazendo o clima acolhedor de uma prensagem física.
- **Privacidade e resposta instantânea**: tudo roda diretamente na máquina do usuário, basta colocar as músicas na pasta local para que elas ganhem vida na estante, garantindo reprodução imediata, sem carregamento de rede e com total controle sobre a própria biblioteca.

## 4. Coloração e identidade visual

A paleta foi pensada para recriar o clima acolhedor de uma sala de audição à meia-luz, combinando tons quentes e profundos que valorizam as capas dos álbuns e os detalhes analógicos sem cansar a vista.

| Cor | Hex | Uso |
| --- | --- | --- |
| Carvão profundo | #141210 | Fundo principal, um preto quente com leve nuance terrosa, como uma galeria escura para destacar a arte dos discos |
| Madeira nogueira escura | #231C16 | Superfícies e móvel, na base da vitrola e na estante, trazendo peso e textura de equipamento clássico |
| Dourado envelhecido | #C5A059 | Ornamentos e metais, nas bordas da tela, no braço da agulha e na assinatura VessL, remetendo a selos fonográficos antigos |
| Âmbar válvula | #E07A2E | Luzes e indicadores, inspirado no brilho de amplificadores valvulados, em status ligado, rotação e controles ativos |
| Papel creme | #EDE6D6 | Textos principais, títulos das músicas, nomes dos artistas e rótulos centrais dos vinis |
| Sépia suave | #8C8275 | Textos secundários, tempo das faixas, legendas e elementos em repouso |


## Como colocar música

Tem dois jeitos de tacar música no VessL:

1. Soltar o arquivo em cima da página. Toca na hora, mas vive só naquela sessão.
2. Jogar o arquivo na pasta `acervo/` e gerar o catálogo. Esse é o jeito permanente, a coleção de verdade.

    cp ~/Downloads/natal.mp3 ~/VessL/acervo/
    cd ~/VessL
    python3 ferramentas/gerar-catalogo.py

Depois é só atualizar a página que o disco aparece na estante.
