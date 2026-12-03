# SCRUM-292 — Homologação de Fornecedores

A entrega da Sprint 11 se apoia nos PRs [#118 — modelo](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/pull/118), [#119 — API](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/pull/119) e [#120 — interface](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/pull/120). A interface entrou na `main` no commit `65e439c`. As validações locais usam Node 24 e PostgreSQL Docker isolado. Os registros das capturas são exclusivamente fixtures de teste.

## Matriz de cenários

| Recorte | Cenários | Evidência |
| --- | --- | --- |
| Modelo e retorno | Criação limpa, upgrade com dados legados, FK, regra de `LOCADO`, CNPJ canônico único, RLS e retorno protegido com dados existentes | `backend/tests/database/fornecedor-locacao.test.ts` e `npm run db:test:upgrade` |
| Catálogo e autorização | Criação concorrente com CNPJ duplicado, CNPJ inválido, pesquisa, filtros, paginação, sessão ausente e acesso negado ao Atendente SVO | `backend/tests/integration/fornecedores.test.ts` |
| Situação e veículos | Conflito de edição sem gravação parcial, fornecedor inativo recusa vínculo novo, reativação permite o vínculo, histórico preservado, veículo próprio limpa a associação | `backend/tests/integration/fornecedores.test.ts`, `backend/tests/integration/veiculos-contract.test.ts` e `tests/e2e/fornecedores.spec.ts` |
| Interface ADM e Gestor | Menu, rota, recarga, busca combinada, resultado vazio, erro com nova tentativa, cadastro alfanumérico, edição, detalhe, contagem e acesso restrito | `tests/e2e/fornecedores.spec.ts` |
| Regressão e layout | Cadastro e edição de veículos, fornecedor legado em texto, seleção de locadora, foco inicial e retorno de foco, menu móvel e ausência de rolagem horizontal em 390, 768 e 1280 px | `tests/e2e/fornecedores.spec.ts`, `tests/e2e/veiculos.spec.ts` e [capturas do PR #120](https://github.com/rukioi/FSPH_RESIDENCIA-EM-SOFTWARE-IA_SQUAD-22/actions/runs/47176436705/artifacts/15760904738) |

A organização de campos e ações usa os protótipos como referência de fluxo. A renderização usa o menu, as cores, a tipografia, o seletor e os estilos de botão do projeto. Em telas estreitas, a listagem usa cartões para preservar leitura e ações sem rolagem horizontal da página.

## Banco compartilhado e publicação

Em 03/12/2026, o responsável autorizou a aplicação da migration `20261203170004` e o cadastro das duas locadoras identificadas em documentos públicos. O Supabase exigiu criar a chave estrangeira antes de revogar os privilégios do papel `postgres`. A tentativa inicial foi revertida por completo. A segunda execução preservou o DDL e as permissões finais, registrou a versão no histórico e validou RLS, as constraints de veículo e o acesso de leitura, criação e edição do backend. O catálogo foi preenchido com dois registros reais identificados por CNPJ, sem substituir registros preexistentes. A carga ficou registrada na evidência da homologação.

Os oito veículos identificados no Anexo A do DVP permanecem com o vínculo cadastral anterior. O DVP descreve uma referência preliminar, e as fontes públicas consultadas confirmam a identidade das empresas sem comprovar a vigência da associação de cada placa. A operação no banco compartilhado não alterou veículos, contas de teste nem registros de outros módulos.

Na [prévia do Netlify](https://deploy-preview-120--fshp.netlify.app), as contas de teste de ADM e Gestor autenticaram, receberam HTTP 200 no catálogo e abriram a tela com os dois fornecedores no navegador. A [publicação principal](https://fshp.netlify.app) respondeu HTTP 404 com `NAO_ENCONTRADO` para `GET /api/fornecedores`, enquanto `GET /api/auth/sessao` respondeu HTTP 401 sem sessão. A homologação da prévia foi confirmada. A publicação principal permanece pendente de atualização e nova validação.
