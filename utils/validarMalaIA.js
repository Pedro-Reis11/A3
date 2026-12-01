import validarItemMala from './validarItemMala.js';

export default function validarMalaIA(mala, roupas) {

    if (
        !mala ||
        typeof mala !== 'object' ||
        Array.isArray(mala)
    ) {
        return 'Estrutura da mala inválida';
    }

    if (
        typeof mala.titulo !== 'string' ||
        !mala.titulo.trim() ||
        mala.titulo.trim().length > 100
    ) {
        return 'Título da mala inválido';
    }

    if (
        mala.descricao !== null &&
        (
            typeof mala.descricao !== 'string' ||
            Buffer.byteLength(mala.descricao, 'utf8') > 65535
        )
    ) {
        return 'Descrição da mala inválida';
    }

    if (
        !Array.isArray(mala.itens) ||
        mala.itens.length === 0 ||
        mala.itens.length > 100
    ) {
        return 'Quantidade de itens inválida';
    }

    const roupasDisponiveis = new Set(
        roupas.map(roupa => roupa.id)
    );

    const roupasUtilizadas = new Set();

    for (const item of mala.itens) {

        if (
            !item ||
            typeof item !== 'object' ||
            Array.isArray(item)
        ) {
            return 'Estrutura de item inválida';
        }

        const erro = validarItemMala(item);

        if (erro) {
            return erro;
        }

        if (item.quantidade > 100) {
            return 'Quantidade recomendada excessiva';
        }

        if (item.roupa_id !== null) {

            if (!Number.isInteger(item.roupa_id)) {
                return 'ID de roupa inválido';
            }

            if (!roupasDisponiveis.has(item.roupa_id)) {
                return 'Roupa não pertence ao guarda-roupa disponível';
            }

            if (roupasUtilizadas.has(item.roupa_id)) {
                return 'Roupa recomendada mais de uma vez';
            }

            roupasUtilizadas.add(item.roupa_id);
        }
    }

    return null;
}