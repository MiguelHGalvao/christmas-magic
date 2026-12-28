# Christmas Magic

Candidata 1.0.0. Experi?ncia silenciosa de 39 segundos, em portugu?s. A vers?o 0.3.0 est? preservada no commit `22502a1`.

## Pr?via local

Execute `npm run build` com Node.js 20 ou superior. Sirva a pasta `dist` com `python -m http.server 8000 --directory dist` e abra http://localhost:8000. Para executar os testes de geometria, continuidade temporal e empacotamento, use `npm test`.

## Dire??o e implementa??o

| Intervalo | Encena??o |
|---|---|
| 0?10 s | Escrita sobre papel de algod?o em mesa de nogueira. A posi??o da ponta segue o comprimento dos tra?os. O punho deforma a fotografia em faixas. |
| 10?13 s | Uma frente dourada acompanha a tinta. Faixas do pinheiro se alargam e emergem enquanto a mesa d? lugar ? neve. |
| 12?17 s | L?mpadas de tons quentes acendem com fases independentes e uma luz difusa se projeta na neve. |
| 17?23 s | Aproxima??o com paralaxe. Dez faces texturizadas e um v?rtice elevado formam a estrela em proje??o perspectiva. |
| 23?25 s | Dois mil gr?os partem de posi??es amostradas no interior da estrela. |
| 25?34 s | Salvas em profundidades aparentes distintas. Trajet?rias com arrasto, gravidade, vento e rastros agrupados por intensidade. |
| 33?39 s | Part?culas convergem para uma m?scara dos glifos de Great Vibes e revelam o cart?o dourado. |

A composi??o h?brida conserva o detalhe fotogr?fico em cinco WebP locais e calcula movimento e ilumina??o em Canvas 2D. O tempo absoluto permite buscar um quadro sem reproduzir toda a sequ?ncia. Halos reutilizam texturas pequenas e a resolu??o interna pode diminuir quando o tempo entre quadros cresce. A prefer?ncia por movimento reduzido inicia o cart?o pausado. Os controles reaparecem com ponteiro ou teclado.

## Recursos e licen?as

A mesa ? um recurso original gerado para esta revis?o. M?o, pinheiro, estrela e paisagem s?o os quatro recursos gerados por IA descritos na vers?o anterior. A fonte Great Vibes ? distribu?da sob SIL Open Font License 1.1. O aviso completo acompanha o arquivo em [public/fonts/OFL.txt](public/fonts/OFL.txt). A aplica??o usa APIs nativas de navegador e Node.js, sem bibliotecas de execu??o de terceiros.

## Revis?o

[Quadros de produ??o e da candidata](docs/comparativo.jpg). A configura??o Wrangler identifica o diret?rio est?tico para a integra??o existente do Cloudflare Workers. A revis?o ocorre na branch `feature/cinematic-v1`.

### Desempenho observado

Chrome headless no Windows, DPR 1, sete amostras de 24 quadros por viewport, resolu??o interna adaptativa. Cada coluna mede a taxa de callbacks de anima??o a partir do instante indicado. Valores acima de 60 podem ocorrer pela janela curta de medi??o. Estes dados n?o medem apresenta??o f?sica nem substituem testes em aparelhos m?veis.

| Viewport | 2 s | 11 s | 15 s | 20 s | 24 s | 28 s | 35 s |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1920 ? 1080 | 62 | 61 | 60 | 59 | 44 | 61 | 59 |
| 1366 ? 768 | 61 | 60 | 60 | 61 | 61 | 60 | 61 |
| 768 ? 1024 | 63 | 60 | 61 | 61 | 56 | 60 | 62 |
| 390 ? 844 | 62 | 60 | 61 | 60 | 61 | 61 | 61 |
| 360 ? 800 | 61 | 60 | 60 | 61 | 61 | 61 | 61 |

A auditoria de produ??o em Chromium mostrou a composi??o procedural. O checkout cont?m as fotografias. A causa da diferen?a de entrega permanece sem confirma??o. Nas capturas da candidata, o relevo da estrela, a tipografia e a mesa s?o leg?veis. A anatomia ainda depende de uma ?nica pose de preens?o. O volume do pinheiro e as reflex?es dos ornamentos est?o incorporados ? fotografia. A fuma?a usa camadas de transpar?ncia. Falta valida??o em aparelhos f?sicos, Firefox e Safari, e perfil prolongado de mem?ria. A recomenda??o para produ??o ? reprova??o at? a revis?o desses pontos.
