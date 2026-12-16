document.addEventListener('DOMContentLoaded', () => {
  // 1. Menú hamburguesa accesible (R09)
  const btnMenu = document.getElementById('btn-menu');
  const menuPrincipal = document.getElementById('menu-principal');

  if (btnMenu && menuPrincipal) {
    btnMenu.addEventListener('click', () => {
      const abierto = btnMenu.getAttribute('aria-expanded') === 'true';
      btnMenu.setAttribute('aria-expanded', String(!abierto));
      menuPrincipal.classList.toggle('hidden');
    });
  }

  // 2. Acordeón de preguntas frecuentes (R10)
  const botonesFaq = document.querySelectorAll('.faq-btn');
  botonesFaq.forEach((boton) => {
    boton.addEventListener('click', () => {
      const panelId = boton.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      const expandido = boton.getAttribute('aria-expanded') === 'true';

      boton.setAttribute('aria-expanded', String(!expandido));
      if (panel) {
        panel.hidden = expandido;
      }
    });
  });

  // 3. Carrusel de testimonios (R10)
  const slides = document.querySelectorAll('.slide-testimonio');
  const btnPrev = document.getElementById('btn-prev-slide');
  const btnNext = document.getElementById('btn-next-slide');
  const indicador = document.getElementById('indicador-slide');
  let indiceActual = 0;

  function mostrarSlide(nuevoIndice) {
    if (!slides.length) return;
    indiceActual = (nuevoIndice + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle('hidden', i !== indiceActual);
    });
    if (indicador) {
      indicador.textContent = `${indiceActual + 1} de ${slides.length}`;
    }
  }

  if (btnPrev && btnNext && slides.length) {
    btnPrev.addEventListener('click', () => mostrarSlide(indiceActual - 1));
    btnNext.addEventListener('click', () => mostrarSlide(indiceActual + 1));
  }

 // 4. Lightbox de galería usable con teclado y botones Anterior/Siguiente (R10)
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitulo = document.getElementById('lightbox-titulo');
  const lightboxContador = document.getElementById('lightbox-contador');
  const btnCerrarLightbox = document.getElementById('lightbox-cerrar');
  const btnPrevLightbox = document.getElementById('lightbox-prev');
  const btnNextLightbox = document.getElementById('lightbox-next');
  const itemsGaleria = Array.from(document.querySelectorAll('.galeria-item'));
  let indiceLightbox = 0;
  let ultimoElementoEnfocado = null;

  function mostrarImagenLightbox(nuevoIndice) {
    if (!itemsGaleria.length) return;
    indiceLightbox = (nuevoIndice + itemsGaleria.length) % itemsGaleria.length;
    const item = itemsGaleria[indiceLightbox];
    lightboxImg.src = item.dataset.src || '';
    lightboxImg.alt = item.dataset.caption || '';
    lightboxTitulo.textContent = item.dataset.caption || '';
    if (lightboxContador) {
      lightboxContador.textContent = `${indiceLightbox + 1} de ${itemsGaleria.length}`;
    }
  }

  function cerrarLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('activo');
    if (ultimoElementoEnfocado) ultimoElementoEnfocado.focus();
  }

  if (lightbox && itemsGaleria.length) {
    itemsGaleria.forEach((item, index) => {
      item.addEventListener('click', () => {
        ultimoElementoEnfocado = item;
        mostrarImagenLightbox(index);
        lightbox.classList.add('activo');
        btnCerrarLightbox.focus();
      });
    });

    if (btnPrevLightbox) {
      btnPrevLightbox.addEventListener('click', () => mostrarImagenLightbox(indiceLightbox - 1));
    }
    if (btnNextLightbox) {
      btnNextLightbox.addEventListener('click', () => mostrarImagenLightbox(indiceLightbox + 1));
    }

    btnCerrarLightbox.addEventListener('click', cerrarLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) cerrarLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('activo')) return;
      if (e.key === 'Escape') cerrarLightbox();
      if (e.key === 'ArrowLeft') mostrarImagenLightbox(indiceLightbox - 1);
      if (e.key === 'ArrowRight') mostrarImagenLightbox(indiceLightbox + 1);
    });
  }
});