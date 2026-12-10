import { parse } from 'yaml';

import { expect, test } from 'vitest';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openapi } from '../../src/shared/contract/openapi.js';
import { operations, routePattern } from '../../src/shared/contract/registry.js';
import { criarVeiculoSchema, editarVeiculoSchema, erroValidacaoVeiculo } from '../../src/modules/veiculos/veiculos.schemas.js';
import { checkCompatibility, mergeContractBaselines } from '../../../scripts/generate-api.js';
import { z } from 'zod';

const root = fileURLToPath(new URL('../../../',import.meta.url));
const baseline = (ref: string): ReturnType<typeof openapi> =>
  parse(execFileSync('git', ['show', ref + ':docs/api/openapi.yaml'], { cwd: root, encoding: 'utf8' }));
test('dashboard SVO admite somente a extensão publicada para ADM', () => {
  const atual = openapi();
  const anterior = structuredClone(atual);
  const path = '/api/svo/dashboard';
  const op = (doc: typeof atual) => doc.paths[path].get!;
  const perfis = (doc: typeof atual) => op(doc) as { 'x-perfis': string[] };
  perfis(anterior)['x-perfis'] = ['ATENDENTE_SVO'];
  expect(() => checkCompatibility(anterior, atual)).not.toThrow();

  for (const grupo of [['ADM'], ['GESTOR_FROTA', 'ATENDENTE_SVO'], ['ADM', 'ATENDENTE_SVO', 'MOTORISTA']]) {
    const candidato = structuredClone(atual);
    perfis(candidato)['x-perfis'] = grupo;
    expect(() => checkCompatibility(anterior, candidato)).toThrow();
  }
  const respostaAlterada = structuredClone(atual);
  delete (op(respostaAlterada) as { responses: Record<string, unknown> }).responses['403'];
  expect(() => checkCompatibility(anterior, respostaAlterada)).toThrow();
});

test('grupo de motorista permite somente a adição opcional prevista no contrato', () => {
  const anterior = baseline('HEAD');
  const atual = openapi();
  for (const nome of ['CriarMotorista', 'EditarMotorista'] as const) {
    delete anterior.components.schemas[nome].properties!.grupo_operacional;
  }
  expect(() => checkCompatibility(anterior, atual)).not.toThrow();
  for (const nome of ['CriarMotorista', 'EditarMotorista'] as const) {
    const obrigatorio = structuredClone(atual);
    const schema = obrigatorio.components.schemas[nome];
    schema.required = [...(schema.required ?? []), 'grupo_operacional'];
    expect(() => checkCompatibility(anterior, obrigatorio)).toThrow();
    const valorIndevido = structuredClone(atual);
    valorIndevido.components.schemas[nome].properties!.grupo_operacional = { type: 'string' };
    expect(() => checkCompatibility(anterior, valorIndevido)).toThrow();
  }
  const outroCampo = structuredClone(atual);
  delete outroCampo.components.schemas.CriarMotorista.properties!.cnh;
  expect(() => checkCompatibility(anterior, outroCampo)).toThrow();
});

test('gate histórico exige km não negativo sem remover limites nem alterar outros campos', () => {
  const previous = openapi();
  const current = structuredClone(previous);
  const { $schema: antigoDialect, ...antigoKm } = z.toJSONSchema(z.number().int(), { io: 'input' });
  const { $schema: atualDialect, ...atualKm } = z.toJSONSchema(z.number().int().nonnegative(), { io: 'input' });
  void antigoDialect; void atualDialect;
  for (const doc of [previous, current]) {
    const schema = doc.components.schemas.CriarAbastecimento;
    schema.required = [...(schema.required ?? []).filter(campo => campo !== 'quilometragem'), 'quilometragem'];
  }
  previous.components.schemas.CriarAbastecimento.properties!.quilometragem = antigoKm;
  current.components.schemas.CriarAbastecimento.properties!.quilometragem = atualKm;
  expect(() => checkCompatibility(previous, current)).not.toThrow();
  expect(() => checkCompatibility(current, previous)).toThrow();
  const alterado = structuredClone(current);
  alterado.components.schemas.CriarAbastecimento.properties!.veiculo_id = { type: 'boolean' };
  expect(() => checkCompatibility(previous, alterado)).toThrow();
});
test('gate histórico reconhece somente a obrigatoriedade de motorista e preserva tipos e autorização', () => {
  const previous = openapi();
  const current = structuredClone(previous);
  const { $schema: antigoDialect, ...antigoMotorista } = z.toJSONSchema(z.union([z.number(), z.string()]).nullish(), { io: 'input' });
  const { $schema: atualDialect, ...atualMotorista } = z.toJSONSchema(z.union([z.number(), z.string()]), { io: 'input' });
  void antigoDialect; void atualDialect;
  const anterior = previous.components.schemas.CriarAbastecimento;
  const posterior = current.components.schemas.CriarAbastecimento;
  anterior.properties!.motorista_id = antigoMotorista;
  anterior.required = (anterior.required ?? []).filter(campo => campo !== 'motorista_id');
  posterior.properties!.motorista_id = atualMotorista;
  posterior.required = [...(posterior.required ?? []).filter(campo => campo !== 'motorista_id'), 'motorista_id'];
  expect(() => checkCompatibility(previous, current)).not.toThrow();
  expect(() => checkCompatibility(current, previous)).toThrow();
  const tipoInvalido = structuredClone(current);
  tipoInvalido.components.schemas.CriarAbastecimento.properties!.motorista_id = { type: 'boolean' };
  expect(() => checkCompatibility(previous, tipoInvalido)).toThrow();
  const permissaoInvalida = structuredClone(current);
  (permissaoInvalida.paths['/api/abastecimentos'].post as Record<string, unknown>)['x-perfis'] = ['MOTORISTA'];
  expect(() => checkCompatibility(previous, permissaoInvalida)).toThrow();
});
function independent(code: string) {
  // Allowlist explícita; subprocesso não herda DATABASE_URL, JWT_SECRET nem configuração do desenvolvedor.
  const env: Record<string,string> = {};
  for (const key of ['PATH','Path','SystemRoot','TEMP','TMP']) if (process.env[key]) env[key] = process.env[key]!;
  return execFileSync(process.execPath,['--import','tsx','--input-type=module','-e',code],{cwd:root,env,encoding:'utf8'});
}

