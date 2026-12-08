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

        document.body.classList.toggle('menu-open', aberto);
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
       ANIMAÇÃO DE ENTRADA
       Conteúdo visível por padrão; sem medições a cada scroll.
    ======================================== */

    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        const outside = new WeakSet();
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) {
                    outside.add(entry.target);
                    return;
                }

                if (outside.has(entry.target) && !reducedMotion.matches &&
                    !entry.target.contains(document.activeElement)) {
                    entry.target.classList.add('reveal-enter');
                }

                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0 });

        document.querySelectorAll('.fade-in').forEach(element => {
            revealObserver.observe(element);
        });

        reducedMotion.addEventListener('change', event => {
            if (event.matches) {
                revealObserver.disconnect();
                document.querySelectorAll('.reveal-enter').forEach(element => {
                    element.classList.remove('reveal-enter');
                });
            }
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

    if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(agendarAtualizacao);
        resizeObserver.observe(document.body);
        if (header) resizeObserver.observe(header);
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

                    slide.setAttribute('aria-label', `${position + 1} de ${slides.length}`);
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