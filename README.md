# Como rodar o TripLook AI

## Pré-requisitos

- Node.js e npm. Projeto testado com Node.js 24.
- MySQL 8 em execução.
- Uma chave do Gemini para gerar roteiros e malas com IA.

## 1. Configurar o backend

Na raiz do projeto, instale as dependências e crie o `.env` se ele ainda não existir:

```bash
npm ci
cp -n .env.example .env
```

No `.env`, configure:

- `DB_USER` e `DB_PASSWORD` com as credenciais de uma conta com acesso ao banco.
- `DB_NAME=triplookai_teste`.
- `GEMINI_API_KEY` e `GEMINI_MODELS` para usar a geração por IA.
- `FRONTEND_URL=http://localhost:8081` para rodar o front web.

## 2. Criar o banco

Na raiz do projeto, execute no Bash:

```bash
(
  set -o pipefail
  cat create.sql viagem.sql roteiro.sql guardaroupa.sql atividade.sql mala.sql \
    orcamento.sql categoria.sql despesa.sql |
    mysql -u root -p
)
```

Se usar o MySQL Workbench, execute os arquivos na mesma ordem. Para carregar as categorias de despesas e os dados de exemplo, execute o `seed.sql` uma vez:

```bash
mysql -u root -p < seed.sql
```

## 3. Iniciar a API

Na raiz do projeto, rode:

```bash
npm start
```

Deixe esse terminal aberto e acesse [http://localhost:3000/health](http://localhost:3000/health). A resposta esperada é `{"status":"UP","database":"UP"}`.

## 4. Abrir o front no navegador

Em outro terminal, a partir da raiz do projeto:

```bash
cd mobile
npm ci
npm run web
```

Abra [http://localhost:8081](http://localhost:8081), informe `http://localhost:3000` como endereço da API e clique em **Conectar**.

## 5. Rodar no Android com o APK

1. Coloque o APK em `landing/TripLookAI-A3.apk`.
2. Conecte o Android ARM64 e o computador ao mesmo Wi-Fi. No Linux, rode `hostname -I` para descobrir o IP do computador.
3. No navegador do Android, abra `http://IP_DO_COMPUTADOR:3000/instalar/`, baixe e instale o APK.
4. Com a API rodando no computador, abra o app, informe `http://IP_DO_COMPUTADOR:3000` e toque em **Conectar**.