for (const kind of ['api','client'] as const) {
  // A geracao real do cliente pode ultrapassar 5 s sob carga; mantem-se limite finito.
  test(`check ${kind} regenera e compara sem configuracao de banco/segredos`,()=>{
    const code = kind === 'api' ? "import {generateApi} from './scripts/generate-api.ts'; generateApi(true);"
      : "import {generateClient} from './scripts/generate-client.ts'; await generateClient(true);";
    expect(independent(code+"console.log('ok');")).toContain('ok');
  },15000);
}

test('manifesto detecta remoção, duplicação e nova exceção não autorizada',()=>{
  expect(independent("import {readFileSync} from 'node:fs'; import {checkCoverage} from './scripts/generate-api.ts'; const manifest=JSON.parse(readFileSync('docs/api/legacy-manifest.json','utf8')); for(const operations of [manifest.operations.slice(1),[...manifest.operations,manifest.operations[0]],[...manifest.operations,{method:'GET',path:'/api/nova',reason:'extra'}]]) {try {checkCoverage({operations});throw Error('aceitou');} catch(e) {if(e.message==='aceitou')throw e;}} console.log('ok');")).toContain('ok');
});

test('gate detecta remoção de rota/status e mudança incompatível de componente',()=>{
  expect(independent("import {openapi} from './backend/src/shared/contract/openapi.ts'; import {checkCompatibility} from './scripts/generate-api.ts'; const previous=openapi(); for(const mutation of [doc=>delete doc.paths['/api/veiculos'], doc=>delete doc.paths['/api/veiculos'].post.responses[201], doc=>doc.components.schemas.Veiculo.properties.id.type='number']) {const doc=structuredClone(previous);mutation(doc);try{checkCompatibility(previous,doc);throw Error('aceitou');}catch(e){if(e.message==='aceitou')throw e;}} checkCompatibility(previous,openapi()); console.log('ok');")).toContain('ok');
});

test('migração #30 permite somente 404 comum de abastecimento e sua descrição técnica',()=>{
  expect(independent("import {openapi} from './backend/src/shared/contract/openapi.ts'; import {checkCompatibility} from './scripts/generate-api.ts'; const current=openapi();const previous=structuredClone(current);delete previous.paths['/api/abastecimentos'].post.responses[404];previous.components.schemas.CriarAbastecimento.description='legado';checkCompatibility(previous,current);for(const mutation of [doc=>doc.paths['/api/abastecimentos'].post.responses[404].content['application/json'].schema.$ref='#/components/schemas/Usuario',doc=>doc.components.schemas.CriarAbastecimento.properties.veiculo_id={type:'boolean'},doc=>delete doc.paths['/api/abastecimentos'].post.responses[201]]){const doc=structuredClone(current);mutation(doc);try{checkCompatibility(previous,doc);throw Error('aceitou');}catch(e){if(e.message==='aceitou')throw e;}}console.log('ok');")).toContain('ok');
});

test('inventory preserves 127 operations and pathname limits',()=>{
  expect(operations).toHaveLength(127);
  for (const method of ['patch','post'] as const) {
    expect(operations.filter(o => o.method === method && o.path === '/api/svo/solicitacoes/{id}/triagem')).toHaveLength(1);
  }
});

