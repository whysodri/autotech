const servicosRoutes = require('./routes/servicos.routes');
const funcionariosRoutes = require('./routes/funcionarios.routes');
const ordensRoutes = require('./routes/ordens.routes');
const express = require('express');
const cors = require('cors');
const veiculosRoutes = require('./routes/veiculos.routes');
require('dotenv').config();
const estoqueRoutes = require('./routes/estoque.routes');

// Importar rotas
const clientesRoutes = require('./routes/clientes.routes');

const app = express();

// Configurações
app.use(cors());
app.use(express.json());

// Rotas da API
app.use('/api/clientes', clientesRoutes);
app.use('/api/veiculos', veiculosRoutes);
app.use('/api/ordens', ordensRoutes);
app.use('/api/funcionarios', funcionariosRoutes);
app.use('/api/servicos', servicosRoutes);
app.use('/api/estoque', estoqueRoutes);
// Rota inicial
app.get('/', (req, res) => {
    res.json({
        sistema: 'AutoTech',
        mensagem: 'API da oficina funcionando!',
        status: 'Online'
    });
});

// Porta do servidor
const PORT = process.env.PORT || 3000;

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`AutoTech rodando na porta ${PORT}`);
});
