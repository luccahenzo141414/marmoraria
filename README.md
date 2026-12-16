# Marmoraria Neves 2.0

A branch feature/marmoraria-neves-2.0 parte da main e618502. O projeto entrega HTML estático com Vite. A navegação, o contato, as obras e o FAQ existem no HTML. O JavaScript adiciona o carrossel, o simulador, a navegação compacta e a animação. Não há servidor de aplicação.

## Executar

Use Node 22.12 ou superior compatível com Vite 7. Na raiz, rode `npm ci` e `npm run dev`. Abra o endereço indicado pelo Vite. Para conferir o pacote de hospedagem, use `npm run build` e `npm run preview`. A prévia exige HTTP.

Na Vercel, selecione Vite, raiz do repositório, instalação npm ci, build npm run build e saída dist. Use a prévia da branch. Em outra hospedagem estática, sirva o conteúdo de dist na raiz do domínio com suporte a módulos JavaScript e MP4.

## Estrutura

- index.html reúne a navegação, links comerciais, metadados, endereço, FAQ e projetos. Cada link dentro de .gallery fornece a imagem, texto alternativo e nome para o carrossel. Acrescente novas obras autorizadas seguindo a mesma marcação.
- script.js controla menu, gestos, diálogo, preferência de movimento e ScrollTrigger. O evento local whatsapp_click informa a seção. A página não envia dados a plataformas de anúncios. Antes de conectar uma plataforma, configure o consentimento e valide os identificadores com a empresa.
- scene.js carrega Three.js sob demanda, cria as lâminas e a ilha, limita a resolução, interrompe a renderização fora de vista e exibe imagens de reserva se perder o contexto. A cena usa iluminação de estúdio e geometria procedural. O catálogo e a cozinha compartilham os materiais.
- style.css contém o layout responsivo e a tipografia hospedada localmente. public/assets preserva os arquivos originais em /assets. public contém robots, sitemap e WebP ilustrativos.
- Não foi necessário migrar para React. A interatividade usa três cenas e controles nativos.

## Revisão

A versão inicial usava vídeo ao lado do título e avaliações pendentes. A nova abertura usa lâminas tridimensionais e leva ao simulador, às quatro fotos e ao vídeo. O mostruário usa quatro fotografias de referência do Wikimedia Commons, com autoria e links CC BY 2.0 na página de imagens de referência, e uma textura procedural de granito escuro. Os materiais simulados não representam estoque. Arraste as lâminas e a ilha com mouse ou toque. As setas giram as peças e Home restaura o ângulo inicial. A rotação automática respeita a preferência de movimento reduzido. O Instagram não estava acessível. Solicitar autorização para novos trabalhos, amostras comerciais e depoimentos.

Build e ESLint passaram. Chrome com Playwright e WebGL por software carregou os arquivos de dist via interceptação local. Foram conferidas as larguras de 1920, 1440, 1280, 768, 390, 360 e 320 px, incluindo navegação, largura, movimento reduzido, alternativas sem WebGL, diálogo, troca de material, zoom, gesto de toque, FAQ, vídeo, eventos e links. A verificação de tipos TypeScript não se aplica ao JavaScript deste projeto. O módulo 3D compartilhado mede 535,57 kB minificado e 133,53 kB gzip. O build alertou sobre o tamanho acima de 500 kB. Medir Lighthouse, FPS e Core Web Vitals na hospedagem e validar em aparelhos físicos antes da publicação.

## Da pedra à bancada

A seção #pedra substitui a sequência de fotos por uma transformação reversível. Role nos dois sentidos ou escolha Bloco, Corte, Polimento e Cozinha. O atalho para o simulador permite pular a cena. Com movimento reduzido ou pausado as etapas são manuais. O botão Ativar animação permite ativar apenas a rolagem desta cena. Sem WebGL 2 ou com economia de dados, as quatro imagens public/etapa-*.webp representam os mesmos estados e dispensam o renderizador desta seção.

- spline-kitchen.js descreve a composição criada no Spline, as dimensões em centímetros, o perfil do vaso criado no Higgsfield e a deformação do bloco. O tampo tem uma malha contínua durante todo o percurso. Trata-se de uma visualização artística.
- journey.js reproduz a composição em Three.js com a fotografia de mármore escuro de Thomas Quine creditada na página de imagens de referência. O navegador carrega o módulo perto da seção e desenha quando a posição ou a área disponível muda. A página funciona sem chamar serviços dos editores.
- script.js sincroniza o progresso com a rolagem nativa e os quatro botões. index.html e style.css fornecem a narrativa, a posição fixa dentro da seção e os estilos para telas menores.

Para conferir, abra /#pedra, role até a montagem da cozinha e volte ao bloco. Verifique também cada botão pelo teclado, o atalho ao simulador, a preferência de movimento reduzido e o carregamento com WebGL desabilitado. Gere novamente as imagens WebP se mudar o modelo. Os instantes normalizados das quatro imagens são 0, 0.39, 0.62 e 1.
