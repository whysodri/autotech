
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Configurações
app.use(cors());
app.use(express.json());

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
