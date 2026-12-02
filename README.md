# TripLook AI · A3

Planejador de viagens com API Express, MySQL, Gemini e app React Native com Expo.

## Backend e banco

Na raiz, rode `npm ci`, copie `.env.example` para `.env` e preencha as credenciais de MySQL. Configure `GEMINI_API_KEY` no backend e indique em `GEMINI_MODELS` o modelo disponível na sua conta. É possível informar modelos separados por vírgulas, em ordem de preferência.

Execute os scripts abaixo nesta ordem no MySQL 8. Os mesmos arquivos podem ser abertos no Workbench. Use uma conta com permissão para criar banco e tabelas.

```bash
mysql -u root -p < create.sql
mysql -u root -p < viagem.sql
mysql -u root -p < guardaroupa.sql
mysql -u root -p < migrations/001-planejamento.sql
npm start
```

`create.sql` instala roteiro e financeiro em `triplookai`. Os scripts usam `CREATE TABLE IF NOT EXISTS` e preservam as tabelas existentes. Se você executou a versão antiga de `guardaroupa.sql`, suas roupas podem estar em `triplook_ai.roupa`. Copie esses registros para `triplookai.roupa` se quiser reutilizá-los. O financeiro da `main` usa `orcamentos.roteiro_id` referenciando `roteiro.id`. Em bancos montados com outro schema, confira `SHOW CREATE TABLE orcamentos` antes de aplicar.

Opcionalmente, execute `seed.sql` uma vez para carregar as peças e os roteiros de exemplo da `main`.

Com a API rodando, abra `http://localhost:3000/health` para conferir a conexão com o MySQL. Se for testar no celular, use o IPv4 do computador na rede local. Exemplo `http://192.168.1.10:3000`. Para a demonstração, rode o servidor em uma rede confiável. A API existente ainda não exige login.

## App e página de instalação

- Para testar em desenvolvimento, execute `npm ci` e depois `npm start` dentro de `mobile/`. Informe o endereço da API na primeira tela.
- Para compilar um APK de demonstração no Linux ou macOS com Android SDK configurado, execute `npx expo prebuild --platform android` em `mobile/`. Depois, em `mobile/android/`, execute `./gradlew assembleRelease`. No Windows, use `gradlew.bat assembleRelease`.
- Renomeie o arquivo `mobile/android/app/build/outputs/apk/release/app-release.apk` para `TripLookAI-A3.apk` e coloque-o em `landing/`. O Express entrega a página com o download em `/instalar/`. A pasta `landing/` também pode ser hospedada como site estático junto com o APK.
- Para gerar via Expo EAS com sua própria conta, execute `npx eas-cli build --platform android --profile preview` em `mobile/`.

## Fluxo de demonstração

1. Cadastre uma viagem e gere o roteiro na aba **Roteiro**. O Gemini cria o roteiro e as atividades, gravados em uma única transação.
2. Em **Atividades**, adicione, ajuste ou exclua atividades dentro da viagem. A geração de roteiro é feita uma vez por viagem.
3. Cadastre peças em **Guarda-roupa**. Em **Malas**, use **Gerar mala com IA** ou monte a mala manualmente. Cada geração cria uma mala editável com peças cadastradas e suas quantidades.
4. Em **Financeiro**, use o ID exibido na aba **Roteiro** para cadastrar um orçamento. Use os IDs exibidos nos cartões de orçamento e categoria ao cadastrar uma despesa.

## API de planejamento

A criação de roteiros pela API passa pela geração da viagem. `POST /roteiro` orienta o cliente a chamar a nova rota.

| Método | Caminho | Dados |
| --- | --- | --- |
| GET, POST | `/viagens/:viagemId/atividades` | No POST, envie `titulo`, `data` em AAAA-MM-DD e, opcionalmente, `horario` em HH:MM, `local` e `descricao`. |
| GET, PUT, DELETE | `/viagens/:viagemId/atividades/:id` | O PUT recebe os mesmos campos do POST. |
| GET, POST | `/viagens/:viagemId/malas` | No POST, envie `nome` e uma lista `itens` com `roupa_id` e `quantidade`. |
| GET, PUT, DELETE | `/viagens/:viagemId/malas/:id` | O PUT substitui o nome e a lista de itens. |
| GET | `/viagens/:viagemId/roteiro` | Retorna o roteiro gerado ou `null`. |
| POST | `/viagens/:viagemId/roteiro/gerar` | Usa destino, datas, orçamento e descrição da viagem. |
| POST | `/viagens/:viagemId/malas/gerar` | Usa a viagem, as atividades e as peças do guarda-roupa. |

Uma peça presente em uma mala só pode ser excluída do guarda-roupa após ser retirada da mala. Para excluir uma viagem com orçamento ligado ao roteiro, remova primeiro as despesas desse orçamento e o orçamento.
