import { transicaoOperacaoManutencao, transicaoSchemaManutencao } from './manutencoes-contract-transition.js';
import { dataHoraInstitucionalSchema } from '../backend/src/modules/solicitacoes/solicitacoes.datas.js';
import { respostaDisponibilidade } from '../backend/src/modules/solicitacoes/solicitacoes.schemas.js';
import { indicadoresAbastecimentos, indicadoresAbastecimentosAntesDeConsumo, notasListagemAbastecimentos, parametrosAbastecimentos, abastecimentosSchemas, notaIndicadoresAbastecimentos, notaIndicadoresAntesDeConsumo } from '../backend/src/modules/abastecimentos/abastecimentos.schemas.js';
import { dashboardConsolidadoAntesDeAbastecimentos, dashboardConsolidadoAntesDeCadastroAusente, dashboardConsolidadoAntesDeCandidatos, dashboardConsolidadoAntesDeCobertura, dashboardConsolidadoAntesDeConsumo, dashboardConsolidadoAntesDeSeriesAbastecimentos, dashboardConsolidadoAntesPeriodoSvo, dashboardConsolidadoAntesRf46, dashboardConsolidadoSchemas, notaDashboardAntesDeAbastecimentos, notaDashboardAntesDeCandidatos, notaDashboardAntesDeConsumo, notaDashboardAntesPeriodoSvo, notaDashboardAntesRf46, notaDashboardConsolidado } from '../backend/src/modules/dashboard/dashboard.consolidado.schemas.js';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stringify, parse } from 'yaml';
import { openapi } from '../backend/src/shared/contract/openapi.js';
import { operations, possuiValidacaoRuntime } from '../backend/src/shared/contract/registry.js';
import {z} from 'zod';
import {parametrosPeriodoDashboard,notasDashboardPeriodo} from '../backend/src/modules/dashboard/dashboard.indicadores.schemas.js';

export const root = fileURLToPath(new URL('../',import.meta.url));
/** Serializa o contrato em ordem estável, sem data de geração ou informação do ambiente. */
export const specification = () => stringify(openapi(), { lineWidth: 0 });
/** Deriva a tabela de cobertura e limites dos mesmos descritores usados no dispatcher. */
export const inventory = () => '# Inventário da API atual — #32\n\nGerado por api:generate; não editar manualmente. ' + operations.length + ' operações.\n\n' +
  '| Método | Caminho | Perfis | Entrada | Sucesso | Erros | Runtime | Observações |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n' +
  operations.map(o=>`| ${o.method.toUpperCase()} | ${o.path} | ${o.perfis.join(', ') || 'pública'} | ${o.body ?? 'sem corpo'} | ${o.status} ${o.response} | ${[...o.errors,405].join(', ')} | ${o.modulo === 'veiculos' ? 'piloto' : possuiValidacaoRuntime(o) ? 'validado' : 'legado'} | ${o.notes} |`).join('\n')+'\n\nCaminho desconhecido: 404 comum. Método não permitido: 405 + Allow, antes de auth. Todas as respostas recebem X-Request-Id. As exceções fechadas estão em [legacy-manifest.json](./legacy-manifest.json). Schemas legados documentam o transporte; não substituem os validadores existentes.\n';

/** Valida cobertura fechada: toda operação legada precisa de exceção explícita e toda família de rotas de contribuição. */
export function checkCoverage(manifest: { operations: {method:string;path:string;reason:string}[] }) {
  const keys = operations.map(o=>o.method.toUpperCase()+' '+o.path);
  if (new Set(keys).size !== keys.length) throw new Error('Operação duplicada no contrato.');
  const expected = operations.filter(o=>!possuiValidacaoRuntime(o)).map(o=>o.method.toUpperCase()+' '+o.path).sort();
  const actual = manifest.operations.map(o=>o.method+' '+o.path).sort();
  if (JSON.stringify(expected) !== JSON.stringify(actual) || manifest.operations.some(o=>!o.reason.trim())) throw new Error('Manifesto legado fora da lista fechada. Nova rota exige contrato e adaptação explícita.');
  const modules = readdirSync(resolve(root,'backend/src/modules'),{withFileTypes:true}).filter(d=>d.isDirectory() && readdirSync(resolve(root,'backend/src/modules',d.name)).some(f=>f.endsWith('.routes.ts'))).map(d=>d.name).sort();
  if (JSON.stringify([...new Set(operations.map(o=>o.modulo))].sort()) !== JSON.stringify(modules)) throw new Error('Família de rotas sem contrato.');
}