test('inventory preserves previous operations and includes the published SVO and Multas routes',()=>{
  // Inventário fechado: preserva as rotas anteriores e inclui as adições publicadas em 3df6522 e 8c55ddd.
  const anterior = [
    "delete /api/motoristas/{id}",
    "delete /api/veiculos/{id}",
    "get /api/abastecimentos",
    "get /api/abastecimentos/indicadores",
    "get /api/abastecimentos/{id}",
    "get /api/abastecimentos/{id}/comprovante",
    "get /api/admin/auditoria/logs",
    "get /api/admin/usuarios",
    "get /api/anexos",
    "get /api/anexos/{id}",
    "get /api/anotacoes",
    "get /api/auth/sessao",
    "get /api/dashboard",
    "get /api/dashboard/gestor",
    "get /api/dashboard/graficos",
    "get /api/dashboard/pendencias",
    "get /api/documentos",
    "get /api/documentos/alertas",
    "get /api/documentos/consulta",
    "get /api/documentos/pendencias",
    "get /api/documentos/{id}",
    "get /api/documentos/{id}/historico",
    "get /api/fornecedores",
    "get /api/fornecedores/{id}",
    "get /api/motoristas",
    "get /api/motoristas/{id}/escalas",
    "get /api/motoristas/{id}/impedimentos",
    "get /api/motoristas/{id}/transicoes",
    "get /api/multas",
    "get /api/multas/{id}/arquivo",
    "get /api/notificacoes",
    "get /api/relatorios",
    "get /api/relatorios/recursos",
    "get /api/solicitacoes-viagem",
    "get /api/solicitacoes-viagem/agenda",
    "get /api/solicitacoes-viagem/disponibilidade",
    "get /api/solicitacoes-viagem/{id}",
    "get /api/solicitacoes-viagem/{id}/historico",
    "get /api/svo/acompanhamento",
    "get /api/svo/dashboard",
    "get /api/svo/dashboard/atividades",
    "get /api/svo/dashboard/filas",
    "get /api/svo/ordens-coleta",
    "get /api/svo/ordens-coleta/minhas",
    "get /api/svo/ordens-coleta/minhas/{id}",
    "get /api/svo/ordens-coleta/paginadas",
    "get /api/svo/ordens-coleta/{id}",
    "get /api/svo/ordens-coleta/{id}/historico",
    "get /api/svo/recursos-disponiveis",
    "get /api/svo/relatorios",
    "get /api/svo/relatorios/recursos",
    "get /api/svo/solicitacoes",
    "get /api/svo/solicitacoes-adm",
    "get /api/svo/solicitacoes/paginadas",
    "get /api/svo/solicitacoes/{id}",
    "get /api/svo/solicitacoes/{id}/historico",
    "get /api/svo/veiculos/{id}/ocupacao",
    "get /api/veiculos",
    "get /api/veiculos/{id}/abastecimentos",
    "get /api/veiculos/{id}/foto",
    "patch /api/admin/usuarios/{id}/status",
    "patch /api/documentos/{id}",
    "patch /api/fornecedores/{id}",
    "patch /api/motoristas/{id}",
    "patch /api/solicitacoes-viagem/{id}",
    "patch /api/svo/ordens-coleta/{id}/cancelar",
    "patch /api/svo/ordens-coleta/{id}/concluir",
    "patch /api/svo/ordens-coleta/{id}/despachar",
    "patch /api/svo/ordens-coleta/{id}/etapa",
    "patch /api/svo/ordens-coleta/{id}/iniciar",
    "patch /api/svo/solicitacoes/{id}/triagem",
    "patch /api/veiculos/{id}",
    "post /api/abastecimentos",
    "post /api/abastecimentos/{id}/comprovante",
    "post /api/admin/usuarios",
    "post /api/anexos",
    "post /api/anotacoes",
    "post /api/auth/login",
    "post /api/documentos",
    "post /api/fornecedores",
    "post /api/motoristas",
    "post /api/motoristas/{id}/escalas",
    "post /api/motoristas/{id}/escalas/{registroId}/cancelamento",
    "post /api/motoristas/{id}/impedimentos",
    "post /api/motoristas/{id}/impedimentos/{registroId}/cancelamento",
    "post /api/motoristas/{id}/inativacao",
    "post /api/motoristas/{id}/reativacao",
    "post /api/multas",
    "post /api/notificacoes/ler-todas",
    "post /api/notificacoes/sincronizar",
    "post /api/notificacoes/{id}/ler",
    "post /api/solicitacoes-viagem",
    "post /api/solicitacoes-viagem/{id}/agendar",
    "post /api/solicitacoes-viagem/{id}/aprovar",
    "post /api/solicitacoes-viagem/{id}/reagendar",
    "post /api/solicitacoes-viagem/{id}/rejeitar",
    "post /api/svo/solicitacoes",
    "post /api/svo/solicitacoes/{id}/triagem",
    "post /api/veiculos",
    "put /api/admin/usuarios/{id}",
    "put /api/motoristas/{id}",
    "put /api/veiculos/{id}",
    "put /api/veiculos/{id}/foto",
  ];
  const existentes = operations.filter(o=>o.modulo!=='viagens' && o.modulo!=='manutencoes' && !o.path.startsWith('/api/motorista/notificacoes')).map(o=>o.method+' '+o.path).sort();
  expect(existentes).toEqual(anterior);
  expect(operations.filter(o=>o.path.startsWith('/api/motorista/notificacoes')).map(o=>o.method+' '+o.path).sort()).toEqual(['get /api/motorista/notificacoes','patch /api/motorista/notificacoes/{id}/lida']);
  const viagens = operations.filter(o=>o.modulo==='viagens').map(o=>o.method+' '+o.path).sort();
  expect(viagens).toEqual([
    'get /api/viagens', 'get /api/viagens/evidencias/{id}', 'get /api/viagens/minhas', 'get /api/viagens/pendentes-validacao',
    'get /api/viagens/{id}', 'get /api/viagens/{id}/correcoes', 'get /api/viagens/{id}/evidencias',
    'get /api/viagens/{id}/historico', 'patch /api/viagens/{id}/concluir',
    'patch /api/viagens/{id}/corrigir-quilometragem', 'patch /api/viagens/{id}/encerrar', 'patch /api/viagens/{id}/iniciar',
    'patch /api/viagens/{id}/validar', 'post /api/viagens',
  ].sort());
  expect(operations.filter(o => o.modulo !== 'solicitacoes' && o.modulo !== 'manutencoes')).toHaveLength(108);
  expect(operations.filter(o => o.modulo === 'solicitacoes')).toHaveLength(11);
  const paths = operations.filter(o=>o.path.includes('{id}'));
  for (const operation of paths) {
    const path = operation.path.replace('{id}','123').replace('{registroId}','456');
    expect(routePattern(operation).test(path)).toBe(true);
    expect(routePattern(operation).test(path+'/')).toBe(operation.modulo==='usuarios');
    expect(routePattern(operation).test(path+'/extra')).toBe(false);
  }
});

