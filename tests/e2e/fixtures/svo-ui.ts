import { expect, type Locator, type Route } from '@playwright/test';

/** Seleciona o candidato usando o grupo e o identificador retornado pela API. */
export async function selecionarRecurso(modal: Locator, rotulo: string, valor: string) {
  const grupo = modal.getByRole('group', { name: rotulo, exact: true });
  const controle = grupo.locator(`input[type="radio"][value="${valor}"]`);
  await expect(controle).toBeEnabled();
  await controle.locator('xpath=..').click();
  await expect(controle).toBeChecked();
}

/** A caixa compartilhada veio da main; respostas controladas não são evidência de integração. */
export async function responderNotificacoesVazias(route: Route) {
  const path = new URL(route.request().url()).pathname;
  if (path === '/api/notificacoes') {
    await route.fulfill({ json: { data: [], meta: { page: 1, limit: 20, total: 0, naoLidas: 0 } } });
    return true;
  }
  if (path === '/api/notificacoes/sincronizar') {
    await route.fulfill({ json: { data: { atualizadas: 0 } } });
    return true;
  }
  return false;
}
