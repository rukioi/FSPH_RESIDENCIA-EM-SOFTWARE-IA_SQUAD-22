import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { cadastrarManutencao, consultaManutencao, editarManutencao, ifMatchManutencao,
  manutencaoId } from '../../src/modules/manutencoes/manutencoes.schemas.js';

const Ajv = createRequire(import.meta.url)('ajv') as new () => {
  compile(schema: object): (value: unknown) => boolean;
};
const ajv = new Ajv();
const spec = parse(readFileSync(new URL('../../../docs/api/openapi.yaml', import.meta.url), 'utf8'));
const schemas = spec.components.schemas;
const valida = (schema: object) => ajv.compile(JSON.parse(JSON.stringify(schema, (key, value) =>
  key === '$schema' ? undefined : value)));
const cadastro = { tipo: 'PREVENTIVA', descricao: 'Revisão', entrada: '2028-02-29',
  conclusaoPrevista: '2028-03-01', quilometragem: 0, veiculoId: '-27003' };
const pares = (runtime: { safeParse: (value: unknown) => { success: boolean } }, schema: object,
  casos: [unknown, boolean][]) => {
  const publicado = valida(schema);
  for (const [valor, valido] of casos) {
    expect(runtime.safeParse(valor).success, JSON.stringify(valor)).toBe(valido);
    expect(publicado(valor), JSON.stringify(valor)).toBe(valido);
  }
};
const parametros = spec.paths['/api/manutencoes'].get.parameters as { name: string; schema: object }[];
const parametro = (name: string) => parametros.find(p => p.name === name)!.schema;

test('datas civis excluem ano zero e preservam o calendário', () => {
  pares(cadastrarManutencao, schemas.CadastroManutencao, [
    [cadastro, true], [{ ...cadastro, entrada: '0000-01-01' }, false],
    [{ ...cadastro, entrada: '2027-02-29' }, false],
  ]);
  const inicio = valida(parametro('inicio'));
  expect(inicio('0000-01-01')).toBe(false);
  expect(inicio('2028-02-29')).toBe(true);
});

test('início imediato verdadeiro é exclusivo da corretiva', () => {
  pares(cadastrarManutencao, schemas.CadastroManutencao, [
    [cadastro, true], [{ ...cadastro, iniciarImediatamente: false }, true],
    [{ ...cadastro, iniciarImediatamente: true }, false],
    [{ ...cadastro, tipo: 'CORRETIVA', iniciarImediatamente: true }, true],
  ]);
});

test('textos recusam NUL e preservam null nos campos opcionais', () => {
  const nul = 'a' + String.fromCharCode(0) + 'b';
  pares(editarManutencao, schemas.EditarManutencao, [
    [{ descricao: nul }, false], [{ prestador: nul }, false], [{ observacoes: nul }, false],
    [{ prestador: null, observacoes: null }, true], [{ descricao: 'a\nb' }, true],
  ]);
  expect(consultaManutencao.safeParse({ q: nul }).success).toBe(false);
  expect(valida(parametro('q'))(nul)).toBe(false);
});

test('If-Match mantém os formatos de transporte e o ETag de saída emite somente m1_', () => {
  const atual = '"' + 'm1_' + 'a'.repeat(33) + '"';
  const legado = '"' + Buffer.from('2026-12-01T12:00:00.000000Z').toString('base64url') + '"';
  const desconhecido = '"' + 'a'.repeat(36) + '"';
  for (const path of ['/api/manutencoes/{id}', '/api/manutencoes/{id}/status']) {
    const header = spec.paths[path].patch.parameters.find((p: { name: string }) => p.name === 'If-Match');
    expect(header.required).toBe(true);
    pares(ifMatchManutencao, header.schema, [[atual, true], [legado, true], [desconhecido, false],
      ['W/' + atual, false], [atual.slice(1), false]]);
    const etag = spec.paths[path].patch.responses['200'].headers.ETag.schema;
    expect(valida(etag)(atual)).toBe(true);
    expect(valida(etag)(legado)).toBe(false);
  }
});

test('identificadores textuais respeitam a faixa BIGINT com sinal', () => {
  const casos: [unknown, boolean][] = [
    ['-9223372036854775808', true], ['9223372036854775807', true],
    ['-9223372036854775809', false], ['9223372036854775808', false],
    ['-27003', true], ['0000000000000000001', true], ['123\n', false], [1, false],
  ];
  for (const schema of [parametro('veiculoId'), schemas.CadastroManutencao.properties.veiculoId,
    spec.paths['/api/manutencoes/{id}'].get.parameters.find((p: { name: string }) => p.name === 'id').schema]) {
    pares(manutencaoId, schema, casos);
  }
});