test('SCRUM-137/138 publicam criação, consulta e decisões com contrato validado', () => {
  expect(operations.filter(operation => operation.modulo === 'solicitacoes').map(o => o.path)).toEqual([
    '/api/solicitacoes-viagem/{id}','/api/solicitacoes-viagem/{id}/historico',
    '/api/solicitacoes-viagem/agenda','/api/solicitacoes-viagem/disponibilidade','/api/solicitacoes-viagem/{id}/reagendar',
    '/api/solicitacoes-viagem/{id}',
    '/api/solicitacoes-viagem/{id}/agendar',
    '/api/solicitacoes-viagem/{id}/aprovar', '/api/solicitacoes-viagem/{id}/rejeitar',
    '/api/solicitacoes-viagem', '/api/solicitacoes-viagem']);
  expect(openapi().paths['/api/solicitacoes-viagem'].post).toHaveProperty('x-runtime-validation', true);
  expect(independent("import {readFileSync} from 'node:fs'; import {checkCoverage} from './scripts/generate-api.ts'; checkCoverage(JSON.parse(readFileSync('docs/api/legacy-manifest.json','utf8'))); console.log('ok');")).toContain('ok');
});

test('schemas do piloto preservam defaults null, campos ignorados, parcialidade e condicional de locação',()=>{
  const input = {placa:'T32',marca:'Fixture',modelo:'Fixture',ano:2026,tipo:null,capacidade_obitos:null,extra:'ignorado'};
  expect(criarVeiculoSchema.parse(input)).not.toHaveProperty('extra');
  expect(criarVeiculoSchema.safeParse({...input,status:null}).success).toBe(false);
  expect(editarVeiculoSchema.parse({ano:1901,tipo:'VAN'})).toEqual({});
  expect(editarVeiculoSchema.safeParse({vinculo:'LOCADO'}).success).toBe(false);
  expect(editarVeiculoSchema.safeParse({vinculo:'LOCADO',fornecedor_locacao:'Fixture'}).success).toBe(true);
  const doc = openapi();
  expect(doc.components.schemas.CriarVeiculo).toHaveProperty('allOf');
  expect(doc.components.schemas.EditarVeiculo).toHaveProperty('allOf');
});

test.each([
  {create:true,fields:{status:'FOLGA',capacidade_obitos:-1},code:'STATUS_INVALIDO'},
  {create:true,fields:{vinculo:'LOCADO',capacidade_obitos:-1},code:'FORNECEDOR_OBRIGATORIO'},
  {create:true,fields:{vinculo:'LOCADO',fornecedor_locacao:' '},code:'FORNECEDOR_OBRIGATORIO'},
  {create:false,fields:{vinculo:'LOCADO',capacidade_passageiros:0},code:'CAPACIDADE_INVALIDA'},
])('preserva precedência legada de erro $code',caso=>{
  const body={placa:'T32',marca:'Fixture',modelo:'Fixture',ano:2026,...caso.fields};
  const result=(caso.create ? criarVeiculoSchema : editarVeiculoSchema).safeParse(body);
  expect(result.success).toBe(false);
  if (result.success) throw new Error('Entrada inválida aceita.');
  expect(erroValidacaoVeiculo(result.error,caso.create,body).code).toBe(caso.code);
});

test('baseline de merge preserva mudanças independentes e rejeita conflito no mesmo campo',()=>{
  expect(independent("import {openapi} from './backend/src/shared/contract/openapi.ts'; import {mergeContractBaselines,checkCompatibility} from './scripts/generate-api.ts'; const base=openapi(),head=structuredClone(base),incoming=structuredClone(base);head.components.schemas.Veiculo.description='head';incoming.paths['/api/svo/solicitacoes'].post.description='main';const combined=mergeContractBaselines(base,head,incoming);if(combined.components.schemas.Veiculo.description!=='head'||combined.paths['/api/svo/solicitacoes'].post.description!=='main')throw Error('perdeu mudança');checkCompatibility(combined,structuredClone(combined));incoming.components.schemas.Veiculo.description='divergente';try{mergeContractBaselines(base,head,incoming);throw Error('aceitou conflito');}catch(e){if(e.message==='aceitou conflito')throw e;}console.log('ok');")).toContain('ok');
});


test('SCRUM-164 permite apenas a evolução aprovada do dashboard e mantém proteção de auth e queries', () => {
  const previous = baseline('HEAD');
  const current = openapi();
  expect(() => checkCompatibility(previous, current)).not.toThrow();
  for (const mutate of [
    (d: typeof current) => { const data = d.components.schemas.DashboardGestorIndicadores.properties!.data as {properties: Record<string,unknown>}; delete data.properties.proximasViagens; },
    (d: typeof current) => { (d.paths['/api/dashboard/gestor'].get as {security: unknown[]}).security = []; },
    (d: typeof current) => { (d.paths['/api/dashboard/gestor'].get as Record<string, unknown>)['x-perfis'] = ['MOTORISTA']; },
    (d: typeof current) => { (d.paths['/api/dashboard/graficos'].get as {parameters: unknown[]}).parameters.push({name:'extra',in:'query'}); },
    (d: typeof current) => { (d.paths['/api/dashboard/gestor'].get as {responses: Record<number,{content:{'application/json':{schema:{$ref:string}}}}>}).responses[200].content['application/json'].schema.$ref = '#/components/schemas/Usuario'; },
  ]) {
    const altered = structuredClone(current); mutate(altered);
    expect(() => checkCompatibility(previous, altered)).toThrow();
  }
});


