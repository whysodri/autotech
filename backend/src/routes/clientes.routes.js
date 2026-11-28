
const express = require('express');
const router = express.Router();

// Conexão com o banco de dados
const db = require('../config/database');

// GET - Listar todos os clientes
router.get('/', async (req, res) => {
    try {
        const [clientes] = await db.query(
            'SELECT * FROM clientes ORDER BY id DESC'
        );

        res.json(clientes);

    } catch (erro) {
        console.error('Erro ao buscar clientes:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar clientes.'
        });
    }
});

module.exports = router;


// GET - Buscar cliente pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [clientes] = await db.query(
            'SELECT * FROM clientes WHERE id = ?',
            [id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json(clientes[0]);

    } catch (erro) {
        console.error('Erro ao buscar cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar cliente.'
        });
    }
});


// GET - Buscar cliente pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [clientes] = await db.query(
            'SELECT * FROM clientes WHERE id = ?',
            [id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json(clientes[0]);

    } catch (erro) {
        console.error('Erro ao buscar cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar cliente.'
        });
    }
});


// GET - Buscar cliente pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [clientes] = await db.query(
            'SELECT * FROM clientes WHERE id = ?',
            [id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json(clientes[0]);

    } catch (erro) {
        console.error('Erro ao buscar cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar cliente.'
        });
    }
});


// PUT - Atualizar cliente
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, cpf, telefone, email, endereco } = req.body;

        if (!nome || !nome.trim()) {
            return res.status(400).json({
                mensagem: 'O nome do cliente é obrigatório.'
            });
        }

        const [resultado] = await db.query(
            `UPDATE clientes
             SET nome = ?, cpf = ?, telefone = ?, email = ?, endereco = ?
             WHERE id = ?`,
            [
                nome.trim(),
                cpf || null,
                telefone || null,
                email || null,
                endereco || null,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente atualizado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar cliente.'
        });
    }
});


// DELETE - Excluir cliente
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'DELETE FROM clientes WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        res.json({
            mensagem: 'Cliente excluído com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao excluir cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir cliente.'
        });
    }
});


// POST - Cadastrar novo cliente
router.post('/', async (req, res) => {
    try {
        const { nome, cpf, telefone, email, endereco } = req.body;

        // Verificar se o nome foi informado
        if (!nome || !nome.trim()) {
            return res.status(400).json({
                mensagem: 'O nome do cliente é obrigatório.'
            });
        }

        // Inserir cliente no banco
        const [resultado] = await db.query(
            `INSERT INTO clientes
            (nome, cpf, telefone, email, endereco)
            VALUES (?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                cpf || null,
                telefone || null,
                email || null,
                endereco || null
            ]
        );

        res.status(201).json({
            mensagem: 'Cliente cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar cliente.'
        });
    }
});
    