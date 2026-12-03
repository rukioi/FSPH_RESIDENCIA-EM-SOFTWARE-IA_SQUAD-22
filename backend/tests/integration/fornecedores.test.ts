import { afterAll, beforeAll, expect, test } from 'vitest';
import type { AddressInfo } from 'node:net';
import { verifiedSql } from '../../src/database/scripts/verify-test-db.js';
import { criarJwt } from '../../src/security/jwt.js';
import { createApp } from '../../src/app.js';
import { fornecedoresSchemas } from '../../src/modules/fornecedores/fornecedores.schemas.js';

const adminDb = await verifiedSql(true);
const server = createApp();
let base: string;
let gestor: string;
let atendente: string;
const ids: string[] = [];
const fornecedor = {
  razao_social: 'Fixture T290 Locadora Ltda', nome_fantasia: 'Fixture T290',
  cnpj: '12.ABC.345/01DE-35', telefone: '00000000000',
  email: 'fixture-t290@example.invalid', endereco: 'Endereço de teste',
};

beforeAll(async () => {
  const [g] = await adminDb`SELECT id FROM public.usuario WHERE ativo AND perfil = 'GESTOR_FROTA' AND id < 0 LIMIT 1`;
  const [a] = await adminDb`SELECT id FROM public.usuario WHERE ativo AND perfil = 'ATENDENTE_SVO' AND id < 0 LIMIT 1`;
  gestor = await criarJwt({ id: g.id, perfil: 'GESTOR_FROTA' });
  atendente = await criarJwt({ id: a.id, perfil: 'ATENDENTE_SVO' });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
});

afterAll(async () => {
  try {
    await adminDb`DELETE FROM public.veiculo WHERE placa = 'T290001' AND modelo IN ('Fixture locado', 'Fixture editado')`;
    await adminDb`DELETE FROM public.veiculo WHERE placa = 'T292001' AND modelo = 'Fixture T292 locado'`;
    for (const id of ids) {
      await adminDb`DELETE FROM public.log_atividade WHERE tipo_evento IN ('fornecedor_criado', 'fornecedor_editado')
        AND descricao IN (${'Cadastrou fornecedor ID ' + id}, ${'Atualizou fornecedor ID ' + id})`;
      await adminDb`DELETE FROM public.fornecedor_locacao WHERE id = ${id}`;
    }
  } finally {
    await adminDb.end();
    if (server.listening) await new Promise<void>((resolve, reject) => server.close(e => e ? reject(e) : resolve()));
  }
});

test('a paginação é estável, conflito de edição preserva dados e reativação permite novo vínculo', async () => {
  async function cadastrar(razao_social: string, cnpj: string, ativo: boolean) {
    const resposta = await chamar('', 'POST', { ...fornecedor, razao_social, nome_fantasia: razao_social, cnpj, ativo });
    expect(resposta.status).toBe(201);
    const registro = fornecedoresSchemas.RespostaFornecedor.parse(await resposta.json()).data;
    ids.push(registro.id);
    return registro;
  }

  const segundo = await cadastrar('Fixture T292 Beta', '12345678000195', true);
  const primeiro = await cadastrar('Fixture T292 Alfa', '11222333000181', false);
  for (const [pagina, id] of [[1, primeiro.id], [2, segundo.id]] as const) {
    const resposta = await chamar(`?busca=Fixture%20T292&page=${pagina}&limit=1`);
    expect(resposta.status).toBe(200);
    expect(fornecedoresSchemas.ListaFornecedores.parse(await resposta.json())).toMatchObject({
      data: [{ id, total_veiculos: 0 }], meta: { page: pagina, limit: 1, total: 2 },
    });
  }

  const conflito = await chamar('/' + primeiro.id, 'PATCH', { cnpj: segundo.cnpj, ativo: true });
  expect(conflito.status).toBe(409);
  expect(await conflito.json()).toMatchObject({ error: { code: 'CNPJ_DUPLICADO' } });
  const aposConflito = await chamar('/' + primeiro.id);
  expect(fornecedoresSchemas.DetalheFornecedor.parse(await aposConflito.json()).data)
    .toMatchObject({ cnpj: primeiro.cnpj, ativo: false, total_veiculos: 0 });

  const entrada = { placa: 'T292001', modelo: 'Fixture T292 locado', marca: 'Fixture', ano: 2026, vinculo: 'LOCADO', fornecedor_locacao_id: primeiro.id };
  const bloqueado = await requisicao('/api/veiculos', 'POST', entrada);
  expect(bloqueado.status).toBe(409);
  expect(await bloqueado.json()).toMatchObject({ error: { code: 'FORNECEDOR_INATIVO' } });
  expect((await chamar('/' + primeiro.id, 'PATCH', { ativo: true })).status).toBe(200);
  const locado = await requisicao('/api/veiculos', 'POST', entrada);
  expect(locado.status).toBe(201);
  const detalhe = await chamar('/' + primeiro.id);
  expect(fornecedoresSchemas.DetalheFornecedor.parse(await detalhe.json()).data)
    .toMatchObject({ ativo: true, total_veiculos: 1, veiculos: [{ placa: entrada.placa }] });
});