test('dashboard evoluído aplica schemas e deixa de ser exceção legada',()=>{
  for(const path of ['/api/dashboard/gestor','/api/dashboard/graficos'])expect(openapi().paths[path].get).toHaveProperty('x-runtime-validation',true);
});


test('gate exige formato aprovado dos campos novos de abastecimento', () => {
  const previous = baseline('HEAD');
  const current = openapi();
  expect(() => checkCompatibility(previous, current)).not.toThrow();
  for (const mutate of [
    (d: typeof current) => { d.components.schemas.Abastecimento.properties!.tanque_completo = {type:'string'}; },
    (d: typeof current) => { d.components.schemas.CriarAbastecimento.properties!.comprovante = {type:'string'}; },
    (d: typeof current) => { const data = d.components.schemas.RespostaAbastecimento.properties!.data as {properties: Record<string,unknown>}; data.properties.comprovante_nome = {type:'number'}; },
  ]) {
    const altered = structuredClone(current); mutate(altered);
    expect(() => checkCompatibility(previous, altered)).toThrow();
  }
});

test('Sprint 8 autoriza somente tres transicoes de contrato e preserva o gate',()=>{
  expect(independent(`
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
const current=openapi();const previous=structuredClone(current);
for(const [path,methods] of Object.entries(previous.paths))if(path.startsWith('/api/viagens/'))for(const operation of Object.values(methods))for(const parameter of operation.parameters??[])if(parameter.name==='id'&&parameter.in==='path'&&parameter.schema?.pattern==='^-?[0-9]+$')parameter.schema.pattern='^[0-9]+$';
const km={type:'integer',minimum:0,maximum:2147483647};
previous.components.schemas.CorrigirQuilometragem={type:'object',properties:{kmInicial:km,kmFinal:km,confirmarOdometroAtual:{type:'boolean'},justificativa:{type:'string',minLength:1,maxLength:2000}},required:['justificativa'],additionalProperties:false};
delete previous.paths['/api/abastecimentos'].post.responses[409];
const ids=structuredClone(previous);
for(const [path,methods] of Object.entries(ids.paths))if(path.startsWith('/api/viagens/'))for(const [method,operation] of Object.entries(methods)){const target=current.paths[path]?.[method];if(!target)continue;for(const parameter of operation.parameters??[]){const updated=target.parameters?.find(p=>p.name===parameter.name&&p.in===parameter.in);if(parameter.name==='id'&&parameter.in==='path'&&updated?.schema?.pattern==='^-?[0-9]+$')parameter.schema.pattern=updated.schema.pattern;}}
checkCompatibility(previous,ids);
const schema=structuredClone(previous);schema.components.schemas.CorrigirQuilometragem=structuredClone(current.components.schemas.CorrigirQuilometragem);checkCompatibility(previous,schema);
const resposta=structuredClone(previous);resposta.paths['/api/abastecimentos'].post.responses[409]=structuredClone(current.paths['/api/abastecimentos'].post.responses[409]);checkCompatibility(previous,resposta);
checkCompatibility(previous,current);
const mutations=[
 d=>delete d.paths['/api/viagens/{id}'],
 d=>delete d.paths['/api/viagens/{id}'].get,
 d=>d.paths['/api/viagens/{id}'].get['x-perfis']=['MOTORISTA'],
 d=>d.paths['/api/viagens/{id}'].get.security=[],
 d=>d.paths['/api/viagens/{id}'].get.parameters[0].required=false,
 d=>d.paths['/api/viagens/{id}'].get.parameters[0].schema.pattern='.*',
 d=>delete d.paths['/api/viagens/{id}'].get.responses[200],
 d=>d.paths['/api/abastecimentos'].post.responses[409].content['application/json'].schema.$ref='#/components/schemas/Usuario',
 d=>d.paths['/api/abastecimentos'].post.responses[409].headers['X-Request-Id'].schema.type='integer',
 d=>d.components.schemas.CorrigirQuilometragem.anyOf[0].required=['justificativa'],
 d=>d.components.schemas.CorrigirQuilometragem.anyOf[1].properties.kmFinal.maximum=999,
 d=>d.components.schemas.CorrigirQuilometragem.anyOf[0].additionalProperties=true,
 d=>d.components.schemas.Veiculo.properties.id.type='number'
];
for(const mutation of mutations){const candidate=structuredClone(current);mutation(candidate);let rejected=false;try{checkCompatibility(previous,candidate)}catch{rejected=true}if(!rejected)throw Error('alteracao adicional aceita');}
console.log('ok');
`)).toContain('ok');
},15000);
test('SCRUM-195 autoriza a nova resposta do dashboard raiz e preserva a proteção',()=>{
  expect(independent(`
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
const current=openapi(), previous=structuredClone(current);
const antiga=previous.paths['/api/dashboard'].get;
antiga.description='Formato atual preservado; query params não declarados são ignorados.';
antiga['x-perfis']=['ADM','GESTOR_FROTA'];
antiga['x-runtime-validation']=false;
antiga.parameters=[];
antiga.responses[200].content['application/json'].schema.$ref='#/components/schemas/Dashboard';
delete antiga.responses[400];
delete previous.components.schemas.DashboardConsolidado;
checkCompatibility(previous,current);
for(const mutate of [
  d=>d.paths['/api/dashboard'].get.security=[],
  d=>d.paths['/api/dashboard'].get['x-perfis'].push('MOTORISTA'),
  d=>d.paths['/api/dashboard/gestor'].get.security=[],
]){
  const candidate=structuredClone(current);mutate(candidate);
  let rejected=false;
  try{checkCompatibility(previous,candidate)}catch{rejected=true}
  if(!rejected)throw Error('alteração adicional aceita');
}
console.log('ok');
`)).toContain('ok');
});

