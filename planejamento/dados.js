import bd from '../bd.js';
import { parseViagemId } from '../rotasViagens/viagens.validation.js';

export function falha(status, mensagem) {
    return Object.assign(new Error(mensagem), { status });
}

export function idValido(valor) {
    const id = parseViagemId(valor);
    if (!id || id > 4294967295) throw falha(400, 'ID inválido.');
    return id;
}

export function buscarViagem(conexao, id, bloquear, callback) {
    const sql = 'SELECT * FROM viagens WHERE id = ?' + (bloquear ? ' FOR UPDATE' : '');
    conexao.query(sql, [id], (erro, [viagem] = []) => {
        if (erro) return callback(erro);
        if (!viagem) return callback(falha(404, 'Viagem não encontrada.'));
        callback(null, viagem);
    });
}

export function transacao(executar, callback) {
    bd.getConnection((erro, conexao) => {
        if (erro) return callback(erro);

        function concluir(erro, resultado) {
            conexao.release();
            callback(erro, resultado);
        }

        function desfazer(erro) {
            conexao.rollback(erroRollback => {
                if (erroRollback) {
                    conexao.destroy();
                    return callback(erro);
                }
                concluir(erro);
            });
        }

        conexao.beginTransaction(erro => {
            if (erro) return concluir(erro);
            executar(conexao, (erro, resultado) => {
                if (erro) return desfazer(erro);
                conexao.commit(erro => {
                    if (erro) return desfazer(erro);
                    concluir(null, resultado);
                });
            });
        });
    });
}

function texto(valor, campo, maximo, obrigatorio = false) {
    if (valor != null && typeof valor !== 'string') throw falha(400, campo + ' inválido.');
    const limpo = valor?.trim() || null;
    if ((obrigatorio && !limpo) || limpo?.length > maximo) {
        throw falha(400, campo + ' deve ter até ' + maximo + ' caracteres' + (obrigatorio ? ' e é obrigatório.' : '.'));
    }
    return limpo;
}

export function validarAtividade(dados, viagem) {
    const { data, horario = null } = dados ?? {};
    const instante = typeof data === 'string' ? new Date(data + 'T00:00:00Z') : null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !Number.isFinite(instante?.getTime())
        || instante.toISOString().slice(0, 10) !== data
        || data < viagem.data_inicio || data > viagem.data_fim) {
        throw falha(400, 'Informe uma data válida dentro do período da viagem.');
    }
    if (horario != null && horario !== '' && (typeof horario !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(horario))) {
        throw falha(400, 'Informe o horário no formato HH:MM.');
    }

    const informado = dados.custo_estimado;
    let custo = null;
    if (informado != null && informado !== '') {
        if (!['string', 'number'].includes(typeof informado)
            || !/^\d{1,8}(\.\d{1,2})?$/.test(String(informado))) {
            throw falha(400, 'Informe um custo estimado válido, com até duas casas decimais.');
        }
        custo = informado;
    }

    return [
        texto(dados.titulo, 'Título', 120, true), data, horario || null,
        texto(dados.local, 'Local', 160), texto(dados.descricao, 'Descrição', 1000), custo
    ];
}

export function validarMala(dados) {
    const nome = texto(dados?.nome, 'Nome', 100, true);
    const itens = dados.itens ?? [];
    if (!Array.isArray(itens) || itens.length > 100) throw falha(400, 'Informe até 100 itens.');
    const roupas = new Set();
    const validados = itens.map(item => {
        const roupa_id = idValido(item?.roupa_id);
        const quantidade = item?.quantidade;
        if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 20 || roupas.has(roupa_id)) {
            throw falha(400, 'Use roupas distintas e quantidades inteiras entre 1 e 20.');
        }
        roupas.add(roupa_id);
        return { roupa_id, quantidade };
    });
    return { nome, itens: validados };
}
