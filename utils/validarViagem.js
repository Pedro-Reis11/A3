function dataValida(data) {

    if (
        typeof data !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        return false;
    }

    const dataConvertida = new Date(data + 'T00:00:00Z');

    return !Number.isNaN(dataConvertida.getTime()) &&
        dataConvertida.toISOString().slice(0, 10) === data;
}

function obterDataAtual() {

    const hoje = new Date();

    const ano = hoje.getFullYear();

    const mes = String(
        hoje.getMonth() + 1
    ).padStart(2, '0');

    const dia = String(
        hoje.getDate()
    ).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
}

export default function validarViagem(
    dados,
    validarDataPassada = true
) {

    const {
        destino,
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias
    } = dados;

    if (
        typeof destino !== 'string' ||
        !destino.trim() ||
        destino.trim().length > 255
    ) {
        return 'Destino inválido';
    }

    if (
        !dataValida(data_inicio) ||
        !dataValida(data_fim)
    ) {
        return 'Datas inválidas';
    }

    if (
        validarDataPassada &&
        data_inicio < obterDataAtual()
    ) {
        return 'A data inicial não pode estar no passado';
    }

    if (data_fim < data_inicio) {
        return 'A data final não pode ser anterior à inicial';
    }

    if (
        !Number.isInteger(quantidade_pessoas) ||
        quantidade_pessoas < 1 ||
        quantidade_pessoas > 2147483647
    ) {
        return 'Quantidade de pessoas inválida';
    }

    if (
        preferencias !== null &&
        (
            typeof preferencias !== 'object' ||
            Array.isArray(preferencias)
        )
    ) {
        return 'Preferências devem ser um objeto JSON';
    }

    return null;
}