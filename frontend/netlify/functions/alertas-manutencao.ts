import { executarAlertasManutencaoAgendados } from '../../../backend/src/modules/notificacoes/scheduled-jobs.service.js';

export default async function handler(): Promise<void> {
  await executarAlertasManutencaoAgendados();
}
