
const express = require('express');
const router = express.Router();

// Conexão com o banco de dados
const db = require('../config/database');

// GET - Listar todos os veículos
router.get('/', async (req, res) => {
    try {
        const [veiculos] = await db.query(`
            SELECT
                veiculos.*,
                clientes.nome AS nome_cliente
            FROM veiculos
            INNER JOIN clientes
                ON veiculos.cliente_id = clientes.id
            ORDER BY veiculos.id DESC
        `);

        res.json(veiculos);

    } catch (erro) {
        console.error('Erro ao buscar veículos:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar veículos.'
        });
    }
});

module.exports = router;


 // GET - Buscar veículo pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [veiculos] = await db.query(`
            SELECT
                veiculos.*,
                clientes.nome AS nome_cliente
            FROM veiculos
            INNER JOIN clientes
                ON veiculos.cliente_id = clientes.id
            WHERE veiculos.id = ?
        `, [id]);

        if (veiculos.length === 0) {
            return res.status(404).json({
                mensagem: 'Veículo não encontrado.'
            });
        }

        res.json(veiculos[0]);

    } catch (erro) {
        console.error('Erro ao buscar veículo:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar veículo.'
        });
    }
});


 // GET - Listar veículos de um cliente
router.get('/cliente/:cliente_id', async (req, res) => {
    try {
        const { cliente_id } = req.params;

        // Verificar se o cliente existe
        const [clientes] = await db.query(
            'SELECT id, nome FROM clientes WHERE id = ?',
            [cliente_id]
        );

        if (clientes.length === 0) {
            return res.status(404).json({
                mensagem: 'Cliente não encontrado.'
            });
        }

        // Buscar veículos do cliente
        const [veiculos] = await db.query(
            'SELECT * FROM veiculos WHERE cliente_id = ? ORDER BY id DESC',
            [cliente_id]
        );

        res.json({
            cliente: clientes[0].nome,
            total_veiculos: veiculos.length,
            veiculos: veiculos
        });

    } catch (erro) {
        console.error('Erro ao buscar veículos do cliente:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar veículos do cliente.'
        });
    }
});



 // POST - Cadastrar novo veículo
router.post('/', async (req, res) => {
    try {
        const {
            cliente_id,
            marca,
            modelo,
            ano,
            placa,
            cor,
            quilometragem
        } = req.body;

        // Validar campos obrigatórios
        if (!cliente_id || !marca || !modelo || !placa) {
            return res.status(400).json({
                mensagem: 'Cliente, marca, modelo e placa são obrigatórios.'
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

        // Cadastrar veículo
        const [resultado] = await db.query(
            `INSERT INTO veiculos
            (cliente_id, marca, modelo, ano, placa, cor, quilometragem)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                cliente_id,
                marca,
                modelo,
                ano || null,
                placa.toUpperCase().trim(),
                cor || null,
                quilometragem || 0
            ]
        );

        res.status(201).json({
            mensagem: 'Veículo cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar veículo:', erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar veículo.'
        });
    }
});


 // PUT - Atualizar veículo
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            cliente_id,
            marca,
            modelo,
            ano,
            placa,
            cor,
            quilometragem
        } = req.body;

        // Validar campos obrigatórios
        if (!cliente_id || !marca || !modelo || !placa) {
            return res.status(400).json({
                mensagem: 'Cliente, marca, modelo e placa são obrigatórios.'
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

        // Atualizar veículo
        const [resultado] = await db.query(
            `UPDATE veiculos
             SET cliente_id = ?,
                 marca = ?,
                 modelo = ?,
                 ano = ?,
                 placa = ?,
                 cor = ?,
                 quilometragem = ?
             WHERE id = ?`,
            [
                cliente_id,
                marca,
                modelo,
                ano || null,
                placa.toUpperCase().trim(),
                cor || null,
                quilometragem ?? 0,
                id
            ]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Veículo não encontrado.'
            });
        }

        res.json({
            mensagem: 'Veículo atualizado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar veículo:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar veículo.'
        });
    }
});


 // DELETE - Excluir veículo
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [resultado] = await db.query(
            'DELETE FROM veiculos WHERE id = ?',
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Veículo não encontrado.'
            });
        }

        res.json({
            mensagem: 'Veículo excluído com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao excluir veículo:', erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir veículo.'
        });
    }
});
