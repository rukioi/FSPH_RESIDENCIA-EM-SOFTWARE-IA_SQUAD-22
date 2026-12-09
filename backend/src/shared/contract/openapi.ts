import { z } from 'zod';
import { ifMatchManutencao, manutencaoId, schemaETagManutencao } from '../../modules/manutencoes/manutencoes.schemas.js';
import { operations, schemas, possuiValidacaoRuntime } from './registry.js';

/** Gera OpenAPI 3.1 exclusivamente dos schemas puros, sem importar aplicação, ambiente ou pool. */
export function openapi() {
  const components = Object.fromEntries(Object.entries(schemas).map(([name,schema]) => {
    const { $schema: _dialect, ...json } = z.toJSONSchema(schema, { io: 'input' });
    void _dialect;
    return [name, name === 'EditarManutencao' ? { ...json, minProperties: 1 } : json];
  }));
  const ref = (name: string) => ({ $ref: '#/components/schemas/' + name });
  const paths: Record<string, Record<string, unknown>> = {};
  for (const operation of operations) {
    const parameters: unknown[] = (operation.query ?? []).map(q=>({name:q.name,in:'query',required:q.required,schema:z.toJSONSchema(q.schema)}));
    if (operation.path.includes('{id}')) parameters.push({name:'id',in:'path',required:true,schema:operation.modulo==='manutencoes'?z.toJSONSchema(manutencaoId):{type:'string',pattern:operation.modulo==='viagens'?'^-?[0-9]+$':'^[0-9]+$'},description:'Identificador no caminho atual; limites numéricos variam por módulo.'});
    if (operation.path.includes('{registroId}')) parameters.push({name:'registroId',in:'path',required:true,schema:{type:'string',pattern:'^[0-9]+$'},description:'Identificador do registro do motorista no caminho.'});
    const response = (name: string, description: string) => ({ description, headers: {'X-Request-Id':{description:'UUID gerado pelo servidor; IDs recebidos não são confiados.',schema:{type:'string',format:'uuid'}}}, content:{'application/json':{schema:ref(name)}} });
    const responses: Record<string, unknown> = { [operation.status]: response(operation.response,'Sucesso no formato atual') };
    if (operation.modulo === 'manutencoes') {
      if (operation.method === 'patch') parameters.push({
        name: 'If-Match', in: 'header', required: true, schema: z.toJSONSchema(ifMatchManutencao),
        description: 'Reenvie o ETag opaco do detalhe. Aceita m1_ e o legado base64url canônico de um instante UTC de seis casas decimais, validado pelo servidor. Ausente, fraco ou inválido: 400. Legado válido ou desatualizado: 409.',
      });
      const headers = (responses[operation.status] as {headers: Record<string,unknown>}).headers;
      if (operation.response === 'RespostaManutencao') headers.ETag = {schema: z.toJSONSchema(schemaETagManutencao), description:'Versão opaca retornada também em data.versao.'};
      if (operation.method === 'post') headers.Location = {schema: {type:'string'}, description:'Caminho da ocorrência após criação e commit.'};
    }
    if (['ComprovanteAbastecimento','EvidenciaArquivo'].includes(operation.response)) {
      (responses[operation.status] as {content: unknown}).content = { 'image/jpeg': {schema:{type:'string',format:'binary'}}, 'image/png': {schema:{type:'string',format:'binary'}} };
    }
    if (['ArquivoAnexo','ComprovanteAbastecimento','ArquivoMulta'].includes(operation.response)) {
      (responses[operation.status] as {content: unknown}).content = Object.fromEntries(
        ['application/pdf','image/jpeg','image/png'].map(tipo=>[tipo,{schema:{type:'string',format:'binary'}}]));
    }
    for (const status of operation.errors) {
      responses[status] = response('Erro','Falha atual HTTP ' + status);
    }
    responses[405] = { ...response('Erro','Método não permitido antes da autenticação'), headers:{Allow:{schema:{type:'string'}},'X-Request-Id':{schema:{type:'string'}}} };
    if (operation.errors.includes(429)) (responses[429] as {headers: Record<string,unknown>}).headers['Retry-After'] = {schema:{type:'string'},description:'Segundos até nova tentativa.'};
    const content: Record<string,unknown> = operation.body ? {'application/json':{schema:ref(operation.body)}} : {};
    if (operation.modulo === 'manutencoes' && operation.body) {
      const examples = {
        CadastroManutencao: { veiculoId: '-27003', tipo: 'CORRETIVA', descricao: 'Serviço sintético',
          entrada: '2026-12-10', conclusaoPrevista: '2026-12-10', quilometragem: 0, custo: null },
        EditarManutencao: { custo: '0.00' },
        TransicaoManutencao: { acao: 'REATIVAR', destino: 'AGENDADA', alteracoes: { entrada: '2026-12-10' } },
      };
      const example = examples[operation.body as keyof typeof examples];
      content['application/json'] = {schema: ref(operation.body), example};
    }
    if (operation.modulo === 'documentos' && operation.body) content['multipart/form-data'] = {schema:{allOf:[ref(operation.body),{type:'object',properties:{arquivo:{type:'string',format:'binary'}},required:['arquivo']}]}};
    if (operation.modulo === 'multas' && operation.body) {
      content['multipart/form-data'] = {schema:{allOf:[ref(operation.body),{type:'object',properties:{arquivo:{type:'string',format:'binary'}}}]}};
    }
    if (operation.multipart && operation.body) {
      delete content['application/json'];
      const schema = components[operation.body];
      content['multipart/form-data'] = {schema:{...schema,
        properties:{...schema.properties,arquivo:{type:'string',format:'binary'}},
        required:[...(schema.required??[]),'arquivo']}};
    }
    (paths[operation.path] ??= {})[operation.method] = {
      operationId:operation.id,tags:[operation.modulo],description:operation.notes,
      security:operation.perfis.length ? [{bearerAuth:[]}] : [],'x-perfis':operation.perfis,
      'x-runtime-validation':possuiValidacaoRuntime(operation),parameters,
      ...(operation.body ? {requestBody:{required:true,content}} : {}),responses,
    };
  }
  return {openapi:'3.1.0',info:{title:'FSPH — API existente',version:'0.1.0',description:'Contrato global #32. Legados delimitados no manifesto; não define funcionalidades futuras.'},
    paths,components:{securitySchemes:{bearerAuth:{type:'http',scheme:'bearer',bearerFormat:'JWT'}},schemas:components}};
}
