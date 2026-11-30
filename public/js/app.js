// AURA - JavaScript principal (Laboratorios 3 al 8)

document.addEventListener('DOMContentLoaded', () => {
    // Variables y arreglo de productos utilizados en los primeros laboratorios.
    const nombreNegocio = 'AURA';
    let negocioAbierto = true;
    const precioRoseElegance = 45.00;
    let cantidadDisponible = 3;
    const menu = [
        { nombre: 'Rose Élégance', precio: 45.00, categoria: 'Floral' },
        { nombre: 'Amour Vanilla', precio: 50.00, categoria: 'Gourmand' },
        { nombre: 'Lavande Lumière', precio: 40.00, categoria: 'Floral' }
    ];
    function calcularTotal(precio, cantidad) { return precio * cantidad; }
    console.log(nombreNegocio, negocioAbierto, precioRoseElegance, cantidadDisponible);
    console.log('Menú inicial:', menu);
    console.log('Total de ejemplo:', calcularTotal(precioRoseElegance, cantidadDisponible));

    // Menú hamburguesa (funciona en las cuatro páginas).
    const botonMenu = document.querySelector('.menu-toggle');
    const navegacion = document.querySelector('#navegacion');
    if (botonMenu && navegacion) {
        botonMenu.addEventListener('click', () => {
            const abierto = botonMenu.getAttribute('aria-expanded') === 'true';
            botonMenu.setAttribute('aria-expanded', String(!abierto));
            navegacion.classList.toggle('activo');
        });
    }

    // Música de fondo en la página de inicio.
    const musica = document.querySelector('#musica-aura');
    const botonMusica = document.querySelector('#boton-musica');
    if (musica && botonMusica) {
        botonMusica.addEventListener('click', async () => {
            try {
                if (musica.paused) {
                    await musica.play();
                    botonMusica.textContent = 'Pausar música';
                } else {
                    musica.pause();
                    botonMusica.textContent = 'Reproducir música';
                }
            } catch (error) {
                console.error('No se pudo reproducir la música:', error);
            }
        });
    }

    // Dibujo decorativo en Canvas (página de inicio).
    const canvas = document.querySelector('#canvas-aura');
    if (canvas) {
        const contexto = canvas.getContext('2d');
        contexto.clearRect(0, 0, canvas.width, canvas.height);
        contexto.fillStyle = '#f4dce8';
        contexto.beginPath();
        contexto.arc(130, 85, 65, 0, Math.PI * 2);
        contexto.fill();
        contexto.strokeStyle = '#702344';
        contexto.lineWidth = 3;
        contexto.stroke();
        contexto.fillStyle = '#702344';
        contexto.font = 'bold 28px Georgia';
        contexto.textAlign = 'center';
        contexto.fillText('AURA', 130, 95);
        contexto.font = '12px Arial';
        contexto.fillText('TU ESENCIA', 130, 116);
    }

    // Control del video (página Nosotros).
    const video = document.querySelector('#video-aura');
    const botonVideo = document.querySelector('#boton-video');
    if (video && botonVideo) {
        botonVideo.addEventListener('click', async () => {
            try {
                if (video.paused) {
                    await video.play();
                    botonVideo.textContent = 'Pausar video';
                } else {
                    video.pause();
                    botonVideo.textContent = 'Reproducir video';
                }
            } catch (error) {
                console.error('No se pudo reproducir el video:', error);
            }
        });
        video.addEventListener('ended', () => { botonVideo.textContent = 'Reproducir video'; });
    }

    // Mostrar u ocultar el campo adicional del formulario.
    const motivo = document.querySelector('#motivo');
    const campoOtro = document.querySelector('#campo-otro');
    const inputOtro = document.querySelector('#otro-motivo');
    if (motivo && campoOtro && inputOtro) {
        motivo.addEventListener('change', () => {
            const mostrarOtro = motivo.value === 'otro';
            campoOtro.hidden = !mostrarOtro;
            inputOtro.required = mostrarOtro;
            if (!mostrarOtro) {
                inputOtro.value = '';
                inputOtro.classList.remove('is-valid', 'is-invalid');
            }
        });
    }

    // Envío del formulario al servidor Express (Laboratorios 7 y 8).
    const formulario = document.querySelector('#form-contacto');
    if (formulario) {
        const campoNombre = document.querySelector('#nombre');
        const campoCorreo = document.querySelector('#correo');
        const campoMensaje = document.querySelector('#mensaje');
        const mensajeEstado = document.querySelector('#form-mensaje');
        const botonEnviar = document.querySelector('#boton-enviar');
        const sonido = document.querySelector('#sonido-confirmacion');

        const marcarCampo = (campo, valido) => {
            if (!campo) return;
            campo.classList.toggle('is-valid', valido);
            campo.classList.toggle('is-invalid', !valido);
        };

        formulario.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            mensajeEstado.textContent = '';
            mensajeEstado.classList.remove('error', 'exito', 'mensaje-exito');

            const nombreOk = campoNombre.value.trim() !== '';
            const correoOk = campoCorreo.checkValidity() && campoCorreo.value.trim().includes('@');
            const mensajeOk = campoMensaje.value.trim() !== '';
            const motivoOk = !motivo || motivo.value !== '';
            const otroOk = !inputOtro || !inputOtro.required || inputOtro.value.trim() !== '';
            const preferenciaOk = Boolean(formulario.querySelector('input[name="preferencia"]:checked'));

            marcarCampo(campoNombre, nombreOk);
            marcarCampo(campoCorreo, correoOk);
            marcarCampo(campoMensaje, mensajeOk);
            if (motivo) marcarCampo(motivo, motivoOk);
            if (inputOtro && inputOtro.required) marcarCampo(inputOtro, otroOk);

            const preferenciaError = document.querySelector('#preferencia-error');
            if (preferenciaError) preferenciaError.style.display = preferenciaOk ? 'none' : 'block';

            if (!nombreOk || !correoOk || !mensajeOk || !motivoOk || !otroOk || !preferenciaOk) {
                mensajeEstado.textContent = 'Revisa los campos marcados en rojo antes de enviar.';
                mensajeEstado.classList.add('error');
                return;
            }

            const textoOriginal = botonEnviar.innerHTML;
            botonEnviar.disabled = true;
            botonEnviar.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Enviando...';

            try {
                const respuesta = await fetch('/api/contacto', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        nombre: campoNombre.value.trim(),
                        correo: campoCorreo.value.trim(),
                        mensaje: campoMensaje.value.trim()
                    })
                });
                const resultado = await respuesta.json();
                if (!respuesta.ok) {
                    throw new Error(resultado.error || 'No se pudo enviar el mensaje.');
                }

                mensajeEstado.textContent = resultado.texto || 'Tu mensaje fue enviado correctamente.';
                mensajeEstado.classList.add('exito');
                if (sonido) {
                    sonido.currentTime = 0;
                    sonido.play().catch(error => console.warn('No se pudo reproducir el sonido:', error));
                }
                formulario.reset();
                formulario.querySelectorAll('.is-valid, .is-invalid').forEach(campo => campo.classList.remove('is-valid', 'is-invalid'));
                if (campoOtro) campoOtro.hidden = true;
                if (inputOtro) inputOtro.required = false;
                if (preferenciaError) preferenciaError.style.display = 'none';
            } catch (error) {
                mensajeEstado.textContent = error.message;
                mensajeEstado.classList.add('error');
                console.error('Error al enviar el formulario:', error);
            } finally {
                botonEnviar.disabled = false;
                botonEnviar.innerHTML = textoOriginal;
            }
        });
    }

    // Cargar productos desde GET /api/menu y construir tarjetas Bootstrap.
    const contenedorProductos = document.querySelector('#contenedor-productos');
    if (contenedorProductos) {
        const cargarProductos = async () => {
            try {
                const respuesta = await fetch('/api/menu');
                if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
                const datos = await respuesta.json();
                const productos = Array.isArray(datos) ? datos : datos.productos;
                if (!Array.isArray(productos)) throw new Error('La API no devolvió una lista de productos.');

                contenedorProductos.innerHTML = '';
                if (productos.length === 0) {
                    contenedorProductos.innerHTML = '<p class="mensaje col-12">No hay perfumes disponibles.</p>';
                    return;
                }

                productos.forEach((producto) => {
                    const columna = document.createElement('div');
                    columna.className = 'col-12 col-md-6 col-lg-4';

                    const tarjeta = document.createElement('article');
                    tarjeta.className = 'card producto h-100';

                    const imagen = document.createElement('img');
                    imagen.className = 'card-img-top imagen-producto-menu';
                    imagen.src = producto.imagen || 'img/perfume1.jpg';
                    imagen.alt = producto.nombre ? `Perfume ${producto.nombre}` : 'Perfume AURA';
                    imagen.onerror = () => { imagen.src = 'img/perfume1.jpg'; };

                    const cuerpo = document.createElement('div');
                    cuerpo.className = 'card-body d-flex flex-column';

                    const categoria = document.createElement('p');
                    categoria.className = 'categoria';
                    categoria.textContent = producto.categoria || 'Fragancia';

                    const titulo = document.createElement('h2');
                    titulo.className = 'card-title h4';
                    titulo.textContent = producto.nombre || 'Perfume AURA';

                    const descripcion = document.createElement('p');
                    descripcion.className = 'card-text flex-grow-1';
                    descripcion.textContent = producto.descripcion || '';

                    const precio = document.createElement('p');
                    precio.className = 'precio';
                    precio.textContent = `$${Number(producto.precio).toFixed(2)}`;

                    const boton = document.createElement('button');
                    boton.type = 'button';
                    boton.className = 'btn btn-outline-primary btn-sm boton-detalle align-self-start';
                    boton.setAttribute('data-bs-toggle', 'modal');
                    boton.setAttribute('data-bs-target', '#modalProducto');
                    boton.dataset.nombre = producto.nombre || 'Perfume AURA';
                    boton.dataset.descripcion = `${producto.descripcion || ''} Categoría: ${producto.categoria || 'Fragancia'}. Precio: $${Number(producto.precio).toFixed(2)}.`;
                    boton.innerHTML = '<i class="bi bi-eye me-2"></i>Ver detalle';

                    cuerpo.append(categoria, titulo, descripcion, precio, boton);
                    tarjeta.append(imagen, cuerpo);
                    columna.appendChild(tarjeta);
                    contenedorProductos.appendChild(columna);
                });
            } catch (error) {
                contenedorProductos.innerHTML = '<p class="mensaje col-12">No se pudo cargar la colección. Comprueba que el servidor esté funcionando.</p>';
                console.error('Error al cargar los perfumes:', error);
            }
        };
        cargarProductos();
    }

    // Ventana modal: mostrar el producto del botón seleccionado.
    const modalProducto = document.querySelector('#modalProducto');
    if (modalProducto) {
        modalProducto.addEventListener('show.bs.modal', (evento) => {
            const boton = evento.relatedTarget;
            if (!boton) return;
            document.querySelector('#modal-titulo').textContent = boton.dataset.nombre || 'Detalle del perfume';
            document.querySelector('#modal-texto').textContent = boton.dataset.descripcion || '';
        });
    }

    // Gráfico Chart.js construido con los datos reales que devuelve /api/menu.
    const lienzoPrecios = document.querySelector('#grafico-precios');
    if (lienzoPrecios) {
        const dibujarGrafico = async () => {
            try {
                const respuesta = await fetch('/api/menu');
                if (!respuesta.ok) throw new Error(`Respuesta ${respuesta.status}`);
                const datos = await respuesta.json();
                const productos = Array.isArray(datos) ? datos : datos.productos;
                if (!Array.isArray(productos)) throw new Error('Formato de menú incorrecto.');
                new Chart(lienzoPrecios, {
                    type: 'bar',
                    data: {
                        labels: productos.map(producto => producto.nombre),
                        datasets: [{
                            label: 'Precio ($)',
                            data: productos.map(producto => Number(producto.precio)),
                            backgroundColor: '#d77da4',
                            borderColor: '#702344',
                            borderWidth: 1
                        }]
                    },
                    options: {
                        responsive: true,
                        plugins: { legend: { display: true } },
                        scales: { y: { beginAtZero: true } }
                    }
                });
            } catch (error) {
                console.error('No se pudo cargar el gráfico:', error);
            }
        };
        dibujarGrafico();
    }
});
