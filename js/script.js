const navToggle = document.getElementById('nav-toggle');
const navMenuList = document.getElementById('nav-menu').querySelector('ul');
const overlay = document.getElementById('nav-overlay');

// abre el menú: añade clases, actualiza aria, muestra overlay y bloquea scroll
function openMenu(){
  navMenuList.classList.add('open');
  navToggle.classList.add('open');
  navToggle.setAttribute('aria-expanded', 'true');
  overlay.classList.add('active');
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  // llevar foco al primer link dentro del menú (mejora accesibilidad)
  const firstLink = navMenuList.querySelector('a');
  if(firstLink) firstLink.focus();
}

// cierra el menú
function closeMenu(){
  navMenuList.classList.remove('open');
  navToggle.classList.remove('open');
  navToggle.setAttribute('aria-expanded', 'false');
  overlay.classList.remove('active');
  overlay.hidden = true;
  document.body.style.overflow = '';
  navToggle.focus();
}

// togglear con el botón
navToggle.addEventListener('click', () => {
  const opened = navMenuList.classList.contains('open');
  if(opened) closeMenu(); else openMenu();
});

// cerrar al pulsar fuera (overlay)
overlay.addEventListener('click', closeMenu);

// cerrar si presionan ESC
document.addEventListener('keydown', (e) => {
  if(e.key === 'Escape') closeMenu();

  // accesibilidad: si el botón tiene el foco y presionan Enter o Space, abrir/cerrar
  if((e.key === 'Enter' || e.key === ' ') && document.activeElement === navToggle){
    e.preventDefault();
    navToggle.click();
  }
});

// cerrar cuando se pulsa un link del menú (útil en móvil)
navMenuList.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    // si el enlace es interno, dejamos que haga scroll y cerramos el menú
    closeMenu();
  });
});
