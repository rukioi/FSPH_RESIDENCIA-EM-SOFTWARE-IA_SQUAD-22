import { inteiroAmbiente } from '../../config/environment.js';
import { registrarExecucaoParcialManutencao, registrarFalha } from '../../shared/logging/logger.js';
import { gerarLembretes } from './lembretes.repository.js';
import { processarAlertasManutencao } from '../manutencoes/manutencoes.alertas.js';

function agendarCiclo(executar: () => Promise<void>, intervalo: number) {
  let parado = false;
  let timer: NodeJS.Timeout | undefined;
  let atual: Promise<void>;

  const rodar = () => {
    if (parado) return;
    atual = executar().catch(registrarFalha).finally(() => {
      if (parado) return;
      timer = setTimeout(rodar, intervalo);
      timer.unref();
    });
  };

  rodar();
  return async () => {
    parado = true;
    clearTimeout(timer);
    await atual;
  };
}

/** Inicia ciclos independentes e interrompe ambos antes de drenar o trabalho em andamento. */
export function iniciarLembretes() {
  const antecedencia = inteiroAmbiente('LEMBRETE_ANTECEDENCIA_MINUTOS', 30, 10080);
  const intervalo = inteiroAmbiente('LEMBRETE_INTERVALO_SEGUNDOS', 60, 3600) * 1000;
  if (intervalo >= antecedencia * 60_000) throw new Error('Intervalo de lembretes deve ser inferior à antecedência.');
  let parando = false;
  const pararInstitucional = agendarCiclo(async () => {
    let total: number;
    do {
      total = await gerarLembretes(antecedencia);
    } while (!parando && total === 100);
  }, intervalo);

  const pararManutencao = process.env.MANUTENCAO_ALERTAS_ATIVOS === 'true'
    ? agendarCiclo(async () => {
      const resultado = await processarAlertasManutencao();
      if (resultado.falhas || resultado.adiadas || resultado.restantes) {
        registrarExecucaoParcialManutencao(resultado);
      }
    }, intervalo)
    : undefined;

  return async () => {
    parando = true;
    await Promise.all([pararInstitucional(), pararManutencao?.()]);
  };
}
