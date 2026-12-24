const express = require('express');
const router = express.Router();
const db = require('../config/database');


// GET - Listar todos os produtos do estoque

// GET - Listar produtos com estoque baixo
// GET - Resumo financeiro do estoque
router.get('/resumo', async (req, res) => {
    try {
        const [resultado] = await db.query(
            `SELECT
                COUNT(*) AS total_produtos,
                COALESCE(SUM(quantidade), 0) AS total_unidades,
                COALESCE(SUM(quantidade * custo), 0) AS valor_total_custo,
                COALESCE(SUM(quantidade * preco_venda), 0) AS valor_total_venda,
                COALESCE(SUM(CASE
                    WHEN quantidade <= estoque_minimo THEN 1
                    ELSE 0
                END), 0) AS produtos_estoque_baixo
             FROM estoque
             WHERE ativo = 1`
        );

        res.json(resultado[0]);

    } catch (erro) {
        console.error('Erro ao consultar resumo do estoque:', erro);

        res.status(500).json({
            mensagem: 'Erro ao consultar resumo do estoque.'
        });
    }
});

router.get('/baixo', async (req, res) => {
    try {
        const [produtos] = await db.query(
            `SELECT *
             FROM estoque
             WHERE quantidade <= estoque_minimo
             AND ativo = 1
             ORDER BY quantidade ASC`
        );

        res.json(produtos);

    } catch (erro) {
        console.error('Erro ao consultar estoque baixo:', erro);

        res.status(500).json({
            mensagem: 'Erro ao consultar produtos com estoque baixo.'
        });
    }
});
router.get('/', async (req, res) => {
    try {
        const [produtos] = await db.query(
            'SELECT * FROM estoque ORDER BY nome ASC'
        );

        res.json(produtos);

    } catch (erro) {
        console.error('Erro ao listar estoque:', erro);

        res.status(500).json({
            mensagem: 'Erro ao listar produtos do estoque.'
        });
    }
});

// POST - Cadastrar produto no estoque
router.post('/', async (req, res) => {
    try {
        const {
            codigo,
            nome,
            descricao,
            quantidade,
            estoque_minimo,
            custo,
            preco_venda
        } = req.body;

        if (!codigo || !nome || quantidade === undefined ||
            estoque_minimo === undefined || custo === undefined ||
            preco_venda === undefined) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        if (quantidade < 0 || estoque_minimo < 0 ||
            custo < 0 || preco_venda < 0) {
            return res.status(400).json({
                mensagem: 'Os valores não podem ser negativos.'
            });
        }

        const [existente] = await db.query(
            'SELECT id FROM estoque WHERE codigo = ?',
            [codigo]
        );

        if (existente.length > 0) {
            return res.status(409).json({
                mensagem: 'Já existe um produto com esse código.'
            });
        }

        const [resultado] = await db.query(
            `INSERT INTO estoque
            (codigo, nome, descricao, quantidade, estoque_minimo, custo, preco_venda)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                codigo,
                nome,
                descricao || null,
                quantidade,
                estoque_minimo,
                custo,
                preco_venda
            ]
        );

        res.status(201).json({
            mensagem: 'Produto cadastrado com sucesso!',
            id: resultado.insertId
        });

    } catch (erro) {
        console.error('Erro ao cadastrar produto:', erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar produto.'
        });
    }
});

// GET - Buscar produto pelo ID
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [produtos] = await db.query(
            'SELECT * FROM estoque WHERE id = ?',
            [id]
        );

        if (produtos.length === 0) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }

        res.json(produtos[0]);

    } catch (erro) {
        console.error('Erro ao buscar produto:', erro);

        res.status(500).json({
            mensagem: 'Erro ao buscar produto.'
        });
    }
});

// PUT - Atualizar produto
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const {
            codigo,
            nome,
            descricao,
            quantidade,
            estoque_minimo,
            custo,
            preco_venda,
            ativo
        } = req.body;

        if (!codigo || !nome || quantidade === undefined ||
            estoque_minimo === undefined || custo === undefined ||
            preco_venda === undefined) {
            return res.status(400).json({
                mensagem: 'Preencha todos os campos obrigatórios.'
            });
        }

        if (quantidade < 0 || estoque_minimo < 0 ||
            custo < 0 || preco_venda < 0) {
            return res.status(400).json({
                mensagem: 'Os valores não podem ser negativos.'
            });
        }

        const [produtos] = await db.query(
            'SELECT id FROM estoque WHERE id = ?',
            [id]
        );

        if (produtos.length === 0) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }

        const [codigoExistente] = await db.query(
            'SELECT id FROM estoque WHERE codigo = ? AND id != ?',
            [codigo, id]
        );

        if (codigoExistente.length > 0) {
            return res.status(409).json({
                mensagem: 'Esse código já está sendo utilizado por outro produto.'
            });
        }

        await db.query(
            `UPDATE estoque
             SET codigo = ?, nome = ?, descricao = ?,
                 quantidade = ?, estoque_minimo = ?,
                 custo = ?, preco_venda = ?, ativo = ?
             WHERE id = ?`,
            [
                codigo,
                nome,
                descricao || null,
                quantidade,
                estoque_minimo,
                custo,
                preco_venda,
                ativo === undefined ? 1 : ativo,
                id
            ]
        );

        res.json({
            mensagem: 'Produto atualizado com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao atualizar produto:', erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar produto.'
        });
    }
});
// DELETE - Excluir produto do estoque
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [produtos] = await db.query(
            'SELECT id FROM estoque WHERE id = ?',
            [id]
        );

        if (produtos.length === 0) {
            return res.status(404).json({
                mensagem: 'Produto não encontrado.'
            });
        }

        const [movimentacoes] = await db.query(
            'SELECT id FROM movimentacoes_estoque WHERE estoque_id = ? LIMIT 1',
            [id]
        );

        if (movimentacoes.length > 0) {
            return res.status(409).json({
                mensagem: 'Este produto possui movimentações registradas. Desative-o em vez de excluí-lo.'
            });
        }

        await db.query(
            'DELETE FROM estoque WHERE id = ?',
            [id]
        );

        res.json({
            mensagem: 'Produto excluído com sucesso!'
        });

    } catch (erro) {
        console.error('Erro ao excluir produto:', erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir produto.'
        });
    }
});



module.exports = router;