const roteiroSchema = {

    type: 'object',

    properties: {

        titulo: {
            type: 'string'
        },

        descricao: {
            type: 'string'
        },

        atividades: {

            type: 'array',

            minItems: 1,

            maxItems: 100,

            items: {

                type: 'object',

                properties: {

                    titulo: {
                        type: 'string'
                    },

                    descricao: {
                        type: ['string', 'null']
                    },

                    local: {
                        type: 'string'
                    },

                    data_atividade: {
                        type: 'string'
                    },

                    hora_inicio: {
                        type: ['string', 'null']
                    },

                    hora_fim: {
                        type: ['string', 'null']
                    },

                    ordem: {
                        type: 'integer',
                        minimum: 0
                    },

                    custo_estimado: {
                        type: ['number', 'null'],
                        minimum: 0
                    }
                },

                required: [
                    'titulo',
                    'descricao',
                    'local',
                    'data_atividade',
                    'hora_inicio',
                    'hora_fim',
                    'ordem',
                    'custo_estimado'
                ]
            }
        }
    },

    required: [
        'titulo',
        'descricao',
        'atividades'
    ]
};

export default roteiroSchema;