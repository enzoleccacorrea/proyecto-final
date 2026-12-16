const FACTOR_NINO = 0.70; // Niños de 5 a 11 años pagan el 70%

/**
 * Función pura comprobable para el cotizador (R17)
 */
function calcularCotizacionTour(precioAdulto, adultos, ninos) {
  const numAdultos = Math.max(1, Math.min(20, Number.parseInt(adultos, 10) || 1));
  const numNinos = Math.max(0, Math.min(20, Number.parseInt(ninos, 10) || 0));
  const totalAdultos = precioAdulto * numAdultos;
  const totalNinos = precioAdulto * FACTOR_NINO * numNinos;
  return Number((totalAdultos + totalNinos).toFixed(2));
}

document.addEventListener('DOMContentLoaded', () => {
  const contenedor = document.getElementById('contenedor-tours');
  const contador = document.getElementById('contador-resultados');
  const selCategoria = document.getElementById('filtro-categoria');
  const selDuracion = document.getElementById('filtro-duracion');
  const selDificultad = document.getElementById('filtro-dificultad');
  const inputAdultos = document.getElementById('cotizador-adultos');
  const inputNinos = document.getElementById('cotizador-ninos');
  const btnLimpiar = document.getElementById('btn-limpiar-filtros');

  let toursData = [];

  function renderizarTours(lista) {
    contenedor.textContent = '';
    const adultos = inputAdultos.value;
    const ninos = inputNinos.value;

    contador.textContent = `Mostrando ${lista.length} de ${toursData.length} tours disponibles`;

    if (lista.length === 0) {
      const aviso = document.createElement('p');
      aviso.className = 'col-span-full bg-white p-6 rounded-xl border text-center font-semibold';
      aviso.textContent = 'No se encontraron tours con esa combinación de filtros.';
      contenedor.appendChild(aviso);
      return;
    }

    lista.forEach((tour) => {
      const totalEstimado = calcularCotizacionTour(tour.precio, adultos, ninos);

      const card = document.createElement('article');
      card.className = 'card-flex shadow-sm';

      const img = document.createElement('img');
      img.src = tour.imagen;
      img.alt = tour.alt;
      img.loading = 'lazy';
      img.className = 'img-responsiva';

      const cuerpo = document.createElement('div');
      cuerpo.className = 'p-5 flex-1 flex flex-col justify-between';

      const meta = document.createElement('p');
      meta.className = 'text-xs font-bold uppercase text-terracota mb-1';
      meta.textContent = `${tour.categoria} · ${tour.duracion} · Dificultad ${tour.dificultad}`;

      const titulo = document.createElement('h2');
      titulo.className = 'text-lg font-bold mb-2';
      titulo.textContent = tour.nombre;

      const desc = document.createElement('p');
      desc.className = 'text-sm text-stone-700 mb-4';
      desc.textContent = tour.descripcion;

      const cajaPrecio = document.createElement('div');
      cajaPrecio.className = 'bg-stone-50 p-3 rounded-lg border border-stone-200 mb-4 text-sm';

      const pUnitario = document.createElement('p');
      pUnitario.textContent = `Precio por adulto: S/ ${tour.precio.toFixed(2)}`;

      const pTotal = document.createElement('p');
      pTotal.className = 'font-extrabold text-andino text-base mt-1';
      pTotal.textContent = `Total estimado (${adultos} ad., ${ninos} niños): S/ ${totalEstimado.toFixed(2)}`;

      cajaPrecio.append(pUnitario, pTotal);

      const enlace = document.createElement('a');
      enlace.href = `contacto.html?tour=${encodeURIComponent(tour.nombre)}`;
      enlace.className = 'btn-reserva text-center text-sm';
      enlace.textContent = 'Reservar este tour';

      cuerpo.append(meta, titulo, desc, cajaPrecio, enlace);
      card.append(img, cuerpo);
      contenedor.appendChild(card);
    });
  }

  function aplicarFiltros() {
    const cat = selCategoria.value;
    const dur = selDuracion.value;
    const dif = selDificultad.value;

    const filtrados = toursData.filter((tour) => {
      const okCat = cat === 'Todas' || tour.categoria === cat;
      const okDur = dur === 'Todas' || tour.duracion === dur;
      const okDif = dif === 'Todas' || tour.dificultad === dif;
      return okCat && okDur && okDif;
    });

    renderizarTours(filtrados);
  }

  // Carga dinámica con fetch y manejo de errores (R11)
  fetch('data/productos.json')
    .then((res) => {
      if (!res.ok) throw new Error('No se pudo cargar productos.json');
      return res.json();
    })
    .then((data) => {
      toursData = data;
      aplicarFiltros();
    })
    .catch((err) => {
      contador.textContent = 'Error al cargar el catálogo. Abre el proyecto con Live Server en VS Code.';
      console.error(err);
    });

  [selCategoria, selDuracion, selDificultad].forEach((el) => el.addEventListener('change', aplicarFiltros));
  [inputAdultos, inputNinos].forEach((el) => el.addEventListener('input', aplicarFiltros));

  btnLimpiar.addEventListener('click', () => {
    selCategoria.value = 'Todas';
    selDuracion.value = 'Todas';
    selDificultad.value = 'Todas';
    inputAdultos.value = 1;
    inputNinos.value = 0;
    aplicarFiltros();
  });
});