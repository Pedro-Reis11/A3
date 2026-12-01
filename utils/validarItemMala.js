import validarId from './validarId.js';

export default function validarItemMala(dados) {

    const {
        roupa_id,
        nome,
        categoria,
        quantidade,
        justificativa
    } = dados;

    if (
        roupa_id !== null &&
        !validarId(roupa_id)
    ) {
        return 'ID da roupa inválido';
    }

    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return 'Nome inválido';
    }

    if (
        typeof categoria !== 'string' ||
        !categoria.trim() ||
        categoria.trim().length > 50
    ) {
        return 'Categoria inválida';
    }

    if (
        !Number.isInteger(quantidade) ||
        quantidade < 1 ||
        quantidade > 2147483647
    ) {
        return 'Quantidade inválida';
    }

    if (
        roupa_id !== null &&
        quantidade !== 1
    ) {
        return 'Uma roupa vinculada representa uma unidade';
    }

    if (
        justificativa !== null &&
        (
            typeof justificativa !== 'string' ||
            Buffer.byteLength(justificativa, 'utf8') > 65535
        )
    ) {
        return 'Justificativa inválida';
    }

    return null;
}