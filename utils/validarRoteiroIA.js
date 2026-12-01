import validarAtividade from './validarAtividade.js';

export default function validarRoteiroIA(roteiro, viagem) {

    if (
        !roteiro ||
        typeof roteiro !== 'object' ||
        Array.isArray(roteiro)
    ) {
        return 'Roteiro inválido';
    }

    if (
        typeof roteiro.titulo !== 'string' ||
        !roteiro.titulo.trim() ||
        roteiro.titulo.trim().length > 255
    ) {
        return 'Título do roteiro inválido';
    }

    if (
        typeof roteiro.descricao !== 'string' ||
        Buffer.byteLength(roteiro.descricao, 'utf8') > 65535
    ) {
        return 'Descrição do roteiro inválida';
    }

    if (
        !Array.isArray(roteiro.atividades) ||
        roteiro.atividades.length === 0 ||
        roteiro.atividades.length > 100
    ) {
        return 'Quantidade de atividades inválida';
    }

    for (let i = 0; i < roteiro.atividades.length; i++) {

        const atividade = roteiro.atividades[i];

        if (
            !atividade ||
            typeof atividade !== 'object' ||
            Array.isArray(atividade)
        ) {
            return `Atividade ${i + 1} inválida`;
        }

        const erro = validarAtividade({
            ...atividade,
            status: 'PENDENTE'
        });

        if (erro) {
            return `Atividade ${i + 1}: ${erro}`;
        }

        if (
            atividade.data_atividade < viagem.data_inicio ||
            atividade.data_atividade > viagem.data_fim
        ) {
            return `Atividade ${i + 1} fora do período da viagem`;
        }
    }

    return null;
}