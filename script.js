document.addEventListener('DOMContentLoaded', () => {
    'use strict';

    const header = document.getElementById('header');
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = [...document.querySelectorAll('main section[id]')];

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    let frameScheduled = false;

    /* ========================================
       MENU MOBILE
    ======================================== */

    function fecharMenu(devolverFoco = false) {
        if (!menuToggle || !navMenu) return;

        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');

        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');

        document.body.classList.remove('menu-open');
        document.body.style.overflow = '';

        if (devolverFoco) menuToggle.focus();
    }

    menuToggle?.addEventListener('click', () => {
        if (!navMenu) return;

        const aberto = !navMenu.classList.contains('active');

        menuToggle.classList.toggle('active', aberto);
        navMenu.classList.toggle('active', aberto);

        menuToggle.setAttribute('aria-expanded', String(aberto));
        menuToggle.setAttribute(
            'aria-label',
            aberto ? 'Fechar menu' : 'Abrir menu'
        );

        document.body.style.overflow = aberto ? 'hidden' : '';
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => fecharMenu());
    });

    document.addEventListener('keydown', event => {
        if (
            event.key === 'Escape' &&
            navMenu?.classList.contains('active')
        ) {
            fecharMenu(true);
        }
    });

    window.matchMedia('(min-width: 993px)')
        .addEventListener('change', event => {
            if (event.matches) fecharMenu();
        });

    /* ========================================
       NAVEGAÇÃO SUAVE
    ======================================== */

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const href = link.getAttribute('href');

            if (!href || href === '#') return;

            let id;

            try {
                id = decodeURIComponent(href.slice(1));
            } catch {
                return;
            }

            const target = document.getElementById(id);

            if (!target) return;

            event.preventDefault();
            fecharMenu();

            const top =
                target.getBoundingClientRect().top +
                window.scrollY -
                (header?.offsetHeight || 0) -
                12;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: reducedMotion.matches ? 'auto' : 'smooth'
            });
        });
    });

    /* ========================================
       PERGUNTAS FREQUENTES
    ======================================== */

    const faqUpdates = [];

    document.querySelectorAll('.faq-item').forEach(item => {
        const button = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (!button || !answer) return;

        const usesGrid = Boolean(
            answer.querySelector('.faq-answer-inner')
        );

        function atualizarResposta() {
            const aberto = item.classList.contains('active');

            button.setAttribute('aria-expanded', String(aberto));
            answer.toggleAttribute('inert', !aberto);

            if (!usesGrid) {
                answer.style.maxHeight = aberto
                    ? `${answer.scrollHeight}px`
                    : null;
            }
        }

        button.addEventListener('click', () => {
            item.classList.toggle('active');
            atualizarResposta();
            agendarAtualizacao();
        });

        faqUpdates.push(atualizarResposta);
        atualizarResposta();
    });

    /* ========================================
       REMOVE AS ANIMAÇÕES ANTERIORES
    ======================================== */

    [
        'scroll-animation-styles',
        'scroll-linked-animation-styles',
        'neves-scroll-progress-styles'
    ].forEach(id => {
        document.getElementById(id)?.remove();
    });

    document.querySelectorAll(
        '.fade-in, .scroll-linked-item, .reveal-active'
    ).forEach(element => {
        element.classList.remove(
            'scroll-reveal',
            'saiu-por-cima',
            'reveal-active',
            'reveal-disabled',
            'from-top',
            'scroll-linked-item',
            'scroll-linked-visible'
        );

        element.classList.add('visible', 'esta-visivel');

        [
            '--scroll-opacity',
            '--scroll-y',
            '--reveal-delay'
        ].forEach(property => {
            element.style.removeProperty(property);
        });
    });

    /* ========================================
       ESTILOS DO NOVO EFEITO
    ======================================== */

    const style = document.createElement('style');

    style.id = 'neves-scroll-progress-styles';

    style.textContent = `
        /*
         * Neutraliza apenas os efeitos de entrada antigos.
         * Mantém as demais características visuais do site.
         */
        .fade-in {
            opacity: 1 !important;
            transform: none !important;
            animation: none !important;
        }

        [data-neves-scroll] {
            opacity: var(--neves-opacity, 1) !important;

            transform: translate3d(
                0,
                var(--neves-y, 0px),
                0
            ) !important;

            animation: none !important;

            transition-property:
                background-color,
                border-color,
                box-shadow !important;

            transition-duration: 0.25s !important;
            transition-delay: 0s !important;
        }

        @media (prefers-reduced-motion: reduce) {
            [data-neves-scroll] {
                opacity: 1 !important;
                transform: none !important;
                animation: none !important;
            }
        }
    `;

    document.head.appendChild(style);

    /* ========================================
       ESCOLHE BLOCOS MENORES EM TODAS AS SEÇÕES
    ======================================== */

    const targets = new Set();

    function adicionar(element) {
        if (element) targets.add(element);
    }

    /*
     * Textos grandes são divididos em seus filhos diretos.
     * Assim, título e parágrafos não dependem da saída
     * de uma coluna inteira para começar a desaparecer.
     */
    const splitSelectors = [
        '.hero-text',
        '.section-header',
        '.sobre-text',
        '.beneficios-text'
    ].join(',');

    document.querySelectorAll(splitSelectors).forEach(container => {
        [...container.children].forEach(child => {
            if (child.matches('script, style')) return;

            if (child.matches('.beneficios-list')) {
                [...child.children].forEach(adicionar);
            } else {
                adicionar(child);
            }
        });
    });

    const blockSelectors = [
        '.hero-visual',
        '.sobre-box',
        '.servico-card',
        '.projetos-carrossel',
        '.beneficios-card',
        '.depoimento-card',
        '.faq-item',
        '.contato-info',
        '.contato-card',
        '.footer-content > div',
        '.footer-bottom'
    ].join(',');

    document.querySelectorAll(blockSelectors).forEach(adicionar);

    /*
     * Inclui outros elementos fade-in que ainda não
     * estejam representados pelos seletores anteriores.
     */
    document.querySelectorAll('main .fade-in').forEach(element => {
        const alreadyCovered = [...targets].some(target => {
            return (
                target === element ||
                target.contains(element) ||
                element.contains(target)
            );
        });

        if (!alreadyCovered) adicionar(element);
    });

    /*
     * Impede que pai e filho recebam o mesmo efeito
     * simultaneamente.
     */
    const elements = [...targets].filter(element => {
        return ![...targets].some(other => {
            return other !== element && other.contains(element);
        });
    });

    const states = elements.map(element => {
        element.setAttribute('data-neves-scroll', '');

        return {
            element,
            y: 0
        };
    });

    /* ========================================
       CONFIGURAÇÃO DA INTENSIDADE
    ======================================== */

    const config = {
        // Área usada para aparecer pela parte inferior.
        entrada: 0.30,

        // Área usada para desaparecer pela parte superior.
        saida: 0.38,

        // Deslocamento máximo em pixels.
        movimento: 65
    };

    function limitar(value, min = 0, max = 1) {
        return Math.min(Math.max(value, min), max);
    }

    /* ========================================
       ANIMAÇÃO PROGRESSIVA
    ======================================== */

    function atualizarAnimacoes() {
        if (reducedMotion.matches) {
            states.forEach(state => {
                state.element.style.setProperty('--neves-opacity', '1');
                state.element.style.setProperty('--neves-y', '0px');
                state.y = 0;
            });

            return;
        }

        const height = window.innerHeight;

        const headerHeight = Math.min(
            header?.offsetHeight || 0,
            height * 0.25
        );

        const availableHeight = Math.max(1, height - headerHeight);

        const entryDistance = availableHeight * config.entrada;
        const exitDistance = availableHeight * config.saida;

        const scrollY = Math.max(0, window.scrollY);

        const maxScroll = Math.max(
            0,
            document.documentElement.scrollHeight - height
        );

        /*
         * Leituras agrupadas antes das alterações de estilo.
         * Desconta o movimento anterior para a animação não
         * interferir na medição da própria posição.
         */
        const measurements = states.map(state => {
            const rect = state.element.getBoundingClientRect();

            return {
                state,
                top: rect.top - state.y,
                bottom: rect.bottom - state.y,
                height: rect.height
            };
        });

        measurements.forEach(measurement => {
            const { state, top, bottom } = measurement;
            const element = state.element;

            /*
             * Usa um ponto dentro do elemento em vez de
             * esperar que seu último pixel saia da tela.
             *
             * Em cartões muito altos, limita a referência
             * para o tamanho do cartão não anular o efeito.
             */
            const referenceOffset = Math.min(
                measurement.height * 0.5,
                availableHeight * 0.28
            );

            const reference = top + referenceOffset;

            let entryOpacity = limitar(
                (height - reference) / entryDistance
            );

            let exitOpacity = limitar(
                (reference - headerHeight) / exitDistance
            );

            /*
             * Ajusta os limites para conteúdos que já estão
             * visíveis no começo ou no final da página.
             * Não cria uma troca brusca ao atingir o limite.
             */
            const initialReference = reference + scrollY;

            if (
                initialReference < height &&
                initialReference > 0
            ) {
                entryOpacity = 1;

                const initialDistance = Math.max(
                    1,
                    initialReference - headerHeight
                );

                if (initialDistance < exitDistance) {
                    exitOpacity = limitar(
                        (reference - headerHeight) / initialDistance
                    );
                }
            }

            const finalReference =
                reference - (maxScroll - scrollY);

            if (
                finalReference > headerHeight &&
                finalReference < height
            ) {
                exitOpacity = 1;

                const finalDistance = Math.max(
                    1,
                    height - finalReference
                );

                if (finalDistance < entryDistance) {
                    entryOpacity = limitar(
                        (height - reference) / finalDistance
                    );
                }
            }

            let opacity = Math.min(entryOpacity, exitOpacity);

            let y =
                (1 - entryOpacity) * config.movimento -
                (1 - exitOpacity) * config.movimento;

            if (bottom <= 0 || top >= height) {
                opacity = 0;
            }

            if (element.dataset.direcao === 'sobe') {
                y = -Math.abs(y);
            } else if (element.dataset.direcao === 'desce') {
                y = Math.abs(y);
            }

            /*
             * Mantém visível o bloco que contém o foco
             * de navegação por teclado.
             */
            if (element.contains(document.activeElement)) {
                opacity = 1;
                y = 0;
            }

            const roundedY = Number(y.toFixed(2));

            element.style.setProperty(
                '--neves-opacity',
                opacity.toFixed(4)
            );

            element.style.setProperty(
                '--neves-y',
                `${roundedY}px`
            );

            state.y = roundedY;
        });
    }

    /* ========================================
       MENU ATIVO
    ======================================== */

    function atualizarNavegacao() {
        const limit = (header?.offsetHeight || 0) + 100;

        let activeId = sections[0]?.id;

        sections.forEach(section => {
            if (section.getBoundingClientRect().top <= limit) {
                activeId = section.id;
            }
        });

        const atBottom =
            window.scrollY + window.innerHeight >=
            document.documentElement.scrollHeight - 8;

        if (atBottom && sections.length) {
            activeId = sections[sections.length - 1].id;
        }

        navLinks.forEach(link => {
            const active =
                link.getAttribute('href') === `#${activeId}`;

            link.classList.toggle('active', active);

            if (active) {
                link.setAttribute('aria-current', 'location');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        header?.classList.toggle('scrolled', window.scrollY > 20);
    }

    /* ========================================
       ATUALIZAÇÃO COM REQUESTANIMATIONFRAME
    ======================================== */

    function agendarAtualizacao() {
        if (frameScheduled) return;

        frameScheduled = true;

        window.requestAnimationFrame(() => {
            frameScheduled = false;

            atualizarNavegacao();
            atualizarAnimacoes();
        });
    }

    window.addEventListener('scroll', agendarAtualizacao, {
        passive: true
    });

    window.addEventListener('resize', () => {
        faqUpdates.forEach(update => update());
        agendarAtualizacao();
    });

    window.addEventListener('load', agendarAtualizacao);
    window.addEventListener('pageshow', agendarAtualizacao);

    document.addEventListener('focusin', agendarAtualizacao);
    document.addEventListener('focusout', agendarAtualizacao);

    reducedMotion.addEventListener('change', () => {
        states.forEach(state => {
            state.y = 0;
            state.element.style.setProperty('--neves-y', '0px');
        });

        agendarAtualizacao();
    });

    if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(() => {
            agendarAtualizacao();
        });

        resizeObserver.observe(document.body);

        states.forEach(state => {
            resizeObserver.observe(state.element);
        });
    }

    document.fonts?.ready.then(agendarAtualizacao);

    /* ========================================
       CARROSSEL DE PROJETOS
    ======================================== */

    const carousel = document.querySelector('.projetos-carrossel');

    if (carousel) {
        const track = carousel.querySelector('.carrossel-trilha');
        const slides = [...carousel.querySelectorAll('.projeto-slide')];
        const dots = [...carousel.querySelectorAll('.carrossel-ponto')];

        const previousButton = document.getElementById('projeto-anterior');
        const nextButton = document.getElementById('projeto-proximo');
        const pauseButton = document.getElementById('carrossel-pausa');

        if (track && slides.length) {
            let index = 0;
            let timer = null;
            let paused = reducedMotion.matches;
            let hovered = false;
            let visible = false;

            function mostrarSlide(nextIndex) {
                index = (nextIndex + slides.length) % slides.length;

                track.style.transform = `translateX(-${index * 100}%)`;

                slides.forEach((slide, position) => {
                    const active = position === index;

                    slide.setAttribute('aria-hidden', String(!active));
                    slide.toggleAttribute('inert', !active);
                });

                dots.forEach((dot, position) => {
                    const active = position === index;

                    dot.classList.toggle('ativo', active);

                    if (active) {
                        dot.setAttribute('aria-current', 'true');
                    } else {
                        dot.removeAttribute('aria-current');
                    }
                });
            }

            function atualizarRotacao() {
                window.clearInterval(timer);
                timer = null;

                if (pauseButton) {
                    pauseButton.textContent = paused
                        ? 'Reproduzir'
                        : 'Pausar';
                }

                if (
                    paused ||
                    hovered ||
                    !visible ||
                    document.hidden ||
                    carousel.contains(document.activeElement) ||
                    slides.length < 2
                ) {
                    return;
                }

                timer = window.setInterval(() => {
                    mostrarSlide(index + 1);
                }, 5000);
            }

            previousButton?.addEventListener('click', () => {
                mostrarSlide(index - 1);
                atualizarRotacao();
            });

            nextButton?.addEventListener('click', () => {
                mostrarSlide(index + 1);
                atualizarRotacao();
            });

            dots.forEach((dot, position) => {
                dot.addEventListener('click', () => {
                    mostrarSlide(position);
                    atualizarRotacao();
                });
            });

            pauseButton?.addEventListener('click', () => {
                paused = !paused;
                atualizarRotacao();
            });

            carousel.addEventListener('mouseenter', () => {
                hovered = true;
                atualizarRotacao();
            });

            carousel.addEventListener('mouseleave', () => {
                hovered = false;
                atualizarRotacao();
            });

            carousel.addEventListener('focusin', atualizarRotacao);

            carousel.addEventListener('focusout', () => {
                window.setTimeout(atualizarRotacao, 0);
            });

            document.addEventListener(
                'visibilitychange',
                atualizarRotacao
            );

            reducedMotion.addEventListener('change', event => {
                if (event.matches) paused = true;
                atualizarRotacao();
            });

            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver(entries => {
                    visible = entries[0].isIntersecting;
                    atualizarRotacao();
                }, {
                    threshold: 0.1
                });

                observer.observe(carousel);
            } else {
                visible = true;
            }

            mostrarSlide(0);
            atualizarRotacao();
        }
    }

    agendarAtualizacao();
});