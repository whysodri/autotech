
const db = require('./database');

async function testarConexao() {
    try {
        const [resultado] = await db.query('SELECT 1 + 1 AS resultado');

        console.log('Conexão com MySQL realizada com sucesso!');
        console.log('Resultado do teste:', resultado[0].resultado);

    } catch (erro) {
        console.error('Erro ao conectar com MySQL:');
        console.error(erro.message);

    } finally {
        await db.end();
    }
}

testarConexao();
