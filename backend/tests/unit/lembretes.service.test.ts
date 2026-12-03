import {afterEach,expect,test,vi} from 'vitest';
const mocks=vi.hoisted(()=>({gerar:vi.fn(),falha:vi.fn(), alertas:vi.fn()}));
vi.mock('../../src/modules/notificacoes/lembretes.repository.js',()=>({gerarLembretes:mocks.gerar}));
vi.mock('../../src/shared/logging/logger.js',()=>({registrarFalha:mocks.falha}));
vi.mock('../../src/modules/manutencoes/manutencoes.alertas.js',()=>({processarAlertasManutencao:mocks.alertas}));
import {iniciarLembretes,processarLoteLembretes} from '../../src/modules/notificacoes/lembretes.service.js';
afterEach(()=>{vi.useRealTimers();vi.unstubAllEnvs();vi.clearAllMocks();});
test('Netlify processa um lote por disparo e deixa o excedente para o próximo minuto',async()=>{
  vi.stubEnv('LEMBRETE_ANTECEDENCIA_MINUTOS','30');
  vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS','60');
  mocks.gerar.mockResolvedValue(100);
  await expect(processarLoteLembretes()).resolves.toEqual({emitidas:100,restantes:true});
  expect(mocks.gerar).toHaveBeenCalledOnce();
  expect(mocks.gerar).toHaveBeenCalledWith(30);
});
test('Netlify recusa intervalo configurado diferente do cron de um minuto',async()=>{
  vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS','120');
  await expect(processarLoteLembretes()).rejects.toThrow('60 segundos');
  expect(mocks.gerar).not.toHaveBeenCalled();
});
test('verifica imediatamente, repete sem sobreposicao e para',async()=>{
  vi.useFakeTimers();vi.stubEnv('LEMBRETE_ANTECEDENCIA_MINUTOS','30');vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS','60');
  mocks.gerar.mockResolvedValue(0);const parar=iniciarLembretes();await vi.advanceTimersByTimeAsync(0);
  expect(mocks.gerar).toHaveBeenCalledTimes(1);expect(mocks.gerar).toHaveBeenCalledWith(30);
  await vi.advanceTimersByTimeAsync(60000);expect(mocks.gerar).toHaveBeenCalledTimes(2);
  await parar();await vi.advanceTimersByTimeAsync(120000);expect(mocks.gerar).toHaveBeenCalledTimes(2);
});
test('reinicializacao verifica novamente e erros nao interrompem o ciclo',async()=>{
  vi.useFakeTimers();vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS','60');mocks.gerar.mockRejectedValueOnce(new Error('fixture')).mockResolvedValue(0);
  const parar=iniciarLembretes();await vi.advanceTimersByTimeAsync(0);expect(mocks.falha).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(60000);expect(mocks.gerar).toHaveBeenCalledTimes(2);await parar();
  const pararDeNovo=iniciarLembretes();await vi.advanceTimersByTimeAsync(0);expect(mocks.gerar).toHaveBeenCalledTimes(3);await pararDeNovo();
});

test('aguarda processamento ativo antes de repetir ou encerrar',async()=>{
  vi.useFakeTimers();vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS','1');
  let liberar:(v:number)=>void=()=>{};mocks.gerar.mockImplementationOnce(()=>new Promise<number>(resolve=>{liberar=resolve;}));
  const parar=iniciarLembretes();await vi.advanceTimersByTimeAsync(5000);expect(mocks.gerar).toHaveBeenCalledTimes(1);
  let terminou=false;const encerramento=parar().then(()=>{terminou=true;});await Promise.resolve();expect(terminou).toBe(false);
  liberar(0);await encerramento;expect(terminou).toBe(true);await vi.advanceTimersByTimeAsync(5000);expect(mocks.gerar).toHaveBeenCalledTimes(1);
});

test('rejeita intervalo igual ou superior a janela de antecedencia',()=>{
  vi.stubEnv('LEMBRETE_ANTECEDENCIA_MINUTOS','1');
  for(const intervalo of ['60','61']) { vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS',intervalo); expect(()=>iniciarLembretes()).toThrow(); }
  expect(mocks.gerar).not.toHaveBeenCalled();
});

test('mantém a janela institucional enquanto manutenção está bloqueada e drena ambos os ciclos', async () => {
  vi.useFakeTimers();
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', 'true');
  vi.stubEnv('LEMBRETE_ANTECEDENCIA_MINUTOS', '1');
  vi.stubEnv('LEMBRETE_INTERVALO_SEGUNDOS', '59');
  const inicio = Date.now();
  const lembretes = new Set<string>();
  let rejeitar!: (reason: Error) => void;
  let liberarInstitucional!: (total: number) => void;
  mocks.alertas.mockImplementationOnce(() => new Promise<void>((_resolve, reject) => {
    rejeitar = reject;
  }));
  mocks.gerar.mockImplementation(async () => {
    const falta = inicio + 65_000 - Date.now();
    if (falta > 0 && falta <= 60_000) lembretes.add('viagem');
    return 0;
  });
  const parar = iniciarLembretes();
  await vi.advanceTimersByTimeAsync(59_000);
  expect([...lembretes]).toEqual(['viagem']);
  expect(mocks.alertas).toHaveBeenCalledOnce();
  mocks.gerar.mockImplementationOnce(() => new Promise<number>(resolve => {
    liberarInstitucional = resolve;
  }));
  await vi.advanceTimersByTimeAsync(59_000);
  let encerrado = false;
  const encerramento = parar().then(() => { encerrado = true; });
  // A falha de manutenção durante a drenagem não encerra o ciclo institucional.
  rejeitar(new Error("falha de manutenção"));
  await vi.advanceTimersByTimeAsync(0);
  expect(encerrado).toBe(false);
  expect(mocks.falha).toHaveBeenCalledOnce();
  liberarInstitucional(0);
  await encerramento;
  await vi.advanceTimersByTimeAsync(120_000);
  expect(mocks.gerar).toHaveBeenCalledTimes(3);
  expect(mocks.alertas).toHaveBeenCalledOnce();
});

test('aguarda a manutenção mesmo quando o ciclo institucional já terminou', async () => {
  vi.useFakeTimers();
  vi.stubEnv('MANUTENCAO_ALERTAS_ATIVOS', 'true');
  let liberar!: () => void;
  mocks.alertas.mockImplementationOnce(() => new Promise(resolve => {
    liberar = () => resolve({ emitidas: 0, falhas: 0, adiadas: 0, restantes: false });
  }));
  mocks.gerar.mockResolvedValue(0);
  const parar = iniciarLembretes();
  await vi.advanceTimersByTimeAsync(0);
  let terminou = false;
  const drenagem = parar().then(() => { terminou = true; });
  await vi.advanceTimersByTimeAsync(120_000);
  expect(terminou).toBe(false);
  expect(mocks.gerar).toHaveBeenCalledOnce();
  expect(mocks.alertas).toHaveBeenCalledOnce();
  liberar();
  await drenagem;
  expect(terminou).toBe(true);
});
