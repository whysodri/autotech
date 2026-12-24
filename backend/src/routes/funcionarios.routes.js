const express = require('express');
const router = express.Router();

// Conexão com o banco de dados
const db = require('../config/database');

// GET - Listar todos os funcionários
router.get('/', async (req, res) => {
    try {
        const [funcionarios] = await db.query(`
            SELECT *
            FROM funcionarios
            ORDER BY id DESC
        `);

        res.json(funcionarios);

    } catch (erro) {
        console.error('Erro ao buscar funcionários:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar funcionários.'
        });
    }
});

// POST - Cadastrar funcionário
router.post('/', async (req, res) => {
    try {
        const {
            nome,
            cpf,
            telefone,
            email,
            cargo,
            salario
        } = req.body;

        // Validar campos obrigatórios
        if (!nome || !cpf || !cargo) {
            return res.status(400).json({
                mensagem: 'Nome, CPF e cargo são obrigatórios.'
            });
        }

        // Verificar se CPF já está cadastrado
        const [existente] = await db.query(
            'SELECT id FROM funcionarios WHERE cpf = ?',
            [cpf]
        );

        if (existente.length > 0) {
            return res.status(409).json({
                mensagem: 'Já existe um funcionário com este CPF.'
            });
        }

        // Cadastrar funcionário
        const [resultado] = await db.query(`
            INSERT INTO funcionarios
            (nome, cpf, telefone, email, cargo, salario)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            nome,
            cpf,
            telefone || null,
            email || null,
            cargo,
            salario || 0
        ]);

        res.status(201).json({
            mensagem: 'Funcionário cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar funcionário:', erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar funcionário.'
        });
    }
});

// GET - Buscar funcionário pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [funcionarios] = await db.query(
            'SELECT * FROM funcionarios WHERE id = ?',
            [id]
        );

        if (funcionarios.length === 0) {
            return res.status(404).json({
                mensagem: 'Funcionário não encontrado.'
            });
        }

        res.json(funcionarios[0]);

    } catch (erro) {
        console.error('Erro ao buscar funcionário:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar funcionário.'
        });
    }
});

// PUT - Atualizar funcionário
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            nome,
            cpf,
            telefone,
            email,
            cargo,
            salario,
            ativo
        } = req.body;

        // Verificar se o funcionário existe
        const [funcionarios] = await db.query(
            'SELECT id FROM funcionarios WHERE id = ?',
            [id]
        );

        if (funcionarios.length === 0) {
            return res.status(404).json({
                mensagem: 'Funcionário não encontrado.'
            });
        }

        // Validar campos obrigatórios
        if (!nome || !cpf || !cargo) {
            return res.status(400).json({
                mensagem: 'Nome, CPF e cargo são obrigatórios.'
            });
        }

        // Verificar se o CPF já pertence a outro funcionário
        const [cpfExistente] = await db.query(
            'SELECT id FROM funcionarios WHERE cpf = ? AND id != ?',
            [cpf, id]
        );

        if (cpfExistente.length > 0) {
            return res.status(409).json({
                mensagem: 'Este CPF já está cadastrado para outro funcionário.'
            });
        }

        // Atualizar funcionário
        await db.query(`
            UPDATE funcionarios
            SET
                nome = ?,
                cpf = ?,
                telefone = ?,
                email = ?,
                cargo = ?,
                salario = ?,
                ativo = ?
            WHERE id = ?
        `, [
            nome,
            cpf,
            telefone || null,
            email || null,
            cargo,
            salario || 0,
            ativo === undefined ? 1 : ativo,
            id
        ]);

        res.json({
            mensagem: 'Funcionário atualizado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar funcionário:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar funcionário.'
        });
    }
});

// DELETE - Excluir funcionário
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // Verificar se o funcionário existe
        const [funcionarios] = await db.query(
            'SELECT id FROM funcionarios WHERE id = ?',
            [id]
        );

        if (funcionarios.length === 0) {
            return res.status(404).json({
                mensagem: 'Funcionário não encontrado.'
            });
        }

        // Verificar se existem ordens vinculadas
        const [ordens] = await db.query(
            'SELECT id FROM ordens_servico WHERE funcionario_id = ? LIMIT 1',
            [id]
        );

        if (ordens.length > 0) {
            return res.status(409).json({
                mensagem: 'Não é possível excluir este funcionário, pois existem ordens de serviço vinculadas. Desative o funcionário em vez de excluí-lo.'
            });
        }

        // Excluir funcionário
        await db.query(
            'DELETE FROM funcionarios WHERE id = ?',
            [id]
        );

        res.json({
            mensagem: 'Funcionário excluído com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao excluir funcionário:', erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir funcionário.'
        });
    }
});

module.exports = router;