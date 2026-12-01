export default function validarRoupa(dados) {

    const campos = [
        { nome: 'nome', limite: 100 },
        { nome: 'estilo', limite: 50 },
        { nome: 'cor', limite: 50 },
        { nome: 'ocasiao', limite: 50 },
        { nome: 'clima', limite: 50 }
    ];

    for (const campo of campos) {

        const valor = dados[campo.nome];

        if (
            typeof valor !== 'string' ||
            !valor.trim() ||
            valor.trim().length > campo.limite
        ) {
            return `Campo ${campo.nome} inválido`;
        }
    }

    return null;
}