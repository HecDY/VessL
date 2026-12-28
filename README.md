# VessL

**Uma vitrola local para a sua própria coleção de música.**

Sem nuvem. Sem assinatura. Sem algoritmo decidindo o que você ouve.  
Você joga os arquivos numa pasta, abre o navegador e a estante está pronta.

![status](https://img.shields.io/badge/status-em%20constru%C3%A7%C3%A3o-C5A059?style=flat-square&labelColor=141210)
![local first](https://img.shields.io/badge/local--first-sem%20nuvem-E07A2E?style=flat-square&labelColor=141210)
![python](https://img.shields.io/badge/python-3-EDE6D6?style=flat-square&labelColor=141210)
![web](https://img.shields.io/badge/html%20%2B%20css%20%2B%20js-sem%20framework-8C8275?style=flat-square&labelColor=141210)

</div>

---

## O que é

**VessL** vem de *vessel*, recipiente. O vinil é o recipiente físico da música, e o navegador vira a casa local dela.

A ideia é simples: sua coleção mora no seu computador, numa pasta chamada `acervo/`. O VessL varre essa pasta, monta uma estante de LPs e coloca uma vitrola do lado. Você escolhe o disco, o prato gira, o braço acompanha a faixa e o som acelera e desacelera junto com a rotação, igual máquina de verdade.

Nada sai da sua máquina. Nada precisa de conta. Nada fica carregando de servidor dos outros.

## O que já funciona

- **Estante de LPs**: passar o mouse na capa faz o vinil deslizar pra fora.
- **Vitrola animada**: prato girando, selo central com capa, título e artista.
- **Disco voador**: ao clicar num LP, o vinil sai de trás da capa, viaja girando e pousa no prato.
- **Braço que acompanha a faixa**: começa na borda e caminha pro centro conforme a música toca.
- **Play e pause mecânicos**: o disco acelera e desacelera gradualmente, e o som vai junto.
- **Chiado opcional**: hiss baixinho e estalinhos aleatórios de agulha nos sulcos, numa chavinha física.
- **Volume de verdade**: o preenchimento acompanha o botão, sem dessincronizar.
- **Acervo automático**: jogou o arquivo em `acervo/`, atualizou a página, apareceu na estante.
- **Arrastar e soltar**: dá pra arrastar um áudio pra página e ouvir na hora.
- **Capa embutida**: se o arquivo tiver arte dentro dele, ela é extraída e usada na estante e no selo.
- **Capa de reserva**: sem arte embutida, cada disco ganha uma capa própria, com cor que não repete enquanto tiver cor sobrando.
- **Luz de status e favicon**: porque detalhe pequeno também é acabamento.

## Como rodar

Você precisa de **Python 3** e um navegador. Para ler título, artista, duração e capa embutida dos arquivos, o VessL usa `ffprobe` e `ffmpeg` se eles estiverem instalados. Sem eles, ele se vira com o nome do arquivo.

```bash
git clone git@github.com:HecDY/VessL.git
cd VessL
python3 ferramentas/servidor.py
```

Depois abre no navegador:

```text
http://localhost:8000
```

Para parar o servidor, `Ctrl+C` no terminal.

## Como adicionar música

Joga os arquivos dentro da pasta `acervo/` e atualiza a página. Só isso.

```bash
cp ~/Downloads/minha-musica.mp3 acervo/
```

Formatos aceitos:

```text
mp3  wav  ogg  oga  flac  m4a  aac  opus
```

### Nomes e organização

Não precisa ser tudo minúsculo. Aceita espaço, acento, maiúscula e subpasta. Organiza do jeito que fizer sentido pra você:

```text
acervo/
  Natal.mp3
  Clara Ferraz - Último Trem.mp3
  Trio Serrana/
    Estrada de Terra/
      01 - Poeira.mp3
      02 - Rio Abaixo.mp3
```

Como ele entende:

| Situação | O que aparece |
| --- | --- |
| Arquivo com tags de título, artista e álbum | As tags mandam |
| `Artista - Título.mp3` | Artista e título separados pelo nome |
| `Artista/Álbum/01 - Título.mp3` | Artista e álbum vêm das pastas |
| `Natal.mp3` | Título “Natal”, artista desconhecido |
| Arquivo com capa embutida | A capa real entra na estante e no selo |
| Arquivo sem capa | Capa de reserva colorida com a inicial |

## Atalhos de teclado

Pra quem gosta de comandar a vitrola sem tirar a mão do teclado, igual DJ de terminal.

| Tecla | O que faz |
| --- | --- |
| `Espaço` | Play e pause, com aceleração e desaceleração do disco |
| `←` | Disco anterior |
| `→` | Próximo disco |
| `↑` | Volume sobe de 5 em 5 |
| `↓` | Volume desce de 5 em 5 |
| `M` | Mudo, e apertando de novo volta o volume de antes |
| `C` | Liga e desliga o chiado de agulha |
| `1` a `9` | Escolhe o disco pela posição na estante, com voo até o prato |

Detalhes de comportamento:

- Segurar o espaço não vira metralhadora de play e pause. Um aperto, uma ação.
- Segurar as setas de volume pode, aí ele vai subindo ou descendo continuamente.
- Os números chamam o disco pela ordem da estante: `1` é o primeiro LP, `2` é o segundo, e assim por diante.
- Atalho com `Ctrl`, `Alt` ou tecla do sistema continua sendo do navegador e do sistema operacional. O VessL não sequestra combinação de ninguém.
- Se um dia tiver campo de busca e tu estiver digitando nele, os atalhos não disparam no meio da palavra. Prioridades.

## Como funciona por dentro

```text
acervo/                  suas músicas, do seu jeito
   │
   ▼
ferramentas/servidor.py  serve a página e varre o acervo ao abrir
   │
   ▼
dados/catalogo.json      catálogo gerado na hora
   │
   ▼
index.html + css/ + js/  estante, vitrola, som e chiado
```

O servidor é um Pythonzinho local, sem dependência externa. Toda vez que a página pede o catálogo, ele roda o gerador de novo, então música nova aparece sem passo manual.

Se quiser gerar o catálogo na mão, também dá:

```bash
python3 ferramentas/gerar-catalogo.py
```

## Estrutura do projeto

```text
VessL/
  index.html              a sala: estante e vitrola
  css/
    variaveis.css         paleta e medidas
    base.css              fundo, tipografia e clima do ambiente
    estante.css           prateleira e capas de LP
    vitrola.css           prato, disco, selo e braço
    controles.css         botões, volume, chavinhas e luz
  js/
    biblioteca.js         lê o catálogo
    estante.js            monta os discos e as capas de reserva
    vitrola.js            prato, braço, tempo e estado
    som.js                áudio, volume e chiado
    main.js               amarra tudo
  ferramentas/
    servidor.py           servidor local que varre o acervo
    gerar-catalogo.py     transforma a pasta acervo/ em catálogo
  dados/
    catalogo.json         gerado, não vai pro Git
  acervo/                 suas músicas, não vão pro Git
  capas/                  capas extraídas, não vão pro Git
  docs/
    conceito.md           a ideia original do projeto
```

## Privacidade

Sua música é sua. Por isso o `.gitignore` mantém fora do Git:

- tudo que está em `acervo/`
- as capas extraídas em `capas/`
- o catálogo gerado em `dados/catalogo.json`

O repositório guarda só o código da vitrola, nunca a coleção.

## Paleta

| Cor | Uso |
| --- | --- |
| `#141210` | fundo da sala, carvão profundo |
| `#231C16` | madeira escura dos móveis |
| `#C5A059` | dourado envelhecido dos metais |
| `#E07A2E` | âmbar de válvula das luzinhas |
| `#EDE6D6` | papel creme do texto principal |
| `#8C8275` | sépia suave do texto secundário |

## Diário de bordo: perrengues oficiais

Todo projeto tem commit. Este aqui também tem lore.

| Perrengue | Causa real | Moral da história |
| --- | --- | --- |
| A música nova não aparecia na estante | A página lia o catálogo antigo, não a pasta direto | Nasceu o servidor que varre o acervo ao abrir |
| As três primeiras capas ficaram da mesma cor | O sorteio por hash caiu no mesmo índice da paleta nas três | Probabilidade baixa não é probabilidade zero |
| O botão funcionava, mas o console tava vermelho | O JS procurava `#luz` e o HTML chamava `luz-status` | Um id errado derruba a função no meio |
| O título entrou como `Relicario-de-geada` | Nome e tag em formato slug, com acento removido na mão | O sistema limpa hífen, mas não adivinha o á |
| O terminal ficou preso no `>` | Sobrou algum caractere da colagem | Ctrl+C cancela a linha, não desfaz commit |
| O preenchimento do volume não acompanhava o botão | Visual e valor estavam dessincronizados | Botão físico também precisa de feedback |
| Medo do chiado virar fritura | Hiss baixinho com estalos aleatórios | Aprovado: bem vinil, sem melhorias |
| A capa real nunca aparecia | Nenhuma das três primeiras músicas tinha capa embutida | A capa de reserva virou identidade da estante |

## Parece bug, mas é feature

- **A música começa grave e vai afinando**: ao dar play, o prato ganha velocidade aos poucos e o áudio acompanha. Ao pausar, acontece o contrário, o som desce como disco perdendo força. Não é desafinação, é física de mentirinha com `playbackRate` e preservação de tom desligada.
- **O disco para antes de virar entidade demoníaca**: navegador não gosta de taxa de reprodução zero, então existe uma taxa mínima segura. O efeito continua convincente sem invocar nada.
- **O chiado estala do nada**: é aleatório de propósito, igual agulha encontrando poeira. Se um dia parecer fritura, desliga a chavinha e finge que é CD.
- **A capa é só uma letra**: não é imagem quebrada. É a capa de reserva de quem não trouxe arte embutida.
- **O título perdeu o acento**: se o arquivo e a tag não têm acento, o VessL não inventa português. Ele limpa o slug, mas milagre ortográfico fica pra próxima versão.
- **A luzinha acende e o console fica zero**: vermelho no console não combina com a paleta da sala. Aqui, erro não é decoração.

## FAQ que ninguém pediu

**Funciona na minha máquina?**  
Sim. Neste projeto, isso não é desculpa, é o produto.

**Cadê minhas músicas no 【entity-GitHub¦canonical_name=GitHub】?**  
No seu computador, onde elas devem estar. O repositório guarda a vitrola, não a coleção.

**Posso jogar dez mil músicas no acervo?**  
Pode, mas a abertura da página vai pedir cache, busca e talvez um café. Hoje ele varre o acervo ao abrir, então coleção gigante merece otimização antes do despejo.

**Precisa renomear tudo pra minúsculo e sem acento?**  
Não. Aceita espaço, acento, maiúscula e subpasta. Nome bonito na pasta vira nome bonito na estante.

**É `acervo` ou `acervos`?**  
`acervo`, no singular. Se a música sumiu, confere isso antes de culpar o JavaScript.

**O Ctrl+C desfaz o commit?**  
Não. Ele só cancela o comando pendurado e salva sua dignidade no terminal.

## Estado do projeto

Projeto pessoal, em construção, um passo de cada vez.

- [x] Estante de LPs com vinil deslizando no hover
- [x] Vitrola girando com selo dinâmico
- [x] Braço acompanhando a faixa
- [x] Áudio real com aceleração e desaceleração
- [x] Chiado de agulha opcional
- [x] Acervo local varrido automaticamente
- [x] Capa embutida e capa de reserva sem repetir cor
- [ ] Cache do catálogo para coleções com centenas de músicas
- [ ] Busca e filtro na estante
- [x] Animação do disco saindo da capa até o prato
- [x] Atalhos de teclado
- [ ] Arrastar a agulha para buscar um ponto da faixa

## Filosofia

Streaming é prateleira dos outros. O VessL é a sua.

Aqui quem organiza é você, quem escolhe é você, e a música mora onde sempre deveria ter morado: na sua casa, no seu disco, na sua pasta.

---

<div align="center">

Feito à mão, localmente, por **HecDY**.

*Joga no acervo. Atualiza a página. Abaixa a agulha.*

</div>