test('SCRUM-188 permite substituir somente a fonte antes indisponível do dashboard',()=>{
  expect(independent(`
import {z} from 'zod';
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
import {dashboardConsolidadoAntesDeAbastecimentos,notaDashboardAntesDeAbastecimentos} from './backend/src/modules/dashboard/dashboard.consolidado.schemas.ts';
const current=openapi(), previous=structuredClone(current);
const {$schema, ...anterior}=z.toJSONSchema(dashboardConsolidadoAntesDeAbastecimentos,{io:'input'});
previous.components.schemas.DashboardConsolidado=anterior;
previous.paths['/api/dashboard'].get.description=notaDashboardAntesDeAbastecimentos;
delete previous.paths['/api/abastecimentos/indicadores'];
delete previous.components.schemas.IndicadoresAbastecimentos;
checkCompatibility(previous,current);
const candidate=structuredClone(current);
candidate.paths['/api/dashboard'].get.security=[];
let rejected=false;
try{checkCompatibility(previous,candidate)}catch{rejected=true}
if(!rejected)throw Error('alteração adicional aceita');
console.log('ok');
`)).toContain('ok');
});

test('SCRUM-193 autoriza somente a evolução RF46 e o conflito de CNH no DELETE',()=>{
  expect(independent(`
import {z} from 'zod';
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
import {dashboardConsolidadoAntesRf46,notaDashboardAntesRf46} from './backend/src/modules/dashboard/dashboard.consolidado.schemas.ts';
const current=openapi(), previous=structuredClone(current);
const {$schema, ...anterior}=z.toJSONSchema(dashboardConsolidadoAntesRf46,{io:'input'});
previous.components.schemas.DashboardConsolidado=anterior;
previous.paths['/api/dashboard'].get.description=notaDashboardAntesRf46;
delete previous.paths['/api/motoristas/{id}'].delete.responses[409];
delete previous.paths['/api/documentos/alertas'];
delete previous.components.schemas.AlertasDocumentais;
checkCompatibility(previous,current);
for(const mutate of [d=>d.paths['/api/motoristas/{id}'].delete.security=[],d=>d.paths['/api/dashboard'].get['x-perfis'].push('MOTORISTA')]){
  const candidate=structuredClone(current);mutate(candidate);let rejected=false;
  try{checkCompatibility(previous,candidate)}catch{rejected=true}
  if(!rejected)throw Error('alteração adicional aceita');
}
console.log('ok');
`)).toContain('ok');
});

test('SCRUM-188 habilita somente o consumo cheio a cheio nos contratos de abastecimentos e dashboard',()=>{
  expect(independent(`
import {z} from 'zod';
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
import {dashboardConsolidadoAntesDeConsumo,notaDashboardAntesDeConsumo} from './backend/src/modules/dashboard/dashboard.consolidado.schemas.ts';
import {indicadoresAbastecimentosAntesDeConsumo,notaIndicadoresAntesDeConsumo} from './backend/src/modules/abastecimentos/abastecimentos.schemas.ts';
const current=openapi(), previous=structuredClone(current);
const { $schema: dashboardDialect, ...dashboard }=z.toJSONSchema(dashboardConsolidadoAntesDeConsumo,{io:'input'});
const { $schema: abastecimentosDialect, ...abastecimentos }=z.toJSONSchema(indicadoresAbastecimentosAntesDeConsumo,{io:'input'});
previous.components.schemas.DashboardConsolidado=dashboard;
previous.components.schemas.IndicadoresAbastecimentos=abastecimentos;
previous.paths['/api/dashboard'].get.description=notaDashboardAntesDeConsumo;
previous.paths['/api/abastecimentos/indicadores'].get.description=notaIndicadoresAntesDeConsumo;
checkCompatibility(previous,current);
for(const mutate of [d=>d.paths['/api/abastecimentos/indicadores'].get.security=[],d=>d.paths['/api/dashboard'].get['x-perfis'].push('MOTORISTA')]){
  const candidate=structuredClone(current);mutate(candidate);let rejected=false;
  try{checkCompatibility(previous,candidate)}catch{rejected=true}
  if(!rejected)throw Error('alteração adicional aceita');
}
console.log('ok');
`)).toContain('ok');
});

test('RF40 concilia somente contratos exatos dos pais e rejeita mudanças adicionais', () => {
  const base = baseline('f956a77b3ca51e3b1463ff37f7eb3aa837f19f53');
  const head = baseline('0cc6b7d885612e26f872750f684a52dbc4265fd3');
  const incoming = baseline('a658dfc1fd1eb53434ef4d3cc390f1af3a2a5ce1');
  const combined = mergeContractBaselines(base, head, incoming);
  const current = openapi();
  for (const previous of [head,incoming,combined]) expect(() => checkCompatibility(previous,current)).not.toThrow();
  for (const mutate of [
    (d: typeof current) => delete d.paths['/api/abastecimentos'].post,
    (d: typeof current) => { (d.paths['/api/abastecimentos'].post as {security: unknown[]}).security = []; },
    (d: typeof current) => { (d.paths['/api/abastecimentos'].post as Record<string, unknown>)['x-perfis'] = ['MOTORISTA']; },
    (d: typeof current) => { (d.paths['/api/abastecimentos'].post as {responses: Record<number,{description:string}>}).responses[409].description = 'divergente'; },
    (d: typeof current) => { d.components.schemas.CriarAbastecimento.properties!.veiculo_id = {type:'boolean'}; },
    (d: typeof current) => { d.components.schemas.DetalheAbastecimento.properties!.quilometragem = {type:'string'}; },
  ]) {
    const altered = structuredClone(current); mutate(altered);
    expect(() => checkCompatibility(combined, altered)).toThrow();
  }
  const conflicting = structuredClone(incoming);
  conflicting.components.schemas.CriarAbastecimento.description = 'alteração divergente';
  expect(() => mergeContractBaselines(base,head,conflicting)).toThrow();
});

