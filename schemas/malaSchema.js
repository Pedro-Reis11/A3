const malaSchema = {

    type: 'object',

    properties: {

        titulo: {
            type: 'string'
        },

        descricao: {
            type: ['string', 'null']
        },

        itens: {

            type: 'array',

            minItems: 1,

            maxItems: 100,

            items: {

                type: 'object',

                properties: {

                    roupa_id: {
                        type: ['integer', 'null']
                    },

                    nome: {
                        type: 'string'
                    },

                    categoria: {
                        type: 'string'
                    },

                    quantidade: {
                        type: 'integer',
                        minimum: 1,
                        maximum: 100
                    },

                    justificativa: {
                        type: ['string', 'null']
                    }
                },

                required: [
                    'roupa_id',
                    'nome',
                    'categoria',
                    'quantidade',
                    'justificativa'
                ]
            }
        }
    },

    required: [
        'titulo',
        'descricao',
        'itens'
    ]
};

export default malaSchema;