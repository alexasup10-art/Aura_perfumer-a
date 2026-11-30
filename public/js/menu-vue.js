/*
  menu-vue.js — Colección AURA hecha con Vue 3 (versión global por CDN)
  Qué hace:
    1. Pide los perfumes a /api/menu con fetch.
    2. Permite buscar por nombre y filtrar por categoría.
    3. Tiene un contador de pedido (+ / −) con el total en dinero.
    4. Mantiene el botón "Ver detalle" que abre el modal de Bootstrap.
  Se monta en <div id="app-menu"></div> dentro de menu.html.
*/

// Sacamos de Vue las funciones que necesitamos
const { createApp, ref, computed, onMounted } = Vue;

createApp({
  setup() {
    // --- ESTADO REACTIVO: si cambia, la pantalla se actualiza sola ---
    const productos = ref([]);        // perfumes que llegan de la API
    const busqueda = ref('');         // texto del buscador
    const categoria = ref('Todas');   // categoría elegida en el filtro
    const pedido = ref({});           // { idPerfume: cantidad }
    const cargando = ref(true);       // muestra "Cargando..."
    const error = ref('');            // mensaje si falla la API

    // --- CARGA DE DATOS cuando la página aparece ---
    onMounted(async () => {
      try {
        const respuesta = await fetch('/api/menu');
        if (!respuesta.ok) throw new Error('Error al consultar la API');
        const datos = await respuesta.json();
        // Tu API entrega { productos: [...] }
        productos.value = Array.isArray(datos) ? datos : datos.productos;
      } catch (e) {
        error.value = 'No se pudo cargar la colección. Comprueba que el servidor esté funcionando.';
        console.error('Error al cargar los perfumes:', e);
      } finally {
        cargando.value = false;
      }
    });

    // --- VALORES CALCULADOS: se recalculan solos ---
    // Categorías únicas para el <select>
    const categorias = computed(() => {
      const unicas = new Set(productos.value.map(p => p.categoria));
      return ['Todas', ...unicas];
    });

    // Perfumes que cumplen la búsqueda y la categoría
    const filtrados = computed(() => {
      const texto = busqueda.value.trim().toLowerCase();
      return productos.value.filter(p =>
        p.nombre.toLowerCase().includes(texto) &&
        (categoria.value === 'Todas' || p.categoria === categoria.value)
      );
    });

    // Cantidad total de perfumes en el pedido
    const totalItems = computed(() =>
      Object.values(pedido.value).reduce((suma, n) => suma + n, 0)
    );

    // Total en dinero del pedido
    const totalPrecio = computed(() =>
      productos.value.reduce(
        (suma, p) => suma + (pedido.value[p.id] || 0) * Number(p.precio), 0)
    );

    // --- ACCIONES ---
    const agregar = (p) => { pedido.value[p.id] = (pedido.value[p.id] || 0) + 1; };
    const quitar = (p) => {
      if (!pedido.value[p.id]) return;
      pedido.value[p.id]--;
      if (pedido.value[p.id] === 0) delete pedido.value[p.id];
    };
    const vaciar = () => { pedido.value = {}; };
    const precio = (p) => Number(p.precio).toFixed(2);

    // Lo que devolvemos queda disponible en la plantilla
    return { busqueda, categoria, categorias, filtrados, pedido, cargando, error,
             totalItems, totalPrecio, agregar, quitar, vaciar, precio };
  },

  // --- PLANTILLA: HTML con directivas de Vue + clases de Bootstrap ---
  template: `
    <div>
      <!-- Filtros: v-model enlaza cada campo con su variable -->
      <div class="row g-2 mb-4">
        <div class="col-md-8">
          <input v-model="busqueda" class="form-control" placeholder="Buscar perfume...">
        </div>
        <div class="col-md-4">
          <select v-model="categoria" class="form-select">
            <option v-for="c in categorias" :key="c">{{ c }}</option>
          </select>
        </div>
      </div>

      <!-- Mensajes de estado -->
      <p v-if="cargando" class="mensaje">Cargando nuestra colección...</p>
      <p v-else-if="error" class="mensaje">{{ error }}</p>
      <p v-else-if="!filtrados.length" class="mensaje">No hay perfumes que coincidan.</p>

      <!-- Rejilla: v-for crea una tarjeta por cada perfume filtrado -->
      <div class="row g-4" id="contenedor-productos">
        <article v-for="p in filtrados" :key="p.id" class="col-12 col-md-6 col-lg-4">
          <div class="card producto h-100">
            <img :src="'img/perfume' + p.id + '.jpg'" :alt="p.nombre" class="card-img-top">
            <div class="card-body">
              <p class="categoria">Categoría: {{ p.categoria }}</p>
              <h3 class="card-title h5">{{ p.nombre }}</h3>
              <p class="card-text">{{ p.descripcion }} <strong>Precio:</strong> \${{ precio(p) }}</p>

              <!-- Ver detalle: abre el modal de Bootstrap -->
              <button type="button" class="btn btn-outline-primary btn-sm me-2"
                      data-bs-toggle="modal" data-bs-target="#modalProducto"
                      :data-nombre="p.nombre"
                      :data-descripcion="p.descripcion + ' Precio: $' + precio(p)">
                <i class="bi bi-eye me-1"></i> Ver detalle
              </button>

              <!-- Contador de pedido -->
              <span class="d-inline-flex align-items-center gap-2">
                <button type="button" class="btn btn-outline-secondary btn-sm" @click="quitar(p)">−</button>
                <strong>{{ pedido[p.id] || 0 }}</strong>
                <button type="button" class="btn btn-primary btn-sm" @click="agregar(p)">+</button>
              </span>
            </div>
          </div>
        </article>
      </div>

      <!-- Resumen del pedido: solo aparece si hay perfumes -->
      <div v-if="totalItems" class="alert alert-success mt-4 d-flex justify-content-between align-items-center">
        <span>Pedido: <strong>{{ totalItems }}</strong> perfume(s) — Total: <strong>\${{ totalPrecio.toFixed(2) }}</strong></span>
        <button type="button" class="btn btn-sm btn-outline-dark" @click="vaciar">Vaciar</button>
      </div>
    </div>
  `
}).mount('#app-menu');