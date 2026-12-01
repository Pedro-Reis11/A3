function dataValida(data) {

    if (
        typeof data !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        return false;
    }

    const convertida = new Date(data + 'T00:00:00Z');

    return !Number.isNaN(convertida.getTime()) &&
        convertida.toISOString().slice(0, 10) === data;
}

function horaValida(hora) {

    return typeof hora === 'string' &&
        /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(hora);
}

export default function validarAtividade(dados) {

    const {
        titulo,
        descricao,
        local,
        data_atividade,
        hora_inicio,
        hora_fim,
        ordem,
        custo_estimado,
        status
    } = dados;

    if (
        typeof titulo !== 'string' ||
        !titulo.trim() ||
        titulo.trim().length > 255
    ) {
        return 'Título inválido';
    }

    if (
        descricao !== null &&
        (
            typeof descricao !== 'string' ||
            Buffer.byteLength(descricao, 'utf8') > 65535
        )
    ) {
        return 'Descrição inválida';
    }

    if (
        typeof local !== 'string' ||
        !local.trim() ||
        local.trim().length > 255
    ) {
        return 'Local inválido';
    }

    if (!dataValida(data_atividade)) {
        return 'Data da atividade inválida';
    }

    if (
        hora_inicio !== null &&
        !horaValida(hora_inicio)
    ) {
        return 'Horário inicial inválido';
    }

    if (
        hora_fim !== null &&
        !horaValida(hora_fim)
    ) {
        return 'Horário final inválido';
    }

    if (
        hora_inicio !== null &&
        hora_fim !== null &&
        hora_fim <= hora_inicio
    ) {
        return 'Horário final deve ser posterior ao inicial';
    }

    if (
        !Number.isInteger(ordem) ||
        ordem < 0 ||
        ordem > 2147483647
    ) {
        return 'Ordem inválida';
    }

    if (
        custo_estimado !== null &&
        (
            typeof custo_estimado !== 'number' ||
            !Number.isFinite(custo_estimado) ||
            custo_estimado < 0 ||
            custo_estimado > 9999999999.99
        )
    ) {
        return 'Custo estimado inválido';
    }

    const statusPermitidos = [
        'PENDENTE',
        'CONCLUIDA',
        'CANCELADA'
    ];

    if (!statusPermitidos.includes(status)) {
        return 'Status inválido';
    }

    return null;
}