type Document = ReturnType<typeof openapi>;
// Transições RF40/SCRUM-180 aprovadas: hashes dos schemas completos anteriores e atual.
// Qualquer mudança adicional em campos, descrição ou obrigatoriedade continua rejeitada.
const fingerprint = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
// SCRUM-290: ID opcional do fornecedor, variante LOCADO por ID e 404 no cadastro.
// Os pares fechados mantêm protegidos os campos, perfis e erros fora dessa transição.
const transicaoFornecedores: Record<string, readonly [string, string]> = {
  CriarVeiculo: ['b3ef2c2f7b8446f777da37bf4ec030d216185aa8e71beaa2a3e677d937cdbd31', 'b5b6adda9e4246638c2fb322a86a785bbe73b519915565d4e407d4cc023a8476'],
  EditarVeiculo: ['a1878e2948286cb58b9fca2a42c2f0fdb31adb90864617df3d984c66213b52b1', '7ded9ccc1fe8b5fcec8bf6e9472be9a16cee8e3701c5e50de737026d0cfefb86'],
  'post /api/veiculos': ['c4286e4d535b7f5ef87461ca9d8ac66e771284047ce916b03b2947fcfef49da6', '6727956e4de7571a8edb1f7a4a56872ea67df63e21dc78ffabdc573b3a3ae9bc'],
};
function correspondeTransicaoFornecedores(chave: string, antes: unknown, depois: unknown) {
  const par = transicaoFornecedores[chave];
  return par && depois && fingerprint(antes) === par[0] && fingerprint(depois) === par[1];
}
// SCRUM-268: torna explícitos os comentários compartilhados da solicitação e a autoria nominal.
function correspondeTransicaoAnotacoes(chave: string, antes: unknown, depois: unknown) {
  const rota = chave === 'post /api/anotacoes' || chave === 'get /api/anotacoes';
  if (!rota || !antes || !depois) return false;
  const anterior = structuredClone(antes) as { description?: string };
  const candidato = structuredClone(depois) as { description?: string };
  const esperado = chave.startsWith('post ')
    ? 'RF48/SCRUM-268: texto simples de 1–2000 caracteres, vínculo único autorizado, autoria/instante do servidor e auditoria atômica. Comentários de SOLICITACAO_VIAGEM são compartilhados entre solicitante proprietário e ADM/GESTOR_FROTA; demais vínculos seguem sua matriz. Retorna nome do autor, sem email; não altera decisão/status e não tem edição/exclusão.'
    : 'Somente registro autorizado, mesma matriz dos anexos; comentários de SOLICITACAO_VIAGEM são compartilhados entre solicitante proprietário e ADM/GESTOR_FROTA. Retorna nome do autor, sem email. Query estrita; total e página consistentes.';
  if (candidato.description !== esperado || typeof anterior.description !== 'string') return false;
  candidato.description = anterior.description;
  return JSON.stringify(anterior) === JSON.stringify(candidato);
}
function correspondeTransicaoSchemaAnotacao(nome: string, antes: unknown, depois: unknown) {
  if (!['Anotacao', 'RespostaAnotacao', 'ListaAnotacoes'].includes(nome) || !antes || !depois) return false;
  type ObjetoSchema = { properties?: Record<string, ObjetoSchema>; items?: ObjetoSchema; required?: string[]; type?: string; minLength?: number; maxLength?: number };
  const anterior = structuredClone(antes) as ObjetoSchema;
  const candidato = structuredClone(depois) as ObjetoSchema;
  const alvo = (raiz: ObjetoSchema): ObjetoSchema | undefined => nome === 'Anotacao' ? raiz
    : nome === 'RespostaAnotacao' ? raiz.properties?.data
      : raiz.properties?.data?.items;
  const autorNome = alvo(candidato)?.properties?.autorNome;
  if (JSON.stringify(autorNome) !== JSON.stringify({ type: 'string', minLength: 1, maxLength: 150 }) ||
      alvo(candidato)?.required?.includes('autorNome')) return false;
  delete alvo(candidato)?.properties?.autorNome;
  return JSON.stringify(anterior) === JSON.stringify(candidato);
}
const rf40Schemas: Record<string, { anteriores: string[]; atual: string }> = {
  CriarAbastecimento: { anteriores: ['075c4c1853c922b920b2b1d38958556cdbec6f025cafd38d62a4c3ee5a58ec46', '03e5d864d0513be5f3fe38e4f9049a3c112cc4869402f230382b16a3d8aa4b50', '41b4b90e4dd4d5072dcdc62ca568be00cb6a977c3c3fafe957e94261539c328e'], atual: '1e19a4495b0ccab17c2c1b7cfb051e01dd0518b6249d3f2c8e1e60082a7762ff' },
  DetalheAbastecimento: { anteriores: ['42a9b677f22e39773f7e1e58f23d514702f2151f3a05a8a05a88dbdf42394621'], atual: 'c440b93f68c533d5c450a4d38adfbd125087a03d42c8e3483d34a013106ef7b8' },
  RespostaDetalheAbastecimento: { anteriores: ['bd83c01df4fee3e9a41cb3c61075958def5bb7656afaafccf5eb68cfd0b8e7ca'], atual: '028b79cb2198584c3d2494575eaebbda11133669825df682cc12b8c7b07463d6' },
  ListaAbastecimentos: { anteriores: ['17780e0cdf302b7feb43c471aa35dc89c704781592fc7a858823f680db75a946'], atual: '713e3d26bd0650cacd58e7554b9c3d7851dc483df2db1c4a8484f0e93f78ca47' },
  HistoricoAbastecimentos: { anteriores: ['2758259ac82335eb9754e0df22ef59749d1a56e13a94952d87a8e15ff944f25d'], atual: '496247921f77981c5543d4c5e8c780b253bc1cd8d5bfcc8eb2807aaaf9bd5d20' },
};
type Schema = Document['components']['schemas'][string];
const objetoSchema = (valor: unknown): Schema | undefined =>
  valor && typeof valor === 'object' && !Array.isArray(valor) ? valor as Schema : undefined;
const semDialect = (schema: z.ZodType) => {
  const { $schema, ...json } = z.toJSONSchema(schema, { io: 'input' });
  void $schema;
  return json;
};

/** Confere apenas as transições de esquema introduzidas pelos fluxos de motorista e agenda. */
function transicaoMotoristasAgenda(nome: string, anterior: Schema, atual: Schema): boolean {
  const esperado = structuredClone(anterior);
  const data = objetoSchema(esperado.properties?.data);
  const motorista = nome === 'Motorista' ? esperado
    : nome === 'Motoristas' ? objetoSchema(data?.items)
    : nome === 'RespostaMotorista' ? data : undefined;
  if (motorista?.properties && !Object.hasOwn(motorista.properties, 'email') &&
    motorista.description === 'CPF/telefone ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.') {
    motorista.properties.email = semDialect(z.string().nullable());
    motorista.description = 'CPF/telefone/e-mail ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.';
  } else if (nome === 'CriarMotorista' && esperado.properties && !Object.hasOwn(esperado.properties, 'email') &&
    esperado.description === 'Legado não aplicado como validador HTTP: controller valida data de calendário, dígitos CPF/telefone, normaliza CPF/telefone e trim da CNH; não há validação uniforme de campos extras.') {
    esperado.properties.email = semDialect(z.string().email().nullish());
    esperado.description = 'Legado não aplicado como validador HTTP: controller valida data de calendário, dígitos CPF/telefone, normaliza CPF/telefone e trim da CNH; e-mail opcional vincula um usuário MOTORISTA existente.';
  } else if (nome === 'EditarMotorista' && esperado.properties && !Object.hasOwn(esperado.properties, 'email') && !esperado.required?.includes('email')) {
    // Mantém a forma publicada para consumidores tipados; PUT/PATCH não usam o valor.
    esperado.properties.email = semDialect(z.string().email().nullish());
  } else if ((nome === 'ConsultarAgendaViagem' || nome === 'ConsultarDisponibilidadeViagem') && esperado.properties &&
    ['inicio', 'fim'].every(campo => fingerprint(esperado.properties?.[campo]) === fingerprint(semDialect(dataHoraInstitucionalSchema)))) {
    const campo = semDialect(z.union([dataHoraInstitucionalSchema, z.iso.datetime({ offset: true })]));
    esperado.properties.inicio = campo;
    esperado.properties.fim = campo;
  } else if (nome === 'RespostaDisponibilidadeViagem' && fingerprint(anterior) === fingerprint(semDialect(respostaDisponibilidade))) {
    // O OpenAPI anterior descrevia a entrada do normalizador. A API sempre emite strings.
    const recursos = data?.properties;
    const motorista = objetoSchema(objetoSchema(recursos?.motoristas)?.items)?.properties;
    const veiculo = objetoSchema(objetoSchema(recursos?.veiculos)?.items)?.properties;
    const idMotorista = objetoSchema(motorista?.id)?.anyOf?.[0];
    const idVeiculo = objetoSchema(veiculo?.id)?.anyOf?.[0];
    if (!motorista || !veiculo || !idMotorista || !idVeiculo) return false;
    motorista.id = idMotorista;
    motorista.nome = { type: 'string' };
    veiculo.id = idVeiculo;
    veiculo.placa = { type: 'string' };
    veiculo.modelo = { type: 'string' };
  } else {
    return false;
  }
  return fingerprint(esperado) === fingerprint(atual);
}

