import validarId from './validarId.js';
import validarData from './validarData.js';

import validarValorMonetario
    from './validarValorMonetario.js';

export default function validarDespesa(dados) {

    const {
        categoria_id,
        descricao,
        valor,
        data_despesa
    } = dados;

    if (!validarId(categoria_id)) {
        return 'ID da categoria inválido';
    }

    if (
        typeof descricao !== 'string' ||
        !descricao.trim() ||
        descricao.trim().length > 255
    ) {
        return 'Descrição inválida';
    }

    if (!validarValorMonetario(valor)) {
        return 'Valor da despesa inválido';
    }

    if (!validarData(data_despesa)) {
        return 'Data da despesa inválida';
    }

    return null;
}