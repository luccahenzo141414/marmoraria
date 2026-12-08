# Marmoraria Neves

Landing page estática em HTML, CSS e JavaScript. O ambiente de produção permanece na branch main; redesign-v2 é a branch de revisão.

## Teste local

Na raiz do projeto, execute `python -m http.server 8000` e abra http://localhost:8000.

## Fase 1

- Metadados SEO e compartilhamento, canonical, favicon, sitemap e robots.
- Remoção de avaliações provisórias (aguardar depoimentos reais autorizados).
- Navegação nativa, link de salto para o conteúdo e estado do menu mobile.
- Contagem acessível dinâmica do carrossel.
- Vídeo com reprodução manual, capa provisória de projeto existente e preload none.

## Fase 2 — Animações

- Entrada discreta, uma vez por bloco, via IntersectionObserver e CSS.
- Conteúdo visível por padrão, sem JavaScript ou com movimento reduzido.
- Removidos cálculos contínuos de opacidade e deslocamento, CSS injetado e classes antigas.
- A navegação ativa continua atualizada no requestAnimationFrame.
- Validar a nova aparência e o desempenho em navegadores antes de publicar.

## Fase 3 — Portfólio e apresentação

- Abertura com oferta principal e localização mais claras; paleta azul e dourado preservada.
- Galeria responsiva com quatro imagens existentes, links para ampliação e acesso por teclado.
- Removida a rotação automática e suas dependências de JavaScript.
- Não foram atribuídos materiais ou tipos de ambiente sem confirmação das fotos pelo cliente.
- Projeto exclusivamente institucional, sem agente de IA.

## Antes de publicar

- Confirmar telefone, foto de capa e dados comerciais com o cliente.
- Validar navegação por teclado, FAQ, galeria, vídeo, contraste e layouts mobile/desktop.
- Medir Lighthouse e validar indexação e configuração de segurança da hospedagem.
- Não mesclar na main sem aprovação.

## Revisão da versão 2.0

A abertura mostra a cozinha com ilha. As quatro obras do acervo têm legendas descritivas e abrem em uma galeria ampliada. Use os botões ou as setas do teclado para mudar de foto e Escape para voltar. Sem JavaScript, cada link abre a fotografia original. Para ampliar o acervo, acrescente um item à lista de projetos com a foto autorizada, a descrição visual e a legenda.

O Chrome foi testado localmente em 320, 375, 390, 430, 768, 1024, 1280 e 1440 px, com movimento reduzido. Foram conferidos largura da página, destinos internos, número nos links de WhatsApp, abertura do menu, FAQ, troca de foto e retorno do foco. O Instagram não estava acessível para importação. Nenhuma foto adicional foi incorporada. A entrega de mensagens, a indexação e as métricas de produção dependem do ambiente publicado.