test('manutenção preserva sete operações e acrescenta a consulta literal de indicadores', () => {
  const manutencoes = operations.filter(o => o.modulo === 'manutencoes');
  expect(manutencoes.map(o => o.method + ' ' + o.path).sort()).toEqual([
    'get /api/manutencoes', 'get /api/manutencoes/indicadores', 'get /api/manutencoes/{id}', 'get /api/manutencoes/{id}/historico',
    'get /api/veiculos/{id}/manutencoes', 'patch /api/manutencoes/{id}',
    'patch /api/manutencoes/{id}/status', 'post /api/manutencoes',
  ]);
  const doc = openapi();
  for (const op of manutencoes) {
    expect(op.perfis).toEqual(['ADM', 'GESTOR_FROTA']);
    if (op.path.includes('{id}')) {
      expect(routePattern(op).test(op.path.replace('{id}', '-27003'))).toBe(true);
      expect(routePattern(op).test('/api/manutencoes/indicadores')).toBe(false);
    }
    if (op.method !== 'get') {
      expect(op.errors).toContain(409);
      expect(op.errors).not.toContain(503);
    }
    if (op.method === 'patch') expect(doc.paths[op.path].patch).toMatchObject({
      parameters: expect.arrayContaining([expect.objectContaining({ name: 'If-Match', in: 'header', required: true })]),
    });
  }
});

test('contratos de Manutenções publicam o limite 100 e rejeitam edição vazia', () => {
  const doc = openapi();
  for (const path of ['/api/manutencoes','/api/manutencoes/{id}/historico','/api/veiculos/{id}/manutencoes']) {
    expect(doc.paths[path].get).toMatchObject({parameters: expect.arrayContaining([
      expect.objectContaining({name:'limit', required:false, schema:expect.objectContaining({type:'string',pattern:'^(?:[1-9][0-9]?|100)$'})}),
    ])});
  }
  expect(doc.components.schemas.EditarManutencao).toMatchObject({minProperties:1});
});

test('gate reconhece somente o e-mail opcional e as correções documentais de agenda', () => {
  const current = openapi();
  const previous = structuredClone(current);
  const motorista = previous.components.schemas.Motorista;
  delete motorista.properties!.email;
  motorista.description = 'CPF/telefone ausentes na consulta de ATENDENTE_SVO; demais perfis recebem esses campos.';
  expect(() => checkCompatibility(previous, current)).not.toThrow();
  for (const mutate of [
    (doc: typeof current) => doc.components.schemas.Motorista.required!.push('email'),
    (doc: typeof current) => { doc.components.schemas.Motorista.properties!.email = { type: 'number' }; },
    (doc: typeof current) => { delete doc.components.schemas.Motorista.properties!.cnh; },
    (doc: typeof current) => {
      (doc.paths['/api/motoristas'].get as Record<string, unknown>)['x-perfis'] = ['ATENDENTE_SVO'];
    },
  ]) {
    const divergent = structuredClone(current);
    mutate(divergent);
    expect(() => checkCompatibility(previous, divergent)).toThrow();
  }
  expect(current.components.schemas.EditarMotorista.properties?.email).toMatchObject({
    anyOf: [{type:'string',format:'email'},{type:'null'}],
  });
  expect(current.components.schemas.EditarMotorista.required ?? []).not.toContain('email');
  const disponibilidade = current.components.schemas.RespostaDisponibilidadeViagem;
  expect(disponibilidade).toMatchObject({
    properties: { data: { properties: {
      motoristas: { items: { properties: { id: {type:'string'}, nome:{type:'string'} } } },
      veiculos: { items: { properties: { id:{type:'string'}, placa:{type:'string'}, modelo:{type:'string'} } } },
    } } },
  });
});

test('gate autoriza apenas publicar maxItems 20 nos dois arrays de alertas', () => {
  type No = { properties: Record<string, No>; maxItems?: number };
  const arrays = (doc: ReturnType<typeof openapi>) => {
    const modelo = doc.components.schemas.IndicadoresManutencao as unknown as No;
    const grupos = modelo.properties.data.properties.alertas.properties;
    return [grupos.preventivasProximos7Dias.properties.itens, grupos.atrasos.properties.itens];
  };
  const atual = openapi();
  expect(arrays(atual).map(a => a.maxItems)).toEqual([20, 20]);
  const anterior = structuredClone(atual);
  for (const a of arrays(anterior)) delete a.maxItems;
  expect(() => checkCompatibility(anterior, atual)).not.toThrow();
  expect(() => checkCompatibility(atual, anterior)).toThrow();
  const divergente = structuredClone(atual);
  arrays(divergente)[0].maxItems = 21;
  expect(() => checkCompatibility(anterior, divergente)).toThrow();
});

