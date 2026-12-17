const header = document.querySelector('.site-header');
const menuButton = document.getElementById('menu-button');

function setMenu(open) {
    header.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', open);
}

menuButton.addEventListener('click', function () {
    setMenu(!header.classList.contains('open'));
});

document.querySelectorAll('#menu a').forEach(function (link) {
    link.addEventListener('click', function () {
        setMenu(false);
    });
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('open')) {
        setMenu(false);
        menuButton.focus();
    }
});