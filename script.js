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

    agendarAtualizacao();
});
/* O grid continua funcionando como links diretos sem JavaScript. */
const galeria = document.querySelector('#foto-ampliada');
if (galeria && typeof galeria.showModal === 'function') {
    const fotos = Array.from(document.querySelectorAll('.projeto-link'));
    const ampliada = galeria.querySelector('img');
    const legenda = galeria.querySelector('#foto-legenda');
    let atual = 0;
    let origem;

    function mostrar(indice) {
        atual = (indice + fotos.length) % fotos.length;
        const foto = fotos[atual];
        ampliada.src = foto.href;
        ampliada.alt = foto.querySelector('img').alt;
        legenda.textContent = (atual + 1) + ' de ' + fotos.length + ' · ' +
            foto.querySelector('.projeto-caption span').textContent;
    }

    fotos.forEach((foto, indice) => {
        foto.querySelector('.projeto-view').textContent = 'Ampliar ↗';
        foto.setAttribute('aria-haspopup', 'dialog');
        foto.addEventListener('click', event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            origem = foto;
            mostrar(indice);
            galeria.showModal();
        });
    });
    galeria.querySelectorAll('[data-step]').forEach(botao => {
        botao.addEventListener('click', () => mostrar(atual + Number(botao.dataset.step)));
    });
    galeria.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            mostrar(atual + (event.key === 'ArrowLeft' ? -1 : 1));
        }
    });
    galeria.querySelector('.fechar-foto').addEventListener('click', () => galeria.close());
    galeria.addEventListener('close', () => origem?.focus());
}