test('gate de Manutenções reconhece somente a transição #26–30 a partir do SHA auditado', () => {
  const anterior = baseline('d37ddd0386e66c0cf5ad34c10cae5a86f4080f94');
  const atual = openapi();
  expect(() => checkCompatibility(anterior, atual)).not.toThrow();
  expect(() => checkCompatibility(atual, anterior)).toThrow();
  const mutacoes = [
    (d: typeof atual) => { delete d.components.schemas.CadastroManutencao.properties!.descricao; },
    (d: typeof atual) => { delete d.components.schemas.CadastroManutencao.required; },
    (d: typeof atual) => { (d.components.schemas.CadastroManutencao.properties!.veiculoId as {pattern: string}).pattern = '^[0-9]+$'; },
    (d: typeof atual) => { d.components.schemas.CadastroManutencao.then = { properties: { tipo: { const: 'PREVENTIVA' } } }; },
    (d: typeof atual) => { delete (d.paths['/api/manutencoes/{id}'].patch as {responses:Record<string,unknown>}).responses['409']; },
    (d: typeof atual) => { (d.paths['/api/manutencoes/{id}'].patch as {parameters:unknown[]}).parameters.pop(); },
    (d: typeof atual) => { (d.paths['/api/manutencoes'].get as Record<string, unknown>)['x-perfis'] = ['ADM']; },
    (d: typeof atual) => { (d.paths['/api/dashboard'].get as {security:unknown[]}).security = []; },
  ];
  for (const mutar of mutacoes) {
    const divergente = structuredClone(atual);
    mutar(divergente);
    expect(() => checkCompatibility(anterior, divergente)).toThrow();
  }
});


test('SCRUM-206 documenta somente o 404 legado de cadastro de motorista', () => {
  expect(independent(`
import assert from 'node:assert/strict';
import {openapi} from './backend/src/shared/contract/openapi.ts';
import {checkCompatibility} from './scripts/generate-api.ts';
const current = openapi(), previous = structuredClone(current);
delete previous.paths['/api/motoristas'].post.responses[404];
checkCompatibility(previous, current);
for (const mutate of [
  op => op.security = [],
  op => op['x-perfis'] = [...op['x-perfis'], 'MOTORISTA'],
  op => op.responses[404].description = 'Resposta diferente',
  op => delete op.responses[409],
]) {
  const candidate = structuredClone(current);
  mutate(candidate.paths['/api/motoristas'].post);
  assert.throws(() => checkCompatibility(previous, candidate), error => error.message.includes('Contrato existente alterado: POST /api/motoristas'));
}
const removed = structuredClone(current);
delete removed.paths['/api/motoristas'].post.responses[404];
assert.throws(() => checkCompatibility(current, removed));
console.log('ok');
`)).toContain('ok');
});


test.each([
  ['/api/notificacoes/{id}/ler',400],
  ['/api/notificacoes/{id}/ler',404],
  ['/api/motoristas',404],
] as const)('gate histórico rejeita remover HTTP %s (%s) sem transição aprovada',(path,status)=>{
  const anterior=openapi();
  const candidato=structuredClone(anterior);
  const op=candidato.paths[path].post as {responses:Record<number,unknown>};
  delete op.responses[status];
  expect(()=>checkCompatibility(anterior,candidato)).toThrow('Contrato existente alterado: POST '+path);
});

test.each(['rota','sucesso','perfis','autenticacao'] as const)('gate histórico protege %s fora da proposta de notificações',caso=>{
  const anterior=openapi();
  const candidato=structuredClone(anterior);
  const rota='/api/notificacoes/{id}/ler';
  const mutavel=candidato.paths as Record<string, {post:{responses:Record<number,unknown>;security?:unknown;'x-perfis'?:string[]}}>;
  const op=mutavel[rota].post;
  if(caso==='rota')delete mutavel[rota];
  if(caso==='sucesso')delete op.responses[200];
  if(caso==='perfis')op['x-perfis']=['ADM'];
  if(caso==='autenticacao')op.security=[];
  expect(()=>checkCompatibility(anterior,candidato)).toThrow('Contrato existente alterado: POST '+rota);
});

test.each([
  '/api/notificacoes/ler-todas',
  '/api/notificacoes/sincronizar',
] as const)('SCRUM-206 autoriza somente a transicao exata de %s', path => {
  const atual = openapi();
  const anterior = structuredClone(atual);
  type Operacao = {
    responses: Record<number, object>;
    security?: unknown;
    'x-perfis'?: string[];
  };
  const antes = anterior.paths[path].post as Operacao;
  const depois = atual.paths[path].post as Operacao;

  expect(Object.keys(depois.responses).sort()).toEqual(['200','401','405','500']);

  antes.responses[400] = { ...antes.responses[500], description: 'Falha atual HTTP 400' };
  antes.responses[404] = { ...antes.responses[500], description: 'Falha atual HTTP 404' };

  expect(() => checkCompatibility(anterior, atual)).not.toThrow();
  expect(() => checkCompatibility(atual, anterior)).toThrow();

  for (const mutate of [
    (op: Operacao) => { delete op.responses[200]; },
    (op: Operacao) => { delete op.responses[401]; },
    (op: Operacao) => { delete op.responses[405]; },
    (op: Operacao) => { delete op.responses[500]; },
    (op: Operacao) => { op.security = []; },
    (op: Operacao) => { op['x-perfis'] = ['ADM']; },
    (op: Operacao) => { op.responses[400] = antes.responses[400]; },
    (op: Operacao) => { op.responses[404] = antes.responses[404]; },
    (op: Operacao) => { op.responses[403] = antes.responses[401]; },
  ]) {
    const candidato = structuredClone(atual);
    mutate(candidato.paths[path].post as Operacao);
    expect(() => checkCompatibility(anterior, candidato)).toThrow();
  }
});
