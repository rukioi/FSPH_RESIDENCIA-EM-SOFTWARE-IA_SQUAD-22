import { expect, test, vi } from 'vitest';
import type { AddressInfo } from 'node:net';
import { createApp } from '../../src/app.js';
import * as fotos from '../../src/modules/veiculos/veiculos.foto.controller.js';
import { schemas } from '../../src/shared/contract/registry.js';
import { prepararAnexos } from '../helpers/documentos-fixture.js';

test('foto aceita antes da perda da resposta é relida e reenviada sem duplicar a chave', async () => {
  const fixture = await prepararAnexos();
  const server = createApp();
  const fetchLocal = globalThis.fetch;
  const objetos = new Map<string, Uint8Array>();
  const bytes = Buffer.from([255, 216, 255, 0, 255, 217]);
  let envAtivo = false;
  try {
    await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
    const url = base + '/api/veiculos/92194/foto';
    const headers = { Authorization: 'Bearer ' + fixture.tokens.ADM, 'Content-Type': 'application/json' };
    const payload = { tipo: 'image/jpeg', dadosBase64: bytes.toString('base64') };
    const estado = () => fixture.sql`SELECT (SELECT md5(to_jsonb(v)::text) FROM veiculo v WHERE id=92194) AS veiculo,
      (SELECT count(*)::int FROM anexo WHERE veiculo_id=92194) AS anexos,
      (SELECT count(*)::int FROM log_atividade WHERE usuario_id=92194) AS auditoria`;
    const antes = await estado();
    let envios = 0;
    vi.stubEnv('SUPABASE_STORAGE_URL', 'https://fixture.s11.supabase.co');
    vi.stubEnv('SUPABASE_STORAGE_SERVICE_KEY', 'fixture-transport');
    envAtivo = true;
    vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
      const destino = new URL(input);
      expect(destino.origin).toBe('https://fixture.s11.supabase.co');
      const chave = destino.pathname.replace('/object/authenticated/', '/object/');
      if (init?.method === 'POST') {
        expect(new Headers(init.headers).get('x-upsert')).toBe('true');
        objetos.set(chave, new Uint8Array(init.body as Uint8Array));
        if (++envios === 1) throw new TypeError('Resposta perdida após confirmação no provedor simulado');
        return new Response('{}', { status: 200 });
      }
      const objeto = objetos.get(chave);
      if (!objeto) return new Response(null, { status: 404 });
      return new Response(new Uint8Array(objeto), { headers: { 'Content-Type': 'image/jpeg' } });
    });
    for(const method of ['GET','PUT'] as const){
      const body=method==='PUT'?JSON.stringify(payload):undefined;
      expect((await fetchLocal(url,{method,body})).status).toBe(401);
      const negado=await fetchLocal(url,{method,body,headers:{...headers,
        Authorization:'Bearer '+fixture.tokens[method==='GET'?'MOTORISTA':'ATENDENTE_SVO']}});
      expect(negado.status).toBe(403);
      expect((await fetchLocal(base+'/api/veiculos/9223372036854775807/foto',{method,body,headers})).status).toBe(404);
      const falha=vi.spyOn(fotos,method==='GET'?'consultarFoto':'salvarFoto').mockRejectedValueOnce(new Error('fixture privada'));
      try{
        const erro=await fetchLocal(url,{method,body,headers});
        expect(erro.status).toBe(500);
        expect(await erro.text()).not.toContain('fixture privada');
      }finally{falha.mockRestore();}
    }
    const metodo=await fetchLocal(url,{method:'DELETE',headers});
    expect(metodo.status).toBe(405);
    expect(metodo.headers.get('allow')?.split(',').map(x=>x.trim()).sort()).toEqual(['GET','PUT']);
    const ausente=await fetchLocal(url,{headers});
    expect(ausente.status).toBe(200);
    expect(await ausente.json()).toEqual({data:{foto:null}});
    vi.stubEnv('SUPABASE_STORAGE_SERVICE_KEY','');
    const indisponivel=await fetchLocal(url,{headers});
    expect(indisponivel.status).toBe(503);
    vi.stubEnv('SUPABASE_STORAGE_SERVICE_KEY','fixture-transport');
    for(const [type,body,status] of [
      ['text/plain','fixture',415],
      ['application/json',JSON.stringify({tipo:'image/svg+xml',dadosBase64:'AA=='}),400],
      ['application/json',JSON.stringify({tipo:'image/jpeg',dadosBase64:'A'.repeat(1450001)}),413],
    ] as const){
      const res=await fetchLocal(url,{method:'PUT',headers:{...headers,'Content-Type':type},body});
      expect(res.status).toBe(status);
    }
    expect(objetos.size).toBe(0);
    expect(await estado()).toEqual(antes);
    const enviar = () => fetchLocal(url, { method: 'PUT', headers, body: JSON.stringify(payload) });
    const primeiro = await enviar();
    expect(primeiro.status).toBe(503);
    expect(await primeiro.json()).toMatchObject({ error: { code: 'FOTOS_INDISPONIVEIS' } });
    expect(objetos.size).toBe(1);
    const leitura = await fetchLocal(url, { headers });
    expect(leitura.status).toBe(200);
    expect(await leitura.json()).toEqual({ data: { foto: payload } });
    const retry = await enviar();
    expect(retry.status).toBe(200);
    const confirmada=await retry.json();
    expect(schemas.FotoVeiculoResposta.parse(confirmada)).toEqual(confirmada);
    expect(confirmada).toEqual({ data: { foto: payload } });
    expect(envios).toBe(2);
    expect([...objetos.keys()]).toEqual(['/storage/v1/object/veiculos-fotos/92194']);
    expect(await estado()).toEqual(antes);
  } finally {
    if (envAtivo) { vi.unstubAllGlobals(); vi.unstubAllEnvs(); }
    if (server.listening) await new Promise<void>(resolve => server.close(() => resolve()));
    await fixture.limpar();
  }
});
