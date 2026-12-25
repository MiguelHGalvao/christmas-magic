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

Este é um site estático: use Cloudflare Pages, GitHub Pages ou outro host estático, apontando para a raiz do repositório. Não há etapa de build. Configure o subdomínio pelo painel do provedor, verifique o TLS e teste a página real antes de divulgar o endereço. Nenhum domínio é configurado automaticamente pelo código.
