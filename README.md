# Christmas Magic

Um curta natalino procedural para navegador: uma mão desenha a árvore, os pisca-piscas acendem, a câmera mergulha na estrela dourada, a estrela se torna partículas e fogos de artifício, e a mensagem Feliz Natal encerra a experiência.

## Executar localmente

Requisito: Python 3 (apenas para servir os arquivos estáticos). Alternativamente use qualquer servidor HTTP estático.

```sh
python3 -m http.server 8000
```

Abra http://localhost:8000. Nenhuma instalação de dependências ou backend; nenhum conteúdo externo é solicitado em execução.

## Animação

| Tempo | Cena |
|---|---|
| 0–10 s | Desenho progressivo, mão e caneta |
| 10–17 s | Transição do papel, árvore colorida e luzes |
| 17–23 s | Zoom e isolamento da estrela dourada |
| 23–25 s | Transformação em partículas |
| 25–33 s | Fogos de artifício |
| 33–39 s | Feliz Natal! e encerramento |

O Canvas 2D usa tempo absoluto com geometria e partículas determinísticas, suporte a telas móveis, controles de pausa, progresso, reinício e preferência de movimento reduzido. A animação é silenciosa. A mão é estilizada; não é uma fotografia.

## Testes

Com Node.js 20+:

```sh
npm test
```

## Publicação planejada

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

Primeiro confira a URL de preview atribuída pelo provedor. Vincule o subdomínio e verifique HTTPS somente após a aprovação visual e funcional. Nenhum domínio é configurado automaticamente pelo código.
