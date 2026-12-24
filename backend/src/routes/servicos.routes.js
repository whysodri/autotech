const express = require('express');
const router = express.Router();

// Conexão com o banco de dados
const db = require('../config/database');

// GET - Listar todos os serviços
router.get('/', async (req, res) => {
    try {
        const [servicos] = await db.query(`
            SELECT *
            FROM servicos
            ORDER BY id DESC
        `);

        res.json(servicos);

    } catch (erro) {
        console.error('Erro ao buscar serviços:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar serviços.'
        });
    }
});

// POST - Cadastrar serviço
router.post('/', async (req, res) => {
    try {
        const {
            nome,
            descricao,
            preco,
            tempo_estimado
        } = req.body;

        // Validar campos obrigatórios
        if (!nome || preco === undefined || preco === null) {
            return res.status(400).json({
                mensagem: 'Nome e preço são obrigatórios.'
            });
        }

        // Verificar se o serviço já existe
        const [existente] = await db.query(
            'SELECT id FROM servicos WHERE nome = ?',
            [nome]
        );

        if (existente.length > 0) {
            return res.status(409).json({
                mensagem: 'Já existe um serviço com este nome.'
            });
        }

        // Cadastrar serviço
        const [resultado] = await db.query(`
            INSERT INTO servicos
            (nome, descricao, preco, tempo_estimado)
            VALUES (?, ?, ?, ?)
        `, [
            nome,
            descricao || null,
            preco,
            tempo_estimado || null
        ]);

        res.status(201).json({
            mensagem: 'Serviço cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar serviço:', erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar serviço.'
        });
    }
});

// GET - Buscar serviço pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [servicos] = await db.query(
            'SELECT * FROM servicos WHERE id = ?',
            [id]
        );

        if (servicos.length === 0) {
            return res.status(404).json({
                mensagem: 'Serviço não encontrado.'
            });
        }

        res.json(servicos[0]);

    } catch (erro) {
        console.error('Erro ao buscar serviço:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar serviço.'
        });
    }
});

// PUT - Atualizar serviço
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, descricao, preco, tempo_estimado, ativo } = req.body;

        if (!nome || preco === undefined || preco < 0) {
            return res.status(400).json({
                mensagem: 'Informe um nome e um preço válido.'
            });
        }

        const [servicos] = await db.query(
            'SELECT id FROM servicos WHERE id = ?',
            [id]
        );

        if (servicos.length === 0) {
            return res.status(404).json({
                mensagem: 'Serviço não encontrado.'
            });
        }

        await db.query(
            `UPDATE servicos
             SET nome = ?, descricao = ?, preco = ?,
                 tempo_estimado = ?, ativo = ?
             WHERE id = ?`,
            [
                nome,
                descricao || null,
                preco,
                tempo_estimado || null,
                ativo === undefined ? 1 : ativo,
                id
            ]
        );

        res.json({
            mensagem: 'Serviço atualizado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar serviço:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar serviço.'
        });
    }
});

// DELETE - Excluir serviço
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [servicos] = await db.query(
            'SELECT id FROM servicos WHERE id = ?',
            [id]
        );

        if (servicos.length === 0) {
            return res.status(404).json({
                mensagem: 'Serviço não encontrado.'
            });
        }

        const [itens] = await db.query(
            'SELECT id FROM ordem_servico_itens WHERE servico_id = ?',
            [id]
        );

        if (itens.length > 0) {
            return res.status(409).json({
                mensagem: 'Este serviço está vinculado a uma ordem de serviço. Desative-o em vez de excluí-lo.'
            });
        }

        await db.query(
            'DELETE FROM servicos WHERE id = ?',
            [id]
        );

        res.json({
            mensagem: 'Serviço excluído com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao excluir serviço:', erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir serviço.'
        });
    }
});

module.exports = router;