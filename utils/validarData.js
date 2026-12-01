export default function validarData(data) {

    if (
        typeof data !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(data)
    ) {
        return false;
    }

    const ano = Number(data.slice(0, 4));

    if (ano < 1000 || ano > 9999) {
        return false;
    }

    const dataConvertida = new Date(
        data + 'T00:00:00Z'
    );

    return !Number.isNaN(dataConvertida.getTime()) &&
        dataConvertida.toISOString().slice(0, 10) === data;
}