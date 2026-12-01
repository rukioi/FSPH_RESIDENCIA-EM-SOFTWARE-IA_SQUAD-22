import { expect, type Locator } from '@playwright/test';

/** Escolhe pela interface pública do dropdown, conservando os valores enviados à API. */
export async function selecionarOpcao(controle: Locator, valor: string): Promise<void> {
  await controle.click();
  const lista = controle.page().getByRole('listbox').filter({ visible: true });
  await expect(lista).toBeVisible();
  const opcao = lista.getByRole('option').and(lista.locator('[data-value=' + JSON.stringify(valor) + ']'));
  await expect(opcao, 'Opção disponível no dropdown: ' + valor).toBeVisible();
  await opcao.click();
  await expect(lista).toBeHidden();
}
