export default function validarId(valor) {

    const id = Number(valor);

    return /^\d+$/.test(String(valor)) &&
        Number.isInteger(id) &&
        id > 0 &&
        id <= 2147483647;
}