/** Gate conservador: qualquer alteração de contrato existente exige migração explícita; permite somente componentes e operações adicionais. */
export function checkCompatibility(previous: Document, current: Document) {
  for (const [path,methods] of Object.entries(previous.paths)) for (const [method,definition] of Object.entries(methods)) {
    let candidate = structuredClone(current.paths[path]?.[method]) as {responses?: Record<string,unknown>} | undefined;
    transicaoOperacaoManutencao(method + ' ' + path, definition, candidate);
    const old = definition as {responses?: Record<string,unknown>};
    // Sprint 8: somente operacoes existentes e a troca exata do padrao do parametro id.
    const viagensAssinadas = new Set([
      'patch /api/viagens/{id}/encerrar','get /api/viagens/{id}/evidencias',
      'get /api/viagens/evidencias/{id}','get /api/viagens/{id}',
      'get /api/viagens/{id}/historico','patch /api/viagens/{id}/corrigir-quilometragem',
      'get /api/viagens/{id}/correcoes','patch /api/viagens/{id}/validar',
      'patch /api/viagens/{id}/iniciar','patch /api/viagens/{id}/concluir',
    ]);
    if (candidate && viagensAssinadas.has(method+' '+path)) {
      type Parameter = {name?:string; in?:string; schema?:{pattern?:string}};
      const before = (definition as {parameters?:Parameter[]}).parameters;
      const after = (candidate as {parameters?:Parameter[]}).parameters;
      if (before && after && before.length === after.length) {
        for (let i=0;i<before.length;i++) {
          const a=before[i], b=after[i];
          if(a.name!=='id' || a.in!=='path' || a.schema?.pattern!=='^[0-9]+$' || b.schema?.pattern!=='^-?[0-9]+$') continue;
          const expected=structuredClone(a); expected.schema!.pattern='^-?[0-9]+$';
          if(JSON.stringify(expected)===JSON.stringify(b))after[i]=a;
        }
      }
    }
    // Somente a resposta 409 comum na operacao de abastecimento.
    if (path==='/api/abastecimentos' && method==='post' && !old.responses?.[409] && candidate?.responses?.[409]) {
      const expected={...(old.responses?.[500] as object),description:'Falha atual HTTP 409'};
      if(JSON.stringify(candidate.responses[409])===JSON.stringify(expected))delete candidate.responses[409];
    }
    // SCRUM-195 autoriza somente substituir o painel vazio por estas visões tipadas.
    if(path==='/api/dashboard'&&method==='get'&&candidate){
      const previous=definition as {responses:Record<string,{content?:{'application/json'?:{schema?:{$ref?:string}}}}>};
      if(previous.responses[200]?.content?.['application/json']?.schema?.$ref==='#/components/schemas/Dashboard'){
        const expected={...structuredClone(definition as Record<string,unknown>),description:notaDashboardConsolidado,
          'x-perfis':['ADM','GESTOR_FROTA','ATENDENTE_SVO'],'x-runtime-validation':true,
          parameters:parametrosPeriodoDashboard.map(q=>({name:q.name,in:'query',required:q.required,schema:z.toJSONSchema(q.schema)})),
          responses:structuredClone(previous.responses)};
        expected.responses[200].content!['application/json']!.schema!.$ref='#/components/schemas/DashboardConsolidado';
        expected.responses[400]={...expected.responses[500],description:'Falha atual HTTP 400'} as typeof expected.responses[string];
        const {$schema:dialect,...shape}=z.toJSONSchema(dashboardConsolidadoSchemas.DashboardConsolidado,{io:'input'});void dialect;
        if(JSON.stringify(current.components.schemas.DashboardConsolidado)!==JSON.stringify(shape))throw new Error('Dashboard consolidado fora do contrato aprovado.');
        // Ordem de chaves não tem semântica contratual; preserve a ordem do documento derivado.
        if(JSON.stringify({...candidate,responses:undefined})===JSON.stringify({...expected,responses:undefined})
          &&Object.keys(expected.responses).length===Object.keys(candidate.responses??{}).length
          &&Object.entries(expected.responses).every(([key,value])=>JSON.stringify(candidate!.responses?.[key])===JSON.stringify(value)))candidate=structuredClone(old);
      }
    }
    // 3df6522: a leitura dos indicadores agregados também é usada pelo dashboard ADM.
    if (path === '/api/svo/dashboard' && method === 'get' && candidate) {
      const anterior = definition as { 'x-perfis'?: string[] };
      const atual = candidate as typeof anterior;
      if (JSON.stringify(anterior['x-perfis']) === '["ATENDENTE_SVO"]' &&
          JSON.stringify(atual['x-perfis']) === '["ADM","ATENDENTE_SVO"]') {
        atual['x-perfis'] = anterior['x-perfis'];
      }
    }
    // SCRUM-195: reconhece as descrições anteriores da operação raiz do dashboard.
    if (path === '/api/dashboard' && method === 'get' && candidate) {
      const anterior = definition as { description?: string };
      const atual = candidate as { description?: string };
      if (([notaDashboardAntesDeAbastecimentos, notaDashboardAntesRf46, notaDashboardAntesDeConsumo, notaDashboardAntesPeriodoSvo, notaDashboardAntesDeCandidatos].includes(anterior.description ?? '')) && atual.description === notaDashboardConsolidado) {
        atual.description = anterior.description;
      }
    }
    // SCRUM-193 reconhece apenas a resposta de conflito de histórico de CNH.
    if (path === '/api/motoristas/{id}' && method === 'delete' && !old.responses?.[409] && candidate?.responses?.[409]) {
      const esperado = { ...(old.responses?.[500] as object), description: 'Falha atual HTTP 409' };
      if (JSON.stringify(candidate.responses[409]) === JSON.stringify(esperado)) delete candidate.responses[409];
    }
    if (path === '/api/abastecimentos/indicadores' && method === 'get' && candidate) {
      const anterior = definition as { description?: string };
      const atual = candidate as { description?: string };
      if (anterior.description === notaIndicadoresAntesDeConsumo && atual.description === notaIndicadoresAbastecimentos) {
        atual.description = anterior.description;
      }
    }
    // Migração autorizada dos 4xx: somente a troca exata do envelope legado pelo comum.
    // Status, headers, descrições, sucessos e componentes continuam protegidos pelo gate.
    for (const [status, previousResponse] of Object.entries(old.responses ?? {})) {
      if (Number(status) < 400 || Number(status) >= 500) continue;
      const before = previousResponse as {content?: {'application/json'?: {schema?: {$ref?: string}}}};
      const ref = before.content?.['application/json']?.schema?.$ref;
      if (!ref || !['ErroSvo','ErroOperacionalSvo','ErroUsuario','ErroString'].some(name => ref === '#/components/schemas/' + name)) continue;
      const expected = structuredClone(before);
      expected.content!['application/json']!.schema = {$ref:'#/components/schemas/Erro'};
      if (JSON.stringify(candidate?.responses?.[status]) === JSON.stringify(expected)) candidate!.responses![status] = previousResponse;
    }
    // Migração explícita #30: somente o novo erro 404 comum deste POST.
    if (path === '/api/abastecimentos' && method === 'post' && !old.responses?.[404] && candidate?.responses?.[404]) {
      const expected = { ...(old.responses?.[500] as object), description:'Falha atual HTTP 404' };
      if (JSON.stringify(candidate.responses[404]) === JSON.stringify(expected)) delete candidate.responses[404];
    }
    if (path === '/api/abastecimentos/{id}/comprovante' && method === 'get' && candidate) {
      const before = definition as {description?:string;responses?:Record<string,{content?:Record<string,unknown>}>};
      const after = candidate as typeof before;
      if (before.description === 'Imagem JPEG ou PNG como bytes; acesso autenticado.'
        && after.description === 'PDF/JPEG/PNG privados: último anexo compartilhado, com fallback do comprovante legado. Acesso autenticado.') {
        after.description = before.description;
      }
      const content = after.responses?.[200]?.content;
      if (!before.responses?.[200]?.content?.['application/pdf'] && content
        && JSON.stringify(content['application/pdf']) === JSON.stringify({schema:{type:'string',format:'binary'}})) {
        delete content['application/pdf'];
      }
    }
    if(path==='/api/abastecimentos' && method==='get' && candidate) {
      type Operation = {description?:string;parameters?:unknown[];'x-runtime-validation'?:boolean;
        requestBody?:{content?:{'application/json'?:{schema?:{$ref?:string}}}};
        responses?:Record<string,{content?:{'application/json'?:{schema?:{$ref?:string}}}}>};
      const before=definition as Operation,after=candidate as Operation;
      const status=method==='get' ? 200 : 201;
      const previousRef='#/components/schemas/'+(method==='get'?'Abastecimentos':'RespostaAbastecimento');
      const replacement='#/components/schemas/ListaAbastecimentos';
      const response=after.responses?.[status]?.content?.['application/json']?.schema;
      if(before.responses?.[status]?.content?.['application/json']?.schema?.$ref===previousRef && response?.$ref===replacement) {
        const {$schema: dialect, ...shape}=z.toJSONSchema(abastecimentosSchemas.ListaAbastecimentos,{io:'input'}); void dialect;
        if(JSON.stringify(current.components.schemas.ListaAbastecimentos)!==JSON.stringify(shape)) throw new Error('Listagem fora do contrato aditivo aprovado.');
        response.$ref=previousRef;
        if(before['x-runtime-validation']===false && after['x-runtime-validation']===true) after['x-runtime-validation']=false;
        const notes=notasListagemAbastecimentos;
        if(before.description==='Formato atual preservado; query params não declarados são ignorados.' && after.description===notes)after.description=before.description;
        const parameters=parametrosAbastecimentos.map(q=>({name:q.name,in:'query',required:q.required,schema:z.toJSONSchema(q.schema)}));
        if(method==='get'&&JSON.stringify(before.parameters)==='[]'&&JSON.stringify(after.parameters)===JSON.stringify(parameters))after.parameters=[];
        for(const code of method==='get'?[400,404]:[409]) {
          const expected={...(before.responses?.[500] as object),description:'Falha atual HTTP '+code};
          if(!before.responses?.[code]&&JSON.stringify(after.responses?.[code])===JSON.stringify(expected))delete after.responses![code];
        }
      }
    }
    // SCRUM-164: transição fechada dos dois GETs para DTOs novos; componentes antigos permanecem imutáveis.
    // Não autoriza alteração de perfis, security, headers, outros erros ou remoção de campos legados.
    const dashboard = path==='/api/dashboard/gestor' ? ['DashboardGestor','DashboardGestorIndicadores']
      : path==='/api/dashboard/graficos' ? ['Graficos','GraficosPeriodo'] : undefined;
    if(method==='get' && dashboard && candidate){
      const before=definition as {parameters?:unknown[];description?:string;responses?:Record<string,{content?:{'application/json'?:{schema?:{$ref?:string}}}}>};
      const after=candidate as typeof before;
      const oldRef=before.responses?.[200]?.content?.['application/json']?.schema?.$ref;
      const newSchema=after.responses?.[200]?.content?.['application/json']?.schema;
      if(oldRef==='#/components/schemas/'+dashboard[0] && newSchema?.$ref==='#/components/schemas/'+dashboard[1]){
        const legacy=current.components.schemas[dashboard[0]];
        const replacement=current.components.schemas[dashboard[1]];
        const oldData=legacy?.properties?.data;
        const newData=replacement?.properties?.data;
        if(!oldData||typeof oldData!=='object'||!newData||typeof newData!=='object'||!oldData.properties||!newData.properties||newData.type!=='object')throw new Error('Dashboard sem formato legado.');
        for(const name of oldData.required??[]){
          if(!newData.required?.includes(name))throw new Error('Campo legado deixou de ser obrigatório: '+name);
        }
        for(const [name,shape] of Object.entries(oldData.properties)){
          const actual=newData.properties[name];
          if(dashboard[0]==='DashboardGestor'&&name==='motoristasDisponiveis'){
            const {$schema:dialect,...expected}=z.toJSONSchema(z.number().int().nonnegative().nullable());void dialect;
            if(JSON.stringify(actual)!==JSON.stringify(expected))throw new Error('Disponibilidade fora da evolução aprovada.');
          }else if(JSON.stringify(actual)!==JSON.stringify(shape))throw new Error('Campo legado alterado no dashboard: '+name);
        }
        const runtime=candidate as Record<string,unknown>;
        if(runtime['x-runtime-validation']===true&&(definition as Record<string,unknown>)['x-runtime-validation']===false)runtime['x-runtime-validation']=false;
        newSchema.$ref=oldRef;
        const expected=parametrosPeriodoDashboard.map(q=>({name:q.name,in:'query',required:q.required,schema:z.toJSONSchema(q.schema)}));
        if(JSON.stringify(before.parameters)===JSON.stringify([]) && JSON.stringify(after.parameters)===JSON.stringify(expected))after.parameters=[];
        if(after.description===notasDashboardPeriodo)after.description=before.description;
        const error400={...(before.responses?.[500] as object),description:'Falha atual HTTP 400'};
        if(!before.responses?.[400] && JSON.stringify(after.responses?.[400])===JSON.stringify(error400))delete after.responses![400];
      }
    }
    // SCRUM-145/148: exceção para descrição documental desta rota, com texto antigo e novo exatos.
    // Demais atributos (security, x-perfis, parâmetros, respostas e erros) seguem protegidos.
    if (path === '/api/svo/ordens-coleta/minhas' && method === 'get' && candidate) {
      const anterior = (definition as {description?:string}).description;
      const nova = (candidate as {description?:string}).description;
      if (anterior === 'Somente ordens vinculadas a motorista.usuario_id da sessão; sem dados médicos/pessoais do solicitante.' &&
          nova === 'Somente ordens vinculadas a motorista.usuario_id da sessão; até 100 ordens por id DESC, sem paginação nem parâmetros de consulta; a lista pode estar truncada; sem dados médicos/pessoais do solicitante.') {
        (candidate as {description?:string}).description = anterior;
      }
    }
    // SCRUM-260: ampliação aprovada de perfis para criação institucional em nome próprio.
    if (path === '/api/solicitacoes-viagem' && method === 'post' && candidate) {
      const before = definition as { 'x-perfis'?: string[] };
      const after = candidate as typeof before;
      if (JSON.stringify(before['x-perfis']) === '["SOLICITANTE_INTERNO"]'
        && JSON.stringify(after['x-perfis']) === '["SOLICITANTE_INTERNO","GESTOR_FROTA","ADM"]') {
        after['x-perfis'] = before['x-perfis'];
      }
    }
    // SCRUM-232: refletir somente o limite 100 já imposto pela API.
    if (candidate && method === 'get' && ['/api/manutencoes', '/api/manutencoes/{id}/historico', '/api/veiculos/{id}/manutencoes'].includes(path)) {
      type Param = { name?: string; in?: string; required?: boolean; schema?: { pattern?: string } };
      const anterior = (definition as { parameters?: Param[] }).parameters?.find(p => p.in === 'query' && p.name === 'limit');
      const atual = (candidate as { parameters?: Param[] }).parameters;
      if (anterior?.required === false && anterior.schema?.pattern === '^[1-9][0-9]*$' && atual) {
        const esperado = { ...anterior, schema: { ...anterior.schema, pattern: '^(?:[1-9][0-9]?|100)$' } };
        const index = atual.findIndex(p => JSON.stringify(p) === JSON.stringify(esperado));
        if (index >= 0) atual[index] = anterior;
      }
    }
    // SCRUM-206: documenta somente o 404 já retornado ao vincular uma conta ausente.
    if (path === '/api/motoristas' && method === 'post' && candidate) {
      const before = (definition as { responses: Record<string, object> }).responses;
      const after = (candidate as { responses: Record<string, object> }).responses;
      const esperado = { ...before[500], description: 'Falha atual HTTP 404' };
      if (!before[404] && before[500] && JSON.stringify(after[404]) === JSON.stringify(esperado)) {
        delete after[404];
      }
    }
    // SCRUM-206: transicao aprovada dos erros indevidos nas duas rotas literais.
    if (candidate && method === 'post' && ['/api/notificacoes/ler-todas', '/api/notificacoes/sincronizar'].includes(path)) {
      const before = (definition as { responses: Record<string, object> }).responses;
      const after = (candidate as { responses: Record<string, object> }).responses;
      if (before[500] && before[400] && before[404]
          && !Object.hasOwn(after, '400') && !Object.hasOwn(after, '404')
          && JSON.stringify(before[400]) === JSON.stringify({ ...before[500], description: 'Falha atual HTTP 400' })
          && JSON.stringify(before[404]) === JSON.stringify({ ...before[500], description: 'Falha atual HTTP 404' })) {
        after[400] = before[400];
        after[404] = before[404];
      }
    }
    if (!correspondeTransicaoFornecedores(method + ' ' + path, definition, candidate) &&
        !correspondeTransicaoAnotacoes(method + ' ' + path, definition, candidate) &&
        JSON.stringify(definition) !== JSON.stringify(candidate)) throw new Error(`Contrato existente alterado: ${method.toUpperCase()} ${path}. Planeje compatibilidade explicitamente.`);
  }
  const grupoMotoristaS12 = z.enum(['SVO', 'ADMINISTRATIVO', 'AMBOS']);
  for (const [name,schema] of Object.entries(previous.components.schemas)) {
    let candidate = structuredClone(current.components.schemas[name as keyof typeof current.components.schemas]);
    // SCRUM-299: somente o acréscimo opcional e com a semântica de cada entrada.
    const grupoEntrada = name === 'CriarMotorista' ? grupoMotoristaS12.nullish()
      : name === 'EditarMotorista' ? grupoMotoristaS12.optional() : undefined;
    if (grupoEntrada && candidate?.properties?.grupo_operacional && schema.properties &&
        !Object.hasOwn(schema.properties, 'grupo_operacional') &&
        !candidate.required?.includes('grupo_operacional') &&
        fingerprint(candidate.properties.grupo_operacional) === fingerprint(semDialect(grupoEntrada))) {
      delete candidate.properties.grupo_operacional;
    }
    // SCRUM-280: campos de leitura opcionais para os filtros cadastrais.
    const filtro = ['Motorista', 'Motoristas', 'RespostaMotorista'].includes(name)
      ? { campo: 'grupo_operacional', validator: z.enum(['SVO', 'ADMINISTRATIVO', 'AMBOS']).nullable() }
      : ['Veiculo', 'ListaVeiculos', 'RespostaVeiculo'].includes(name)
        ? { campo: 'ativo', validator: z.boolean().nullable() }
        : undefined;
    if (candidate && filtro) {
      type NoCadastro = { properties?: Record<string, NoCadastro>; items?: NoCadastro; required?: string[] };
      const cadastro = (value: unknown) => {
        const node = value as NoCadastro;
        const data = node.properties?.data;
        if (name === 'Motorista' || name === 'Veiculo') return node;
        return name === 'Motoristas' || name === 'ListaVeiculos' ? data?.items : data;
      };
      const original = cadastro(schema);
      const atual = cadastro(candidate);
      const campoFornecedor = 'fornecedor_locacao_id';
      const idFornecedor = { anyOf: [{ type: 'string', pattern: '^[1-9]\\d{0,18}$' }, { type: 'null' }] };
      if (filtro.campo === 'ativo' && !original?.properties?.[campoFornecedor] && atual?.properties &&
          !atual.required?.includes(campoFornecedor) && fingerprint(atual.properties[campoFornecedor] ?? null) === fingerprint(idFornecedor)) {
        delete atual.properties[campoFornecedor];
      }
      const { $schema: dialect, ...expected } = z.toJSONSchema(filtro.validator, { io: 'input' });
      void dialect;
      if (original?.properties && atual?.properties && !Object.hasOwn(original.properties, filtro.campo)
          && !atual.required?.includes(filtro.campo)
          && JSON.stringify(atual.properties[filtro.campo]) === JSON.stringify(expected)) {
        delete atual.properties[filtro.campo];
      }
    }
    if (candidate) transicaoSchemaManutencao(name, schema, candidate);
    if (correspondeTransicaoFornecedores(name, schema, candidate)) candidate = structuredClone(schema);
    if (correspondeTransicaoSchemaAnotacao(name, schema, candidate)) candidate = structuredClone(schema);
    const transicao = rf40Schemas[name];
    if (candidate && transicaoMotoristasAgenda(name, schema, candidate)) candidate = structuredClone(schema);
    if (candidate && transicao?.anteriores.includes(fingerprint(schema)) && fingerprint(candidate) === transicao.atual) {
      candidate = structuredClone(schema);
    }
    if (name === 'IndicadoresAbastecimentos' && candidate) {
      const { $schema: anteriorDialect, ...anterior } = z.toJSONSchema(indicadoresAbastecimentosAntesDeConsumo, { io: 'input' });
      const { $schema: atualDialect, ...atual } = z.toJSONSchema(indicadoresAbastecimentos, { io: 'input' });
      void anteriorDialect; void atualDialect;
      if (JSON.stringify(schema) === JSON.stringify(anterior) && JSON.stringify(candidate) === JSON.stringify(atual)) {
        candidate = structuredClone(schema);
      }
    }
    if (name === 'DashboardConsolidado' && candidate) {
      const { $schema: anteriorDialect, ...anterior } = z.toJSONSchema(dashboardConsolidadoAntesDeAbastecimentos, { io: 'input' });
      const { $schema: atualDialect, ...atual } = z.toJSONSchema(dashboardConsolidadoSchemas.DashboardConsolidado, { io: 'input' });
      void anteriorDialect; void atualDialect;
      const { $schema: rf46Dialect, ...antesRf46 } = z.toJSONSchema(dashboardConsolidadoAntesRf46, { io: 'input' });
      void rf46Dialect;
      const { $schema: consumoDialect, ...antesConsumo } = z.toJSONSchema(dashboardConsolidadoAntesDeConsumo, { io: 'input' });
      void consumoDialect;
      const { $schema: periodoDialect, ...antesPeriodoSvo } = z.toJSONSchema(dashboardConsolidadoAntesPeriodoSvo, { io: 'input' });
      void periodoDialect;
      const { $schema: candidatosDialect, ...antesDeCandidatos } = z.toJSONSchema(dashboardConsolidadoAntesDeCandidatos, { io: 'input' });
      void candidatosDialect;
      // SCRUM-241: cobertura de escala aditiva sobre a contagem provisória de candidatos.
      const { $schema: coberturaDialect, ...antesDeCobertura } = z.toJSONSchema(dashboardConsolidadoAntesDeCobertura, { io: 'input' });
      void coberturaDialect;
      const { $schema: cadastroDialect, ...antesDeCadastroAusente } = z.toJSONSchema(dashboardConsolidadoAntesDeCadastroAusente, { io: 'input' });
      void cadastroDialect;
      const { $schema: seriesAbastecimentoDialect, ...antesDeSeriesAbastecimentos } = z.toJSONSchema(dashboardConsolidadoAntesDeSeriesAbastecimentos, { io: 'input' });
      void seriesAbastecimentoDialect;
      const anteriorReconhecido = [anterior, antesRf46, antesConsumo, antesPeriodoSvo, antesDeCandidatos, antesDeCobertura, antesDeCadastroAusente, antesDeSeriesAbastecimentos].some(legado => JSON.stringify(legado) === JSON.stringify(schema));
      if (anteriorReconhecido && JSON.stringify(candidate) === JSON.stringify(atual)) {
        candidate = structuredClone(schema);
      }
    }
    // Transicao exata aprovada: o runtime ja exigia ao menos um km.
    // SCRUM-232: refletir a rejeição de PATCH vazio já vigente em runtime.
    if (name === 'EditarManutencao' && candidate && !Object.hasOwn(schema, 'minProperties') &&
        JSON.stringify(candidate) === JSON.stringify({ ...schema, minProperties: 1 })) {
      candidate = structuredClone(schema);
    }
    if(name==='CorrigirQuilometragem' && candidate) {
      const km={type:'integer',minimum:0,maximum:2147483647};
      const properties={kmInicial:km,kmFinal:km,confirmarOdometroAtual:{type:'boolean'},justificativa:{type:'string',minLength:1,maxLength:2000}};
      const before={type:'object',properties,required:['justificativa'],additionalProperties:false};
      const after={anyOf:[{type:'object',properties,required:['kmInicial','justificativa'],additionalProperties:false},{type:'object',properties,required:['kmFinal','justificativa'],additionalProperties:false}]};
      if(JSON.stringify(schema)===JSON.stringify(before) && JSON.stringify(candidate)===JSON.stringify(after)) candidate=structuredClone(schema);
    }
    // Correções autorizadas de contrato: km inteiro não negativo e motorista obrigatórios.
    // Demais campos, envelopes e operações continuam sujeitos ao gate integral.
    if (name === 'CriarAbastecimento' && candidate) {
      candidate.description = schema.description;
      const { $schema: antigoDialect, ...antigoKm } = z.toJSONSchema(z.number().nullish(), { io: 'input' });
      const { $schema: inteiroDialect, ...inteiroKm } = z.toJSONSchema(z.number().int(), { io: 'input' });
      const { $schema: novoDialect, ...novoKm } = z.toJSONSchema(z.number().int().nonnegative(), { io: 'input' });
      void antigoDialect; void inteiroDialect; void novoDialect;
      if (JSON.stringify(schema.properties?.quilometragem) === JSON.stringify(antigoKm)
        && JSON.stringify(candidate.properties?.quilometragem) === JSON.stringify(novoKm)
        && !schema.required?.includes('quilometragem') && candidate.required?.includes('quilometragem')) {
        candidate.properties!.quilometragem = structuredClone(schema.properties!.quilometragem);
        candidate.required = candidate.required.filter(campo => campo !== 'quilometragem');
      }
      if (JSON.stringify(schema.properties?.quilometragem) === JSON.stringify(inteiroKm)
        && JSON.stringify(candidate.properties?.quilometragem) === JSON.stringify(novoKm)
        && schema.required?.includes('quilometragem') && candidate.required?.includes('quilometragem')) {
        candidate.properties!.quilometragem = structuredClone(schema.properties!.quilometragem);
      }
      const motorista = z.union([z.number(), z.string()]);
      const { $schema: antigoMotoristaDialect, ...antigoMotorista } = z.toJSONSchema(motorista.nullish(), { io: 'input' });
      const { $schema: novoMotoristaDialect, ...novoMotorista } = z.toJSONSchema(motorista, { io: 'input' });
      void antigoMotoristaDialect; void novoMotoristaDialect;
      if (JSON.stringify(schema.properties?.motorista_id) === JSON.stringify(antigoMotorista)
        && JSON.stringify(candidate.properties?.motorista_id) === JSON.stringify(novoMotorista)
        && !schema.required?.includes('motorista_id') && candidate.required?.includes('motorista_id')) {
        candidate.properties!.motorista_id = structuredClone(schema.properties!.motorista_id);
        candidate.required = candidate.required.filter(campo => campo !== 'motorista_id');
      }
    }
    // Extens?o aditiva autorizada para combust?vel; os campos anteriores permanecem id?nticos.
    if (candidate && !JSON.stringify(schema).includes('"tanque_completo"') && ['CriarAbastecimento','Abastecimento','RespostaAbastecimento','Abastecimentos'].includes(name)) {
      const fields = { tanque_completo: z.boolean(), comprovante_nome: z.string().nullable(),
        comprovante: z.object({nome:z.string().min(1).max(255),tipo:z.enum(['image/jpeg','image/png']),dadosBase64:z.string().max(1398104)}).nullish() };
      const strip = (value: unknown): void => {
        if (!value || typeof value !== 'object') return;
        if (Array.isArray(value)) { value.forEach(strip); return; }
        const obj = value as Record<string, unknown>;
        if (obj.properties && typeof obj.properties === 'object') {
          const props = obj.properties as Record<string, unknown>;
          for (const [key, validator] of Object.entries(fields)) {
            if (!(key in props)) continue;
            const {$schema, ...expected} = z.toJSONSchema(validator, {io:'input'}); void $schema;
            if (JSON.stringify(props[key]) !== JSON.stringify(expected)) throw new Error('Campo novo de abastecimento incompat?vel: '+key);
            const required = Array.isArray(obj.required) && obj.required.includes(key);
            if (required !== (name !== 'CriarAbastecimento')) throw new Error('Obrigatoriedade de abastecimento incompat?vel: '+key);
            delete props[key];
          }
        }
        if (Array.isArray(obj.required)) obj.required = obj.required.filter(x => x !== 'tanque_completo' && x !== 'comprovante_nome');
        Object.values(obj).forEach(strip);
      };
      strip(candidate);
    }
    // SCRUM-179: somente os dois campos de abastecimento passam a aceitar null.
    if (candidate && ['Abastecimento','RespostaAbastecimento','Abastecimentos'].includes(name)) {
      const normalize = (before: unknown, after: unknown): void => {
        if (!before || !after || typeof before !== 'object' || typeof after !== 'object') return;
        const a=before as Record<string,unknown>, b=after as Record<string,unknown>;
        for (const key of Object.keys(a)) {
          const value=a[key] as {type?:string} | undefined;
          if (['motorista_id','quilometragem'].includes(key) && value && ['string','integer'].includes(value.type ?? '') &&
              JSON.stringify(b[key])===JSON.stringify({anyOf:[a[key],{type:'null'}]})) b[key]=a[key];
          else normalize(a[key],b[key]);
        }
      };
      normalize(schema,candidate);
    }
    // SCRUM-276: a leitura preserva marca e ano ausentes na origem cadastral.
    if (candidate && ['Veiculo', 'RespostaVeiculo', 'ListaVeiculos'].includes(name)) {
      type NoVeiculo = { properties?: Record<string, NoVeiculo>; items?: NoVeiculo };
      const campos = (value: unknown) => {
        const node = value as NoVeiculo;
        const data = node.properties?.data;
        return (name === 'Veiculo' ? node : name === 'ListaVeiculos' ? data?.items : data)?.properties;
      };
      const anteriores = campos(schema);
      const atuais = campos(candidate);
      for (const [campo, validator] of Object.entries({ marca: z.string(), ano: z.number().int() })) {
        const { $schema: antigoDialect, ...antigo } = z.toJSONSchema(validator, { io: 'input' });
        const { $schema: novoDialect, ...novo } = z.toJSONSchema(validator.nullable(), { io: 'input' });
        void antigoDialect; void novoDialect;
        if (anteriores && atuais && JSON.stringify(anteriores[campo]) === JSON.stringify(antigo)
            && JSON.stringify(atuais[campo]) === JSON.stringify(novo)) {
          atuais[campo] = structuredClone(anteriores[campo]);
        }
      }
    }
    if (name === 'IndicadoresManutencao' && candidate) {
      // SCRUM-234: o runtime já limitava esses dois arrays a 20 itens.
      type NoIndicadores = { properties?: Record<string, NoIndicadores>; maxItems?: number };
      const grupos = (value: unknown) => (value as NoIndicadores).properties?.data?.properties?.alertas?.properties;
      for (const grupo of ['preventivasProximos7Dias', 'atrasos']) {
        const antigo = grupos(schema)?.[grupo]?.properties?.itens;
        const novo = grupos(candidate)?.[grupo]?.properties?.itens;
        if (antigo && antigo.maxItems === undefined && novo?.maxItems === 20) delete novo.maxItems;
      }
    }
    if (JSON.stringify(schema) !== JSON.stringify(candidate)) throw new Error('Componente existente alterado: '+name);
  }
}
/** Combina contratos dos dois pais sem ignorar alterações ou aceitar conflitos no mesmo campo. */
export function mergeContractBaselines(base: Document, head: Document, incoming: Document): Document {
  const equal = (a: unknown,b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  const object = (value: unknown): value is Record<string,unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
  const merge = (b: unknown,h: unknown,i: unknown,path: string): unknown => {
    if (equal(h,b)) return i;
    if (equal(i,b) || equal(h,i)) return h;
    // Descrições exatas dos dois pais RF40; nenhum outro conflito é resolvido implicitamente.
    if (path === 'contrato.components.schemas.CriarAbastecimento.description'
      && fingerprint(b) === '2df5388449c72dd2983bcfad3dc483cbf27a8f44e3b3f8dc86314c90f27b6eeb'
      && fingerprint(h) === '164ed807b8e1fc7052b5d67a89ae7e51c7910f8f572ec49e1ee75de656725e84'
      && fingerprint(i) === 'ff13b26b027fd73a86eaec9594d1c865d3effba620a19d37f190456a681c28ec') return h;
    if (!object(b) || !object(h) || !object(i)) throw new Error('Conflito entre contratos dos pais em '+path);
    const result: Record<string,unknown> = {};
    for (const key of new Set([...Object.keys(b),...Object.keys(h),...Object.keys(i)])) {
      const value=merge(b[key],h[key],i[key],path+'.'+key);
      if (value !== undefined) result[key]=value;
    }
    return result;
  };
  return merge(base,head,incoming,'contrato') as Document;
}

function pendingMerge(): string | undefined {
  try { return execFileSync('git',['rev-parse','--verify','--quiet','MERGE_HEAD'],{cwd:root,encoding:'utf8'}).trim(); }
  catch (error) {
    if (typeof error === 'object' && error !== null && 'status' in error && error.status === 1) return undefined;
    throw error;
  }
}

/** Regenera em memória e compara conteúdo; não requer banco nem segredos. */
export function generateApi(check = false) {
  checkCoverage(JSON.parse(readFileSync(resolve(root,'docs/api/legacy-manifest.json'),'utf8')));
  const files = [['docs/api/openapi.yaml',specification()],['docs/api/inventory.md',inventory()]];
  for (const [path,content] of files) {
    if (check) { if (readFileSync(resolve(root,path),'utf8') !== content) throw new Error('Drift: '+path); }
    else writeFileSync(resolve(root,path),content);
  }
  if (check) {
    let previous: string | undefined;
    // Arquivo ausente somente na primeira entrega. Outros erros do git não são ignorados.
    const tracked = execFileSync('git',['ls-tree','--name-only','HEAD','docs/api/openapi.yaml'],{cwd:root,encoding:'utf8'}).trim();
    if (tracked) previous = execFileSync('git',['show','HEAD:docs/api/openapi.yaml'],{cwd:root,encoding:'utf8'});
    if (previous) {
      let baseline: Document = parse(previous);
      const incoming = pendingMerge();
      if (incoming) {
        const base = execFileSync('git',['merge-base','HEAD',incoming],{cwd:root,encoding:'utf8'}).trim();
        const read = (ref: string): Document => parse(execFileSync('git',['show',ref+':docs/api/openapi.yaml'],{cwd:root,encoding:'utf8'}));
        baseline=mergeContractBaselines(read(base),baseline,read(incoming));
      }
      checkCompatibility(baseline,openapi());
    }
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) generateApi();
