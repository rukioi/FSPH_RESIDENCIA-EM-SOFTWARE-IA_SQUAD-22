# Anotações e comentários — SCRUM-196 / SCRUM-268 / RF48

## Comentários da solicitação de viagem — SCRUM-268

Comentários em `SOLICITACAO_VIAGEM` formam uma conversa compartilhada entre o
solicitante proprietário e ADM/GESTOR_FROTA: ambos podem ler todo o histórico e
responder no mesmo registro. O backend confirma a propriedade do solicitante e
o perfil efetivo da gestão a cada leitura e gravação. Somente nesses comentários
o DTO inclui o nome do autor retornado de `public.usuario`; não expõe email nem
permite informar autor no corpo. As demais anotações continuam retornando somente
`autorId`. A autoria e o instante são definidos pela sessão e pelo PostgreSQL.
Comentários são append-only, aparecem como texto simples e não alteram status,
decisão ou justificativa. A integração da interface está em
`frontend/src/features/solicitacoes/ComentariosCard.tsx`.

Essa visibilidade é específica aos comentários da solicitação de viagem. Os
demais vínculos continuam sujeitos à matriz original abaixo.

`POST /api/anotacoes` recebe JSON estrito `{tipoRegistro,registroId,texto}`.
Vínculos: SOLICITACAO_VIAGEM, SOLICITACAO_SVO, VIAGEM, ORDEM_SVO, VEICULO.
Autor e instante não são campos de entrada: vêm da sessão e do PostgreSQL.
Texto simples de 1–2.000 caracteres após trim; controles são rejeitados, exceto
tabulação/quebra de linha. Nenhuma nota muda decisão, status ou justificativa.

`GET /api/anotacoes?tipoRegistro=VIAGEM&registroId=123&page=1&limit=20` retorna
`{data: Anotacao[],meta:{page,limit,total}}`, ordenado por instante/ID DESC.
Cada item contém ID, vínculo, texto, autorId e criadoEm; `autorNome` só vem nos
comentários de solicitação de viagem. Não inclui CPF, email, token ou dados
médicos do registro. Página 1–1.000.000; limite 1–100.
Queries extras/duplicadas são rejeitadas. Vazio é o resultado real da consulta.

Mesma [matriz dos anexos](./anexos.md): gestão em seus domínios, atendente no SVO,
solicitante somente no pedido próprio e motorista na viagem/ordem atribuída.
Para solicitações de viagem, proprietário e gestão autorizada compartilham o
mesmo histórico de comentários.
Perfil atual é reconsultado; propriedade é validada no backend sob lock.
Sem sessão: 401; perfil fora do domínio: 403; inexistente/registro alheio: 404;
entrada inválida: 400. Limites/tipo do JSON usam os 413/415 compartilhados.

POST retorna 201 após commit de nota + auditoria. Falha reverte ambos, sem nota
parcial. Repetir um POST confirmado acrescenta outra nota; não há deduplicação
heurística nem retry automático. Não existem PATCH/DELETE; histórico append-only.
Auditoria contém somente `Registrou anotação ID …`, nunca o texto da nota.

O texto é armazenado e servido como **dado JSON**, não HTML. O consumidor deve
renderizá-lo como texto (React/textContent), nunca innerHTML, e orientar uso mínimo
de dados pessoais/clínicos. Isso não pressupõe sanitização de conteúdo clínico
livre pelo servidor. Frontend permanece com Gustavo.

Provas: `backend/tests/integration/anotacoes-s9.test.ts`, testes HTTP→API→PG
reais, cinco vínculos, separação entre registros/atores, limite/controles,
texto com caracteres HTML, persistência, paginação, reenvio e falha transacional.
