const FACTOR_NINO = 0.70;

function calcularTotalContacto(precioAdulto, adultos, ninos) {
  const numAdultos = Math.max(1, Math.min(20, Number.parseInt(adultos, 10) || 1));
  const numNinos = Math.max(0, Math.min(20, Number.parseInt(ninos, 10) || 0));
  return Number((precioAdulto * numAdultos + precioAdulto * FACTOR_NINO * numNinos).toFixed(2));
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('form-cotizacion');
  if (!form) return;

  const fechaInput = document.getElementById('fecha');
  const tourSelect = document.getElementById('tour');
  const adultosInput = document.getElementById('adultos');
  const ninosInput = document.getElementById('ninos');

  const hoyISO = new Date().toISOString().split('T')[0];
  fechaInput.min = hoyISO;

  let preciosPorTour = {};

  function actualizarVistaPrevia() {
    const elDetalle = document.getElementById('previa-detalle');
    const elTotal = document.getElementById('previa-total');
    const elUnitario = document.getElementById('previa-unitario');
    if (!elDetalle || !elTotal || !elUnitario) return;

    const tourSeleccionado = tourSelect.value;
    const precio = preciosPorTour[tourSeleccionado];

    if (!tourSeleccionado || !precio) {
      elDetalle.textContent = 'Selecciona un tour para calcular (niños de 5 a 11 años pagan el 70%).';
      elTotal.textContent = 'S/ 0.00';
      elUnitario.textContent = 'Tarifa por adulto: —';
      return;
    }

    const adultos = Number.parseInt(adultosInput.value, 10) || 1;
    const ninos = Number.parseInt(ninosInput.value, 10) || 0;
    const total = calcularTotalContacto(precio, adultos, ninos);

    elDetalle.textContent = `${tourSeleccionado} · ${adultos} adulto(s) y ${ninos} niño(s)`;
    elTotal.textContent = `S/ ${total.toFixed(2)}`;
    elUnitario.textContent = `S/ ${precio.toFixed(2)} por adulto · Niños 70%`;
  }

  fetch('data/productos.json')
    .then((res) => res.json())
    .then((tours) => {
      tours.forEach((t) => {
        preciosPorTour[t.nombre] = t.precio;
      });
      const params = new URLSearchParams(window.location.search);
      const tourParam = params.get('tour');
      if (tourParam) tourSelect.value = tourParam;
      actualizarVistaPrevia();
    })
    .catch(() => {});

  [tourSelect, adultosInput, ninosInput].forEach((el) => {
    el.addEventListener('input', actualizarVistaPrevia);
    el.addEventListener('change', actualizarVistaPrevia);
  });

  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const regexTexto = /^[A-Za-zÁÉÍÓÚáéíóúÑñ\s]{3,60}$/;

  function setError(idCampo, mensaje) {
    const elError = document.getElementById(`error-${idCampo}`);
    const elInput = document.getElementById(idCampo);
    if (elError) elError.textContent = mensaje;
    if (elInput) elInput.setAttribute('aria-invalid', mensaje ? 'true' : 'false');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let esValido = true;

    const nombre = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const pais = document.getElementById('pais').value.trim();
    const tour = tourSelect.value;
    const fecha = fechaInput.value;
    const adultos = Number.parseInt(adultosInput.value, 10);
    const ninos = Number.parseInt(ninosInput.value, 10);
    const mensaje = document.getElementById('mensaje').value.trim();

    if (!regexTexto.test(nombre)) {
      setError('nombre', 'Ingresa un nombre válido (solo letras, mínimo 3 caracteres).');
      esValido = false;
    } else setError('nombre', '');

    if (!regexCorreo.test(correo)) {
      setError('correo', 'Ingresa un correo electrónico válido.');
      esValido = false;
    } else setError('correo', '');

    if (!regexTexto.test(pais)) {
      setError('pais', 'Ingresa un país de origen válido.');
      esValido = false;
    } else setError('pais', '');

    if (!tour) {
      setError('tour', 'Selecciona un tour de interés.');
      esValido = false;
    } else setError('tour', '');

    if (!fecha || fecha < hoyISO) {
      setError('fecha', 'La fecha de viaje no puede ser anterior a hoy.');
      esValido = false;
    } else setError('fecha', '');

    if (Number.isNaN(adultos) || adultos < 1 || adultos > 20) {
      setError('adultos', 'Debe haber entre 1 y 20 adultos.');
      esValido = false;
    } else setError('adultos', '');

    if (Number.isNaN(ninos) || ninos < 0 || ninos > 20) {
      setError('ninos', 'La cantidad de niños debe estar entre 0 y 20.');
      esValido = false;
    } else setError('ninos', '');

    if (mensaje.length < 10) {
      setError('mensaje', 'Escribe al menos 10 caracteres en tu mensaje.');
      esValido = false;
    } else setError('mensaje', '');

    if (esValido) {
      const precio = preciosPorTour[tour] || 0;
      const total = calcularTotalContacto(precio, adultos, ninos);
      const cajaExito = document.getElementById('mensaje-exito');
      cajaExito.textContent = `¡Gracias, ${nombre}! Tu solicitud de cotización para "${tour}" (${adultos} adultos, ${ninos} niños) por un total estimado de S/ ${total.toFixed(2)} para el ${fecha} ha sido registrada correctamente.`;
      cajaExito.classList.remove('hidden');
      form.reset();
      fechaInput.min = hoyISO;
      actualizarVistaPrevia();
    }
  });
}); 