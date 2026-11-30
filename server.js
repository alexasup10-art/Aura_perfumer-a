const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const publicPath = path.join(__dirname, 'public');

app.use(express.json());
app.use(express.static(publicPath));

// Productos que muestra la colección AURA.
// Los precios son los que estaban configurados en el proyecto entregado.
const productos = [
    {
        id: 1,
        nombre: 'Aura Bloom',
        descripcion: 'Fragancia floral y delicada.',
        categoria: 'Floral',
        precio: 45.00,
        imagen: 'img/perfume1.jpg'
    },
    {
        id: 2,
        nombre: 'Velvet Rose',
        descripcion: 'Aroma elegante con notas de rosas.',
        categoria: 'Floral',
        precio: 52.50,
        imagen: 'img/perfume2.jpg'
    },
    {
        id: 3,
        nombre: 'Lilac Dream',
        descripcion: 'Fragancia suave y fresca.',
        categoria: 'Fresco',
        precio: 38.00,
        imagen: 'img/perfume3.jpg'
    },
    {
        id: 4,
        nombre: 'Midnight Rouge',
        descripcion: 'Aroma intenso y sofisticado.',
        categoria: 'Oriental',
        precio: 60.00,
        imagen: 'img/perfume4.jpg'
    },
    {
        id: 5,
        nombre: 'Golden Muse',
        descripcion: 'Fragancia cálida y envolvente.',
        categoria: 'Amaderado',
        precio: 55.00,
        imagen: 'img/perfume5.jpg'
    }
];

// Almacenamiento temporal de mensajes mientras el servidor está encendido.
const mensajes = [];

app.get('/api/menu', (req, res) => {
    res.json({
        mensaje: 'Menú de AURA',
        total: productos.length,
        productos: productos
    });
});

app.post('/api/contacto', (req, res) => {
    const { nombre, correo, mensaje } = req.body || {};

    if (!nombre || !correo || !correo.includes('@') || !mensaje ||
        !nombre.trim() || !correo.trim() || !mensaje.trim()) {
        return res.status(400).json({
            error: 'Completa tu nombre, un correo válido y tu mensaje.'
        });
    }

    const nuevoMensaje = {
        id: mensajes.length + 1,
        nombre: nombre.trim(),
        correo: correo.trim(),
        mensaje: mensaje.trim(),
        fecha: new Date().toISOString()
    };

    mensajes.push(nuevoMensaje);
    console.log('Nuevo mensaje de contacto:', nuevoMensaje);

    return res.status(201).json({
        texto: `¡Gracias, ${nuevoMensaje.nombre}! Tu mensaje fue enviado correctamente.`
    });
});

app.get('/api/mensajes', (req, res) => {
    res.json(mensajes);
});

app.listen(PORT, () => {
    console.log(`Servidor listo en http://localhost:${PORT}`);
});
