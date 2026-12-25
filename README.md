# Christmas Magic

Um curta natalino procedural para navegador: uma mão desenha a árvore, os pisca-piscas acendem, a câmera mergulha na estrela dourada, a estrela se torna partículas e fogos de artifício, e a mensagem Feliz Natal encerra a experiência.

## Executar localmente

Requisitos para desenvolvimento: Node.js 20+ (build) e Python 3 (servidor estático). Alternativamente use qualquer servidor HTTP estático.

```sh
npm run dev
```

Abra http://localhost:8000. Nenhuma dependência de produção ou backend; os quatro elementos fotográficos gerados por IA são servidos do próprio site em WebP. A trajetória da caneta e todos os movimentos são calculados por Canvas 2D; a geometria é medida a partir do canal alfa da árvore e da ponta da caneta. Se uma imagem estiver indisponível, a cena usa o desenho procedural original.

## Animação

| Tempo | Cena |
|---|---|
| 0–10 s | Desenho progressivo, mão e caneta |
| 10–17 s | Transição do papel, árvore colorida e luzes |
| 17–23 s | Zoom e isolamento da estrela dourada |
| 23–25 s | Transformação em partículas |
| 25–33 s | Fogos de artifício |
| 33–39 s | Feliz Natal! e encerramento |

O Canvas 2D usa tempo absoluto com geometria e partículas determinísticas, suporte a telas móveis, controles de pausa, progresso, reinício e preferência de movimento reduzido. A animação é silenciosa. A mão e a árvore usam imagens de aparência fotográfica geradas por IA, animadas em camadas; não são gravações reais.

## Testes

Com Node.js 20+:

```sh
npm test
```

## Publicação

Destino: `feliznatal.miguelgalvao.com.br`.

O site é estático e não exige dependências de produção. O build copia somente os arquivos necessários, evitando publicar os testes e a documentação.

```sh
npm run build
npm run preview
```

Configuração de homologação no Cloudflare Pages:

- Repositório: `MiguelHGalvao/christmas-magic`
- Branch: `main`
- Preset: nenhum (site estático)
- Comando de build: `npm run build`
- Diretório de saída: `dist`
- Diretório raiz: a raiz do repositório
- Runtime de build: Node.js 20 ou superior

Ao atualizar a branch main, confira o deploy e o HTTPS do domínio configurado no provedor. Nenhum domínio é configurado automaticamente pelo código.
