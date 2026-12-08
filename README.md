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
