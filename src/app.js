const path = require('path');
const express = require('express');
const cors = require('cors');

const libroRoutes = require('./routes/libro.routes');
const usuarioRoutes = require('./routes/usuario.routes');
const prestamoRoutes = require('./routes/prestamo.routes');
const errorHandler = require('./middlewares/error.handler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/v1/libros', libroRoutes);
app.use('/api/v1/usuarios', usuarioRoutes);
app.use('/api/v1/prestamos', prestamoRoutes);

app.use(errorHandler);

module.exports = app;
