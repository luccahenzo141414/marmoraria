const menu = document.querySelector('#menu-toggle');
const nav = document.querySelector('#nav-menu');
const mobile = matchMedia('(max-width: 760px)');
function setMenu(open) {
    menu.hidden = !mobile.matches;
    nav.hidden = mobile.matches && !open;
    menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(nav.hidden));
nav.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && mobile.matches && !nav.hidden) {
        setMenu(false);
        menu.focus();
    }
});
mobile.addEventListener('change', () => setMenu(false));
setMenu(false);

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
