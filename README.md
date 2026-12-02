# TripLook AI · A3

Planejador de viagens com API Express, MySQL, Gemini e app React Native com Expo.

## Backend e banco

Na raiz, rode `npm ci`, copie `.env.example` para `.env` e preencha as credenciais de MySQL. Configure `GEMINI_API_KEY` no backend e indique em `GEMINI_MODELS` o modelo disponível na sua conta. É possível informar modelos separados por vírgulas, em ordem de preferência.

Execute os scripts na ordem abaixo no MySQL 8. No Workbench, abra um arquivo por vez e siga a mesma sequência. Use uma conta com permissão para criar o banco e as tabelas.

| Ordem | Arquivo | Conteúdo |
| --- | --- | --- |
| 1 | `create.sql` | Cria o banco `triplookai_teste`. |
| 2 | `viagem.sql` | Tabela `viagens`. |
| 3 | `roteiro.sql` | Tabela `roteiro` e vínculo `roteiros_gerados` entre viagem e roteiro da IA. |
| 4 | `guardaroupa.sql` | Tabela `roupa`. |
| 5 | `atividade.sql` | Tabela `atividades`. |
| 6 | `mala.sql` | Tabelas `malas` e `mala_itens`. |
| 7 | `orcamento.sql` | Tabela `orcamentos`. |
| 8 | `categoria.sql` | Tabela `categorias`. |
| 9 | `despesa.sql` | Tabela `despesas`. |
| 10 | `seed.sql` | Categorias iniciais, roupas e roteiros de exemplo. Execute uma vez se quiser esses dados. |

Para instalar o esquema de teste a partir da raiz do projeto, rode:

```bash
(
  set -o pipefail
  cat create.sql viagem.sql roteiro.sql guardaroupa.sql atividade.sql mala.sql \
    orcamento.sql categoria.sql despesa.sql |
    mysql -u root -p
)
```

Para carregar os exemplos, rode `mysql -u root -p < seed.sql`. Se você já tem um `.env`, ajuste `DB_NAME=triplookai_teste` e mantenha as credenciais. A conta da API precisa de acesso a esse banco. Depois rode `npm start`.

Os scripts usam `triplookai_teste` e preservam os dados do banco `triplookai` de versões anteriores. `CREATE TABLE IF NOT EXISTS` mantém a definição de tabelas que já existam no banco de teste.

Com a API rodando, abra `http://localhost:3000/health` para conferir a conexão com o MySQL. Se for testar no celular, use o IPv4 do computador na rede local. Exemplo `http://192.168.1.10:3000`. Para a demonstração, rode o servidor em uma rede confiável. A API existente ainda não exige login.

## App e página de instalação

Se o banco já existe, execute `mysql -u root -p < atividade.sql` para acrescentar o custo estimado às atividades. Atividades antigas continuam disponíveis e podem receber uma estimativa pela edição. A geração usa estimativas em reais e aproveita o orçamento informado na viagem como valor planejado do roteiro.

### Testar no navegador

Com a API rodando, abra outro terminal na raiz do A3 e execute:

```bash
cd mobile
npm ci
npm run web
```

Abra `http://localhost:8081` e conecte à API em `http://localhost:3000`. Se seu backend usa `FRONTEND_URL` no `.env`, configure `FRONTEND_URL=http://localhost:8081` e reinicie a API antes de testar. O navegador usa o mesmo front React Native, com confirmação de exclusão adaptada para web.

### Android

- Para testar em desenvolvimento, execute `npm ci` e depois `npm start` dentro de `mobile/`. Informe o endereço da API na primeira tela.
- Para compilar um APK de demonstração no Linux ou macOS com Android SDK configurado, execute `npx expo prebuild --platform android` em `mobile/`. Depois, em `mobile/android/`, execute `./gradlew assembleRelease`. No Windows, use `gradlew.bat assembleRelease`.
- Renomeie o arquivo `mobile/android/app/build/outputs/apk/release/app-release.apk` para `TripLookAI-A3.apk` e coloque-o em `landing/`. O Express entrega a página com o download em `/instalar/`. A pasta `landing/` também pode ser hospedada como site estático junto com o APK.
- Para gerar via Expo EAS com sua própria conta, execute `npx eas-cli build --platform android --profile preview` em `mobile/`.

## Fluxo de demonstração

1. Cadastre uma viagem e gere o roteiro na aba **Roteiro**. O Gemini cria o roteiro e as atividades, gravados em uma única transação.
2. Em **Atividades**, adicione, ajuste ou exclua atividades dentro da viagem. A geração de roteiro é feita uma vez por viagem.
3. Cadastre peças em **Guarda-roupa**. Em **Malas**, use **Gerar mala com IA** ou monte a mala manualmente. Cada geração cria uma mala editável com peças cadastradas e suas quantidades.
4. Em **Orçamento**, confira o valor planejado do roteiro, a estimativa por atividade e o saldo após as despesas registradas. Use **Adicionar despesa** para selecionar a categoria e lançar um gasto.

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
