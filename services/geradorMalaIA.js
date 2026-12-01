export default function gerarMalaIA(contexto, callback) {

    const { viagem, roupas, atividades } = contexto;

    const inicio = new Date(
        viagem.data_inicio + 'T00:00:00Z'
    );

    const fim = new Date(
        viagem.data_fim + 'T00:00:00Z'
    );

    const dias = Math.round(
        (fim - inicio) / 86400000
    ) + 1;

    const itens = roupas.slice(0, 10).map(
        function (roupa) {

            return {
                roupa_id: roupa.id,
                nome: roupa.nome,
                categoria: 'Vestuário',
                quantidade: 1,
                justificativa:
                    'Peça disponível no seu guarda-roupa'
            };
        }
    );

    itens.push(
        {
            roupa_id: null,
            nome: 'Meias',
            categoria: 'Vestuário',
            quantidade: Math.min(dias, 14),
            justificativa:
                'Quantidade baseada na duração da viagem'
        },
        {
            roupa_id: null,
            nome: 'Escova de dentes',
            categoria: 'Higiene',
            quantidade: 1,
            justificativa:
                'Item essencial de higiene pessoal'
        },
        {
            roupa_id: null,
            nome: 'Carregador de celular',
            categoria: 'Eletrônicos',
            quantidade: 1,
            justificativa:
                'Manter o celular carregado durante a viagem'
        },
        {
            roupa_id: null,
            nome: 'Documentos pessoais',
            categoria: 'Documentos',
            quantidade: 1,
            justificativa:
                'Documentação necessária para a viagem'
        }
    );

    const mala = {
        titulo: `Mala para ${viagem.destino}`.slice(0, 100),

        descricao:
            `Mala simulada para ${dias} dia(s), ` +
            `considerando ${atividades.length} atividade(s) planejada(s).`,

        itens
    };

    return callback(null, {
        modelo: 'SIMULACAO_TESTE',
        mala
    });
}