function chamar(path = '', method = 'GET', dados?: unknown, token = gestor) {
  return requisicao('/api/fornecedores' + path, method, dados, token);
}

function requisicao(path: string, method: string, dados?: unknown, token = gestor) {
  return fetch(base + path, {
    method,
    headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), 'Content-Type': 'application/json' },
    body: dados === undefined ? undefined : JSON.stringify(dados),
  });
}

test('fornecedores restringem acesso e registram cadastro, pesquisa, detalhe e edição no banco', async () => {
  expect((await chamar('', 'GET', undefined, '')).status).toBe(401);
  expect((await chamar('', 'GET', undefined, atendente)).status).toBe(403);
  expect((await chamar('?limit=1&limit=2')).status).toBe(400);
  const invalido = await chamar('', 'POST', { ...fornecedor, cnpj: '12.ABC.345/01DE-00' });
  expect(invalido.status).toBe(400);
  expect(await invalido.json()).toMatchObject({ error: { code: 'CNPJ_INVALIDO' } });

  const respostas = await Promise.all([
    chamar('', 'POST', fornecedor),
    chamar('', 'POST', { ...fornecedor, cnpj: '12abc34501de35' }),
  ]);
  const criados = await Promise.all(respostas.filter(r => r.ok).map(async r => {
    const criado = fornecedoresSchemas.RespostaFornecedor.parse(await r.json()).data;
    ids.push(criado.id);
    return criado;
  }));
  expect(respostas.map(r => r.status).sort()).toEqual([201, 409]);
  expect(criados).toMatchObject([{ cnpj: '12ABC34501DE35', ativo: true }]);
  const [{ id }] = criados;

  const lista = await chamar('?busca=12.ABC.345%2F01DE-35&situacao=ATIVO');
  expect(fornecedoresSchemas.ListaFornecedores.parse(await lista.json())).toMatchObject({
    data: [{ id, total_veiculos: 0 }], meta: { page: 1, limit: 20, total: 1 },
  });

  const entradaVeiculo = { placa: 'T290001', modelo: 'Fixture locado', marca: 'Fixture', ano: 2026, vinculo: 'LOCADO' };
  const rotaVeiculos = '/api/veiculos';
  expect((await requisicao(rotaVeiculos, 'POST', { ...entradaVeiculo, fornecedor_locacao_id: '9223372036854775807' })).status).toBe(404);
  const cadastro = await requisicao(rotaVeiculos, 'POST', { ...entradaVeiculo, fornecedor_locacao_id: id });
  expect(cadastro.status).toBe(201);
  const { data: veiculo } = await cadastro.json();
  expect(veiculo).toMatchObject({ fornecedor_locacao_id: id, fornecedor_locacao: fornecedor.razao_social });
  const rotaVeiculo = rotaVeiculos + '/' + veiculo.id;
  const listaSvo = await (await requisicao(rotaVeiculos, 'GET', undefined, atendente)).json();
  expect(listaSvo.data.find((v: { id: string }) => v.id === veiculo.id)).not.toHaveProperty('fornecedor_locacao_id');
  expect((await chamar('/' + id, 'PATCH', { ativo: false })).status).toBe(200);
  const detalhe = fornecedoresSchemas.DetalheFornecedor.parse(await (await chamar('/' + id)).json());
  expect(detalhe.data).toMatchObject({
    id, ativo: false, total_veiculos: 1, veiculos: [{ id: veiculo.id, placa: 'T290001' }],
  });
  expect((await requisicao(rotaVeiculo, 'PATCH', { fornecedor_locacao_id: id, modelo: 'Fixture editado' })).status).toBe(200);
  const legado = await requisicao(rotaVeiculo, 'PATCH', { fornecedor_locacao: 'Locadora informada em texto' });
  expect((await legado.json()).data).not.toHaveProperty('fornecedor_locacao_id');
  expect((await requisicao(rotaVeiculo, 'PATCH', { fornecedor_locacao_id: id })).status).toBe(409);
  const proprio = await requisicao(rotaVeiculo, 'PATCH', { vinculo: 'PROPRIO' });
  expect((await proprio.json()).data).toMatchObject({ vinculo: 'PROPRIO', fornecedor_locacao: null });
  expect(fornecedoresSchemas.ListaFornecedores.parse(await (await chamar('?busca=Fixture%20T290&situacao=ATIVO')).json()).meta.total).toBe(0);
  expect((await chamar('/9223372036854775807')).status).toBe(404);

  const [auditado] = await adminDb`SELECT count(*)::int AS total FROM public.log_atividade
    WHERE descricao IN (${'Cadastrou fornecedor ID ' + id}, ${'Atualizou fornecedor ID ' + id})`;
  expect(auditado.total).toBe(2);
});
