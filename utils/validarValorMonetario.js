export default function validarValorMonetario(valor) {

    return typeof valor === 'number' &&
        Number.isFinite(valor) &&
        valor > 0 &&
        valor <= 9999999999.99 &&
        /^\d+(\.\d{1,2})?$/.test(String(valor));
}