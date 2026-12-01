import { createHash } from 'node:crypto';

type Objeto = Record<string, unknown>;
const objeto = (v: unknown): Objeto | undefined =>
  v !== null && typeof v === 'object' && !Array.isArray(v) ? v as Objeto : undefined;
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const anoCivil = [{ not: { pattern: '^0000-' } }];
const semNul = '^[^\\u0000]*$';
const opaco = '^"[A-Za-z0-9_-]{36}"$';
const atual = '^"m1_[A-Za-z0-9_-]{33}"$';
const legado = '^"[M-O][A-Za-z0-9_-]{34}a"$';
const inicioImediato = { required: ['iniciarImediatamente'], properties: { iniciarImediatamente: { const: true } } };
const somenteCorretiva = { properties: { tipo: { const: 'CORRETIVA' } } };
const dialect = 'https://json-schema.org/draft/2020-12/schema';
const descAnterior = 'Versão retornada no detalhe. Ausente ou inválida: 400. Desatualizada: 409.';
const descAtual = 'Reenvie o ETag opaco do detalhe. Aceita m1_ e o legado base64url canônico de um instante UTC de seis casas decimais, validado pelo servidor. Ausente, fraco ou inválido: 400. Legado válido ou desatualizado: 409.';

// Fixa apenas a expressão da faixa BIGINT, sem hashes de endpoints ou componentes.
const hashFaixaBigint = '1d046e904dfd21e9bd62513d31f41dbf78739059b5277a87445ad116920bfc6d';
const camposId = new Set(['id', 'veiculoId', 'manutencaoId', 'autorId']);
const camposTexto = new Set(['q', 'descricao', 'prestador', 'observacoes']);
const componentes = new Set([
  'CadastroManutencao', 'EditarManutencao', 'TransicaoManutencao', 'RespostaManutencao',
  'ListaManutencoes', 'HistoricoManutencao', 'IndicadoresManutencao',
]);

function compararSchema(anterior: unknown, candidato: unknown, campo = ''): void {
  const de = objeto(anterior);
  const para = objeto(candidato);
  if (!de || !para) return;
  if (de.type === 'string' && para.type === 'string') {
    if (de.format === 'date' && !Object.hasOwn(de, 'allOf') && igual(para.allOf, anoCivil)) delete para.allOf;
    if (camposTexto.has(campo) && !Object.hasOwn(de, 'pattern') && para.pattern === semNul) delete para.pattern;
    if (camposId.has(campo) && de.maxLength === 20 && de.pattern === '^-?[0-9]+$' &&
        typeof para.pattern === 'string' && createHash('sha256').update(para.pattern).digest('hex') === hashFaixaBigint) {
      para.pattern = de.pattern;
    }
    if (campo === 'versao' && de.pattern === opaco && para.pattern === atual) para.pattern = de.pattern;
  }
  const propriedades = objeto(de.properties);
  const novas = objeto(para.properties);
  if (propriedades && novas) for (const [chave, tipo] of Object.entries(propriedades)) {
    compararSchema(tipo, novas[chave], chave);
  }
  compararSchema(de.items, para.items, campo);
  for (const uniao of ['anyOf', 'oneOf']) {
    const d = de[uniao];
    const p = para[uniao];
    if (Array.isArray(d) && Array.isArray(p) && d.length === p.length) {
      d.forEach((ramo, indice) => compararSchema(ramo, p[indice], campo));
    }
  }
}

/** Reconhece as restrições aprovadas antes da comparação integral do schema. */
export function transicaoSchemaManutencao(nome: string, anterior: Objeto, candidato: Objeto): void {
  if (!componentes.has(nome)) return;
  compararSchema(anterior, candidato);
  if (nome === 'CadastroManutencao' && !Object.hasOwn(anterior, 'if') && !Object.hasOwn(anterior, 'then') &&
      igual(candidato.if, inicioImediato) && igual(candidato.then, somenteCorretiva)) {
    delete candidato.if;
    delete candidato.then;
  }
}

const rotas = new Set([
  'get /api/manutencoes', 'post /api/manutencoes', 'get /api/manutencoes/indicadores',
  'get /api/manutencoes/{id}', 'patch /api/manutencoes/{id}', 'patch /api/manutencoes/{id}/status',
  'get /api/manutencoes/{id}/historico', 'get /api/veiculos/{id}/manutencoes',
]);

/** Reconhece as diferenças #26–30 antes da comparação integral da operação. */
export function transicaoOperacaoManutencao(rota: string, anterior: unknown, candidato: unknown): void {
  const de = objeto(anterior);
  const para = objeto(candidato);
  if (!rotas.has(rota) || !de || !para) return;
  if (Array.isArray(de.parameters) && Array.isArray(para.parameters)) {
    const novos = para.parameters;
    de.parameters.forEach((valor, i) => {
      const a = objeto(valor);
      const b = objeto(novos[i]);
      if (!a || !b || a.name !== b.name || a.in !== b.in) return;
      if (typeof a.name === 'string') compararSchema(a.schema, b.schema, a.name);
      if (a.name !== 'If-Match' || a.in !== 'header') return;
      const schema = objeto(b.schema);
      const antigo = objeto(a.schema);
      if (schema && antigo?.pattern === opaco && schema.pattern === opaco &&
          !Object.hasOwn(antigo, 'anyOf') && igual(schema.anyOf, [{ pattern: atual }, { pattern: legado }])) {
        delete schema.anyOf;
        if (a.description === descAnterior && b.description === descAtual) b.description = a.description;
      }
    });
  }
  const status = rota === 'post /api/manutencoes' ? '201' : '200';
  const cabecalho = (op: Objeto) => objeto(objeto(objeto(objeto(op.responses)?.[status])?.headers)?.ETag);
  const a = cabecalho(de);
  const b = cabecalho(para);
  if (a && b && igual(a.schema, { type: 'string' }) &&
      igual(b.schema, { $schema: dialect, type: 'string', pattern: atual })) b.schema = a.schema;
}
