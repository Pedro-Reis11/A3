function dataValida(valor) {

    if (
        typeof valor !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(valor)
    ) {
        return false;
    }

    const data = new Date(`${valor}T00:00:00Z`);

    return Number.isFinite(data.getTime()) &&
        data.toISOString().slice(0, 10) === valor;
}

function hojeISO() {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Sao_Paulo'
    }).format(new Date());
}

export default function validarRoteiro(req, res, next) {

    const {
        titulo,
        local,
        data_inicio,
        data_fim,
        preco
    } = req.body ?? {};

    if (typeof titulo !== 'string' || !titulo.trim()) {
        return res.status(400).json({
            mensagem: 'Título obrigatório'
        });
    }

    if (typeof local !== 'string' || !local.trim()) {
        return res.status(400).json({
            mensagem: 'Local obrigatório'
        });
    }

    if (!dataValida(data_inicio) || !dataValida(data_fim)) {
        return res.status(400).json({
            mensagem: 'Datas inválidas'
        });
    }

    if (data_inicio < hojeISO()) {
        return res.status(400).json({
            mensagem: 'Data inicial não pode ser no passado'
        });
    }

    if (data_fim < data_inicio) {
        return res.status(400).json({
            mensagem: 'Data final anterior à inicial'
        });
    }

    if (
        typeof preco !== 'number' ||
        !Number.isFinite(preco) ||
        preco < 0
    ) {
        return res.status(400).json({
            mensagem: 'Preço inválido'
        });
    }

    next();
}