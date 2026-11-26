const express = require('express');
const cors = require('cors');
const relatoRoutes = require('./routes/relatos.routes');
const rhRoutes = require('./routes/rh.routes')
const path = require('path')

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public/front')));

// Registro das rotas
app.use('/api/v1', relatoRoutes); //Públicas primeiro
app.use('/api/v1', rhRoutes);     //Administrativas depois

module.exports = app;