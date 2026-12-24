
const express = require('express');
const router = express.Router();

// Conexão com o banco de dados
const db = require('../config/database');

// GET - Listar todas as ordens de serviço
router.get('/', async (req, res) => {
    try {
        const [ordens] = await db.query(`
            SELECT
                os.*,
                clientes.nome AS nome_cliente,
                veiculos.marca,
                veiculos.modelo,
                veiculos.placa,
                funcionarios.nome AS nome_funcionario
            FROM ordens_servico AS os
            INNER JOIN clientes
                ON os.cliente_id = clientes.id
            INNER JOIN veiculos
                ON os.veiculo_id = veiculos.id
            LEFT JOIN funcionarios
                ON os.funcionario_id = funcionarios.id
            ORDER BY os.id DESC
        `);

        res.json(ordens);

    } catch (erro) {
        console.error('Erro ao buscar ordens:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar ordens de serviço.'
        });
    }
});

// GET - Buscar uma ordem de serviço pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [ordens] = await db.query(`
            SELECT
                os.*,
                clientes.nome AS nome_cliente,
                veiculos.marca,
                veiculos.modelo,
                veiculos.placa,
                funcionarios.nome AS nome_funcionario
            FROM ordens_servico AS os
            INNER JOIN clientes
                ON os.cliente_id = clientes.id
            INNER JOIN veiculos
                ON os.veiculo_id = veiculos.id
            LEFT JOIN funcionarios
                ON os.funcionario_id = funcionarios.id
            WHERE os.id = ?
        `, [id]);

        if (ordens.length === 0) {
            return res.status(404).json({
                mensagem: 'Ordem de serviço não encontrada.'
            });
        }

        res.json(ordens[0]);

    } catch (erro) {
        console.error('Erro ao buscar ordem:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar ordem de serviço.'
        });
    }
});

// PUT - Atualizar uma ordem de serviço
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            funcionario_id,
            descricao_problema,
            diagnostico,
            status,
            valor_mao_obra,
            valor_pecas
        } = req.body;

        // Verificar se a ordem existe
        const [ordens] = await db.query(
            'SELECT id FROM ordens_servico WHERE id = ?',
            [id]
        );

        if (ordens.length === 0) {
            return res.status(404).json({
                mensagem: 'Ordem de serviço não encontrada.'
            });
        }

        // Verificar funcionário, caso informado
        if (funcionario_id) {
            const [funcionarios] = await db.query(
                'SELECT id FROM funcionarios WHERE id = ?',
                [funcionario_id]
            );

            if (funcionarios.length === 0) {
                return res.status(404).json({
                    mensagem: 'Funcionário não encontrado.'
                });
            }
        }

        // Atualizar os dados
       // Atualizar os dados
await db.query(`
    UPDATE ordens_servico
    SET
        funcionario_id = ?,
        descricao_problema = ?,
        diagnostico = ?,
        status = ?,
        valor_mao_obra = ?,
        valor_pecas = ?,
        data_finalizacao = CASE
            WHEN ? = 'finalizada' THEN COALESCE(data_finalizacao, NOW())
            ELSE NULL
        END
    WHERE id = ?
`, [
    funcionario_id || null,
    descricao_problema,
    diagnostico || null,
    status,
    valor_mao_obra,
    valor_pecas,
    status,
    id
]);

        res.json({
            mensagem: 'Ordem de serviço atualizada com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar ordem:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar ordem de serviço.'
        });
    }
});

module.exports = router;

// POST - Cadastrar uma nova ordem de serviço
router.post('/', async (req, res) => {
    try {
        const {
            cliente_id,
            veiculo_id,
            funcionario_id,
            descricao_problema,
            diagnostico,
            status,
            valor_mao_obra,
            valor_pecas
        } = req.body;

        // Validar campos obrigatórios
        if (!cliente_id || !veiculo_id || !descricao_problema) {
            return res.status(400).json({
                mensagem: 'Cliente, veículo e descrição do problema são obrigatórios.'
            });
        }

        // Verificar se o cliente existe
        const [clientes] = await db.query(
            'SELECT id FROM clientes WHERE id = ?',
            [cliente_id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        // Verificar se o veículo pertence ao cliente
        const [veiculos] = await db.query(
            'SELECT id FROM veiculos WHERE id = ? AND cliente_id = ?',
            [veiculo_id, cliente_id]
        );

        if (veiculos.length === 0) {
            return res.status(400).json({
                mensagem: 'Veículo não encontrado ou não pertence a este cliente.'
            });
        }

        // Verificar funcionário, caso informado
        if (funcionario_id) {
            const [funcionarios] = await db.query(
                'SELECT id FROM funcionarios WHERE id = ?',
                [funcionario_id]
            );

            if (funcionarios.length === 0) {
                return res.status(404).json({
                    mensagem: 'Funcionário não encontrado.'
                });
            }
        }

        // Cadastrar ordem de serviço
        const [resultado] = await db.query(
            `INSERT INTO ordens_servico
            (
                cliente_id,
                veiculo_id,
                funcionario_id,
                descricao_problema,
                diagnostico,
                status,
                valor_mao_obra,
                valor_pecas
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                cliente_id,
                veiculo_id,
                funcionario_id || null,
                descricao_problema,
                diagnostico || null,
                status || 'aberta',
                valor_mao_obra || 0,
                valor_pecas || 0
            ]
        );

        return res.status(201).json({
            mensagem: 'Ordem de serviço cadastrada com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar ordem:', erro);

        return res.status(500).json({
            mensagem: 'Erro ao cadastrar ordem de serviço.'
        });
    }
});