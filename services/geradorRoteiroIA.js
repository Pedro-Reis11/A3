export default function gerarRoteiroIA(viagem, callback) {

    const roteiro = {
        titulo: `Explorando ${viagem.destino}`,

        descricao: `Roteiro simulado para ${viagem.destino}`,

        atividades: [
            {
                titulo: 'Conhecer o centro da cidade',
                descricao: 'Explorar a região central',
                local: viagem.destino,
                data_atividade: viagem.data_inicio,
                hora_inicio: '09:00:00',
                hora_fim: '11:00:00',
                ordem: 1,
                custo_estimado: null
            },
            {
                titulo: 'Almoço',
                descricao: 'Experimentar a gastronomia local',
                local: viagem.destino,
                data_atividade: viagem.data_inicio,
                hora_inicio: '12:00:00',
                hora_fim: '13:30:00',
                ordem: 2,
                custo_estimado: null
            },
            {
                titulo: 'Passeio cultural',
                descricao: 'Conhecer atrações culturais',
                local: viagem.destino,
                data_atividade: viagem.data_inicio,
                hora_inicio: '14:00:00',
                hora_fim: '16:00:00',
                ordem: 3,
                custo_estimado: null
            }
        ]
    };

    return callback(null, {
        modelo: 'SIMULACAO_TESTE',
        roteiro: roteiro
    });
}