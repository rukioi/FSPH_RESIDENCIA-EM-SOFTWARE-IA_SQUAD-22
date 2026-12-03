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
  for (const r of respostas.filter(r => r.ok)) {
    const criado = fornecedoresSchemas.RespostaFornecedor.parse(await r.json()).data;
    ids.push(criado.id);
    expect(criado).toMatchObject({ cnpj: '12ABC34501DE35', ativo: true });
  }
  expect(respostas.map(r => r.status).sort()).toEqual([201, 409]);
  const id = ids[0];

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
