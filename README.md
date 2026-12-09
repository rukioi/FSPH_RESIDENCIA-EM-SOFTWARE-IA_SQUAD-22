# Gestão de Frota e Transporte

Aplicação da Fundação de Saúde Parreiras Horta: React/Vite e backend modular
Node.js/TypeScript com npm workspaces. A refatoração #22 organiza a base existente;
não entrega todos os requisitos funcionais.

## Manual do usuário

O sistema da Fundação de Saúde Parreiras Horta (FSPH) reúne a gestão de frota,
as solicitações de transporte e a operação do Serviço de Verificação de Óbito
(SVO). Use o endereço informado pela equipe para o seu ambiente. O endereço
configurado no Netlify é [fshp.netlify.app/login](https://fshp.netlify.app/login).
Se ele estiver indisponível, solicite à equipe a URL de homologação. Para
instalação local, consulte [Desenvolvimento](#desenvolvimento).

### Entrar no sistema

1. Abra a tela de login e entre com o e-mail e a senha da conta fornecida pela
   equipe responsável.
2. Use o menu do seu perfil para abrir a área de trabalho. Em telas menores,
   abra o menu pelo botão de navegação quando ele estiver recolhido.
3. Ao concluir, use **Sair**. Em um computador compartilhado, encerre a sessão
   antes de deixar o equipamento.

| Perfil | Por onde começar |
| --- | --- |
| Administrador (ADM) | **Dashboard**, **Configurações** e **Auditoria**. |
| Gestor de Frota | **Solicitações** e **Calendário** para operar os pedidos. **Veículos**, **Motoristas**, **Documentos**, **Abastecimentos**, **Manutenções** e **Fornecedores** para gerir a frota. |
| Solicitante | **Nova Solicitação** para abrir um pedido e **Minhas Solicitações** para acompanhar os pedidos da própria conta. |
| Motorista | Área do Motorista para acompanhar viagens atribuídas e abrir **Minhas Ordens** quando houver acesso a ordens SVO. |
| Atendente SVO | **Dashboard SVO**, **Nova Solicitação**, **Solicitações** e **Ordens de Coleta**. |

### Administrador

1. Abra **Configurações** para cadastrar ou editar contas. Confira o perfil
   antes de confirmar a alteração. Para suspender o acesso, use a ação de
   inativação disponível na lista de usuários.
2. Use **Auditoria** para consultar as atividades registradas. Revise os filtros
   antes de procurar uma ação específica.
3. Para operar solicitações ou consultar a frota, use os módulos correspondentes
   no menu administrativo. As ações disponíveis dependem do módulo e do registro.

### Gestor de Frota

1. Em **Solicitações**, abra o pedido pelo protocolo. Confira o trajeto, a data e a
   quantidade de passageiros antes de aprovar ou reprovar. Preencha a justificativa
   quando for solicitada.
2. Para agendar, confirme o período e selecione o veículo e o motorista disponíveis.
   Abra **Calendário** para conferir as reservas e acompanhar alterações. Depois
   da execução, abra a viagem concluída para revisar a quilometragem e as evidências
   antes de validar.
3. Em **Veículos** ou **Motoristas**, combine a busca com os filtros e abra a ficha
   para conferir o cadastro. Em Veículos, **Sem categoria** identifica classificação
   ausente. A situação cadastral aparece em um filtro próprio.
4. Em **Fornecedores**, use **Cadastrar fornecedor** para registrar uma locadora.
   No cadastro ou na edição de um veículo locado, selecione o fornecedor
   correspondente. Confira o vínculo na ficha do veículo.
5. Em **Abastecimentos**, use **Registrar abastecimento** e informe veículo, data,
   litragem e gasto. Preencha a quilometragem quando disponível e siga a tela
   para anexar o comprovante. Consulte o histórico e os indicadores pelo módulo.
6. Use **Documentos** para consultar vencimentos e histórico, **Manutenções** para
   acompanhar o estado da frota e **Relatórios** para consultar os dados consolidados.

### Solicitante

1. Abra **Nova Solicitação** e informe origem, destino, finalidade, data e horário
   da saída e quantidade de passageiros. Revise e envie.
2. Guarde o protocolo exibido e abra **Minhas Solicitações** para acompanhar a
   decisão, a alocação e o andamento. Use os filtros se a lista tiver muitos pedidos.
3. Se o pedido depender de correção ou se o horário mudar, informe o protocolo à
   equipe de frota para orientar a alteração conforme a situação do registro.

### Motorista

1. Abra uma viagem atribuída à sua conta e confira trajeto, horário e veículo.
2. Quando a ação estiver disponível, escolha **Iniciar viagem**. Informe a leitura
   inicial do odômetro e adicione a foto solicitada.
3. Ao concluir o trajeto, escolha **Finalizar viagem**, informe a leitura final e
   adicione a evidência pedida pela tela. Confira a confirmação e o status da viagem.
4. Para uma ordem SVO atribuída, abra **Minhas Ordens**, selecione a ordem e siga
   as ações que aparecerem para a etapa atual.

### Atendente SVO

1. Em **Nova Solicitação**, registre os dados do atendimento telefônico e guarde
   o protocolo. Em **Solicitações**, abra o atendimento e escolha **Realizar triagem**.
2. Salve o andamento se precisar continuar mais tarde. Na decisão final, confira
   os dados antes de confirmar SVO ou encaminhar ao IML. A confirmação SVO gera
   ordem de coleta. O encaminhamento ao IML encerra a triagem sem gerar essa ordem.
3. Abra **Ordens de Coleta** e selecione a ordem pendente para preparar o despacho.
   Confira a capacidade e os recursos disponíveis antes de confirmar a alocação.
   Acompanhe o status da ordem na listagem.

### Se algo não aparecer ou não salvar

| Situação | Como conferir |
| --- | --- |
| Login recusado | Confira o endereço do ambiente e o e-mail. Peça ao administrador para verificar o perfil e se a conta está ativa. |
| Uma ação não aparece | Confira se entrou com o perfil correto e se o registro está na etapa em que a ação é permitida. |
| A busca não encontra o registro | Limpe os filtros ou amplie o período antes de buscar pelo protocolo, placa ou nome. |
| Falha ao enviar | Leia a mensagem, corrija os campos indicados e confira a lista antes de reenviar se houver dúvida sobre a gravação. |
| Problema persiste | Informe à equipe responsável a tela, o horário, o protocolo e a mensagem exibida. Remova dados pessoais e senhas de capturas. |

## Desenvolvimento

Node.js ^22.13, ^24 ou >=26 e npm >=10 (CI usa Node 24). Na raiz:

```sh
npm ci
npm run dev
```

Frontend: http://127.0.0.1:5173; backend: http://127.0.0.1:3000. Mantenha as portas
livres. O processo backend recebe DATABASE_URL e JWT_SECRET (mínimo 32 bytes UTF-8);
server.ts carrega a configuração da raiz antes de importar a aplicação. Não use
credenciais do PostgreSQL como login da aplicação. Assistentes não acessam arquivos
de ambiente/credenciais existentes. Os testes usam somente fixtures explícitas.

O pool único desativa prepared statements (`prepare: false`) para compatibilidade com o pooler transacional do Supabase. Consultas continuam parametrizadas e transações são preservadas. Reinicie o backend após atualizar o código para recriar as conexões.

A conexão Supabase configura TLS automaticamente no backend. Basta `npm run dev`:
não é necessário arquivo `.crt`, `NODE_EXTRA_CA_CERTS` ou comando adicional no
PowerShell. A CA pública está incorporada ao código; certificado e hostname
continuam verificados. Se uma configuração anterior definiu `NODE_EXTRA_CA_CERTS`
com um caminho inexistente, remova essa variável do ambiente que inicia o Node.
`JWT_SECRET` com menos de 32 bytes é recusado no login; use um segredo com pelo
menos 32 bytes, diferente da senha do banco.
Depois de alterar o `.env`, encerre o processo com Ctrl+C e execute `npm run dev`
novamente para o backend carregar os novos valores.

Para aplicar migrations ao projeto Supabase vinculado, use `npm run db:migrate`.
Para conferir as migrations pendentes antes da aplicação, use
`npm run db:migrate -- --dry-run`. A CLI usa o histórico de migrations do
Supabase; o fluxo `db:test:prepare` continua destinado ao banco de testes.

## Organização atual

| Caminho | Responsabilidade |
| --- | --- |
| backend/src/modules/ | Operações atuais de auth, usuários, auditoria, dashboard, frota, documentos, abastecimentos e SVO |
| backend/src/database/ | Pool único, migrations, seeds e harness isolado |
| backend/src/security/ | JWT, sessão atual no banco e autorização por perfil efetivo |
| backend/src/shared/ | HTTP, erros/logger, contrato global puro e request ID |
| frontend/src/app/, layouts/, pages/, features/ | Entrada/rotas, apresentação e funcionalidades existentes |
| frontend/src/shared/api/, services/, types/ | Cliente comum, DTOs/bindings gerados, validação e estado remoto |
| docs/api/, docs/database/ | Contratos atuais e snapshot/metadados/DER gerados |
| tests/e2e/ | Fluxos com fixtures e capturas 390/768/1280 |

config/db.ts é apenas adaptador do pool único. Veículos é o piloto de validação
HTTP por schema; outros controllers mantêm validações/envelopes legados descritos
no [inventário](./docs/api/inventory.md). O frontend valida respostas antes de aplicar,
cancela leituras antigas e aguarda confirmação de escrita.

## Verificar do zero

Docker com engine Linux disponível; preparação e guardas em
[banco reproduzível](./docs/database/README.md). Não configure o harness com conexão remota.

```sh
npm ci
npm run db:test:start
npm run db:test:prepare
npm run db:docs:check
npm run api:check
npm run client:check
npm run lint
npm run typecheck
npm run test:db
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

O CI executa essa sequência com Chromium/dependências e banco exclusivo em runner
novo, sem segredos. Publica capturas em artefato do run por 14 dias; os caminhos
locais ficam em test-results/. Compilados backend/dist/ e frontend/dist/ são locais,
ignorados pelo Git. Preview do frontend não inclui proxy de API; publicação não
é definida por esse comando.

## Publicação no Netlify

O projeto mantém a base na raiz e o diretório do pacote Netlify em `frontend`.
O [netlify.toml](./netlify.toml) publica `frontend/dist` e reescreve somente caminhos
de telas. O [Netlify Server](./frontend/netlify/server/index.ts) usa Node 24 e
atende `/api` e `/api/*` pelo mesmo backend do desenvolvimento, sem o proxy do
Vite e sem carregar arquivos de ambiente. As Scheduled Functions do Netlify
ficam em `frontend/netlify/functions`: lembretes de viagem executam a cada minuto;
alertas de manutenção, diariamente às 12h UTC (9h em America/Maceio). O horário
do processamento civil continua sendo calculado pelo backend em America/Maceio.

`DATABASE_URL` e `JWT_SECRET` devem estar disponíveis no escopo Functions do
contexto publicado. O login usa a base PostgreSQL existente; o deploy não cria
contas nem aplica migrations. Para verificar o roteamento sem credenciais,
`POST /api/auth/login` com `{}` deve retornar `400 ENTRADA_INVALIDA` em JSON e
`GET /api/auth/sessao` sem token deve retornar `401 NAO_AUTENTICADO` em JSON.
Essas sondas não comprovam a conexão ao banco.

As Scheduled Functions só rodam automaticamente em deploy publicado; execução
manual pelo painel Netlify não comprova o cron. Configure `DATABASE_URL` no
escopo Functions e `MANUTENCAO_ALERTAS_ATIVOS=true` somente depois de validar
migration e autorização operacional. Sem essa flag, a função registra
`disabled` sem acessar o banco. `LEMBRETE_ANTECEDENCIA_MINUTOS` continua com
padrão provisório de 30 minutos, pendente de homologação; se
`LEMBRETE_INTERVALO_SEGUNDOS` for definido para o Netlify, deve ser `60` para
corresponder ao schedule. O gatilho agendado não possui URL pública nem precisa
de `CRON_SECRET`; a invocação manual é restrita pelo acesso ao painel Netlify.
O log do servidor registra somente o tipo de job, horários UTC/Maceió, resultado
e contadores agregados. A plataforma limita cada Scheduled Function a 30
segundos; a emissão de manutenção usa orçamento de processamento de 15 segundos.

## Preview na Vercel

[vercel.json](./vercel.json) fixa Vite na raiz do monorepo, instala pelo lockfile,
compila somente o workspace frontend e publica frontend/dist. Isso substitui o
preset Node que procurava um entrypoint na raiz e falhava. Rotas da SPA recebem
index.html; /api e /api/* ficam fora desse fallback, sem devolver HTML como JSON.
A configuração segue os overrides documentados pela
[Vercel](https://vercel.com/docs/project-configuration/vercel-json).

O frontend estático é acompanhado pela função [api/index.ts](./api/index.ts).
O rewrite de `/api/:path*` encaminha ao mesmo dispatcher node:http usado localmente,
sem abrir porta nem carregar arquivos de ambiente. O proxy do Vite continua
exclusivo do desenvolvimento. Configure `DATABASE_URL` e `JWT_SECRET` (32 bytes
UTF-8 ou mais) no ambiente correspondente da Vercel, somente no servidor; não use
prefixo `VITE_` para segredos. Não copie credenciais para o repositório.

Use Root Directory na raiz do repositório, preset Vite, Node 24.x, instalação
`npm ci`, build `npm run build --workspace frontend` e saída `frontend/dist`.
Overrides de produção só mudam após novo deploy. Não é necessário configurar
`NODE_EXTRA_CA_CERTS` em Preview ou Production; remova a variável antiga caso
exista. A CA pública do Supabase acompanha o código do backend, sem `includeFiles`
nem caminho `/var/task`; a conexão mantém validação da cadeia e do hostname. A CA foi
obtida do [download público do Supabase](https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt)
e expira em abril de 2031. Alterações de variáveis exigem novo deploy; trocar
`JWT_SECRET` invalida as sessões assinadas com o segredo anterior.

Com a função publicada,
`GET /api/auth/sessao` sem token deve responder 401 JSON `NAO_AUTENTICADO`;
`GET /api/auth/login` deve responder 405 JSON com `Allow: POST`. Um 404 textual
`The page could not be found` indica que a requisição não alcançou o backend.

Configuração inválida no bootstrap da função recebe 500 JSON genérico em português.
As pré-condições de segurança do banco continuam em [segurança](./docs/seguranca.md).
Esta correção não faz deploy nem comprova a configuração remota. Limites por
processo (inclusive login) não são globais entre instâncias serverless; upload em
disco local continua dependendo de hospedagem persistente própria, e não deve ser
considerado armazenamento durável na Vercel.

## Estado e limites

Esta seção registra o recorte técnico da refatoração #22. O manual acima
descreve as jornadas disponíveis na versão atual do sistema.

Login consulta public.usuario com bcrypt; JWT HS256/sub/exp, sessão atual sem cache
e listas de autorização preservadas. Somente token usa sessionStorage. Cinco eventos
existentes são gravados pela auditoria na transação do chamador; não é auditoria
avançada. Dashboard/auditoria visuais usam demonstração ou indisponibilidade explícita;
resumo SVO em memória identifica o recorte da sessão.

A baseline reproduz grants amplos/RLS desligada: não constitui configuração segura
para nova publicação. Data API/papel runtime remotos ainda exigem confirmação e
aprovação do responsável. Não aplicar a baseline em banco existente sem reconciliação.

Agenda/reservas, is_svo exclusivo, triagem/IML, novos estados, métricas, notificações,
revogação avançada, conversão de horários e reconciliação ADM/Gestor/RF40 ficam em
[pendências](./docs/reorganization/deferred.md). Não são gates de implementação
funcional desta refatoração.

## Colaboração e revisão

Leia [AGENTS](./AGENTS.md), [decisões](./docs/decisions.md),
[API](./docs/api/README.md), [permissões](./docs/permissoes.md),
[segurança](./docs/seguranca.md), [testes](./docs/testing.md) e
[checklist](./docs/review-checklist.md). Fluxo usual: main atualizada → branch da
tarefa → checks → PR para main → revisão/merge pelo responsável.

A iniciativa #22 usa excepcionalmente uma branch sequencial e o
[PR único #34](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/pull/34).
[Plano/mapa de commits](./docs/reorganization/plan.md),
[validação](./docs/reorganization/validation.md) e
[rollback separado de código/banco](./docs/reorganization/rollback.md) registram a entrega.
Sem merge ou deploy por agentes nesta iniciativa.
