import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { verifiedSql } from '../../backend/src/database/scripts/verify-test-db.js';
import { selecionarOpcao } from './fixtures/controls';

type Banco = Awaited<ReturnType<typeof verifiedSql>>;
const nome = 'Locadora Horizonte Ltda.';
const emails = ['horizonte@example.invalid', 'pationorte@example.invalid', 'rotaazul@example.invalid', 'litoralfrota@example.invalid'];
let banco: Banco;
let fornecedorId: string;
let gestor: string;
let adm: string;

async function token(request: APIRequestContext, perfil: string) {
  const login = await request.post('/api/auth/login', { data: { email: `t1-${perfil}@example.invalid`, senha: 'T1-fixture-2026!' } });
  expect(login.status()).toBe(200);
  return (await login.json()).token as string;
}

async function limpar(sql: Banco) {
  await sql`DELETE FROM public.veiculo WHERE placa = 'T291A01' AND marca = 'Fixture T291'`;
  const ids = await sql<{ id: string }[]>`SELECT id FROM public.fornecedor_locacao WHERE email IN ${sql(emails)}`;
  for (const { id } of ids) {
    await sql`DELETE FROM public.log_atividade WHERE tipo_evento IN ('fornecedor_criado', 'fornecedor_editado')
      AND descricao IN (${'Cadastrou fornecedor ID ' + id}, ${'Atualizou fornecedor ID ' + id})`;
  }
  await sql`DELETE FROM public.fornecedor_locacao WHERE email IN ${sql(emails)}`;
}

test.beforeAll(async ({ request }) => {
  gestor = await token(request, 'gestor_frota');
  adm = await token(request, 'adm');
  banco = await verifiedSql(true);
  await limpar(banco);
  const registros = await banco<{ id: string }[]>`INSERT INTO public.fornecedor_locacao
    (razao_social,nome_fantasia,cnpj,telefone,email,endereco,ativo) VALUES
    (${nome}, 'Horizonte Frotas', 'FSPH0000000107', '(79) 3000-0101', ${emails[0]}, 'Rua das Palmeiras, 120, Aracaju', true),
    ('Mobilidade Pátio Norte S.A.', 'Pátio Norte', 'FSPH0000000298', '(79) 3000-0102', ${emails[1]}, 'Av. do Contorno, 310, Aracaju', true),
    ('Rota Azul Locação Ltda.', 'Rota Azul', 'FSPH0000000379', '(79) 3000-0103', ${emails[2]}, 'Rua do Porto, 67, Aracaju', false) RETURNING id`;
  fornecedorId = registros[0].id;
});

test.afterAll(async () => {
  if (!banco) return;
  try { await limpar(banco); } finally { await banco.end(); }
});

async function entrar(page: Page, credencial: string, destino: string) {
  await page.goto('/login');
  await page.evaluate(valor => sessionStorage.setItem('token', valor), credencial);
  await page.goto(destino);
}

async function semRolagemHorizontal(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
}

for (const largura of [390, 768, 1280]) {
  test(`catálogo e formulário seguem o layout em ${largura}px`, async ({ page }, info) => {
    await page.setViewportSize({ width: largura, height: 940 });
    await entrar(page, gestor, '/gestor/fornecedores');
    await expect(page.getByRole('heading', { name: 'Fornecedores', exact: true })).toBeVisible();
    await expect(page.getByText(nome, { exact: true })).toBeVisible();
    await expect(page.getByText('3 fornecedores', { exact: true })).toBeVisible();
    if (largura === 390) {
      await page.getByRole('button', { name: 'Expandir menu' }).click();
      const item = page.getByRole('button', { name: 'Fornecedores', exact: true });
      await expect(item).toHaveAttribute('aria-current', 'page');
      await item.click();
      await expect(page.getByRole('button', { name: 'Expandir menu' })).toHaveAttribute('aria-expanded', 'false');
    }
    await semRolagemHorizontal(page);
    await page.screenshot({ path: info.outputPath(`fornecedores-${largura}.png`), fullPage: true });

    const cadastrar = page.getByRole('button', { name: 'Cadastrar fornecedor' });
    await cadastrar.click();
    const modal = page.getByRole('dialog', { name: 'Cadastrar fornecedor' });
    await expect(modal.getByRole('textbox', { name: 'Razão social' })).toBeFocused();
    await semRolagemHorizontal(page);
    await page.screenshot({ path: info.outputPath(`cadastrar-fornecedor-${largura}.png`) });
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(cadastrar).toBeFocused();

    await page.getByRole('searchbox', { name: 'Buscar fornecedor' }).fill('FS.PH0.000/0001-07');
    await expect(page.getByText('1 fornecedor', { exact: true })).toBeVisible();
    await selecionarOpcao(page.getByLabel('Situação'), 'INATIVO');
    await expect(page.getByText('Nenhum fornecedor encontrado para os filtros.')).toBeVisible();
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(page.getByText('3 fornecedores', { exact: true })).toBeVisible();
    if (largura === 768) {
      const rota = /\/api\/fornecedores\?/;
      await page.route(rota, route => route.fulfill({ status: 503, json: { error: { code: 'INDISPONIVEL', message: 'Catálogo temporariamente indisponível.' } } }));
      await page.getByRole('searchbox', { name: 'Buscar fornecedor' }).fill('Horizonte');
      await expect(page.getByRole('alert').filter({ hasText: 'Catálogo temporariamente indisponível.' })).toBeVisible();
      await page.unroute(rota);
      await page.getByRole('button', { name: 'Tentar novamente' }).click();
      await expect(page.getByText('1 fornecedor', { exact: true })).toBeVisible();
    }
  });
}

test('ADM cadastra com CNPJ alfanumérico e Gestor mantém o vínculo de fornecedor inativo', async ({ page }, info) => {
  await page.setViewportSize({ width: 1280, height: 940 });
  await entrar(page, adm, '/admin/fornecedores');
  await expect(page.getByRole('link', { name: 'Fornecedores', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Cadastrar fornecedor' }).click();
  const cadastro = page.getByRole('dialog', { name: 'Cadastrar fornecedor' });
  await cadastro.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(cadastro.getByRole('alert')).toHaveText('Confira os campos indicados.');
  await cadastro.getByRole('textbox', { name: 'Razão social' }).fill('Litoral Frotas Ltda.');
  await cadastro.getByRole('textbox', { name: 'Nome fantasia' }).fill('Litoral Frotas');
  await cadastro.getByRole('textbox', { name: 'CNPJ' }).fill('12abc34501de35');
  await expect(cadastro.getByRole('textbox', { name: 'CNPJ' })).toHaveValue('12.ABC.345/01DE-35');
  await cadastro.getByRole('textbox', { name: 'Telefone' }).fill('(79) 3000-0104');
  await cadastro.getByRole('textbox', { name: 'E-mail' }).fill(emails[3]);
  await cadastro.getByRole('textbox', { name: 'Endereço' }).fill('Rua do Estaleiro, 35, Aracaju');
  await cadastro.getByRole('button', { name: 'Cadastrar', exact: true }).click();
  await expect(page.getByText('Fornecedor cadastrado.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Litoral Frotas Ltda.', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('fornecedores-adm-1280.png'), fullPage: true });

  await entrar(page, gestor, '/gestor/veiculos');
  await page.getByRole('button', { name: 'Cadastrar veículo', exact: true }).click();
  const veiculo = page.getByRole('dialog');
  await veiculo.getByLabel('Placa', { exact: true }).fill('T291A01');
  await veiculo.getByLabel('Marca', { exact: true }).fill('Fixture T291');
  await veiculo.getByLabel('Modelo', { exact: true }).fill('Veículo de locação');
  await veiculo.getByLabel('Ano', { exact: true }).fill('2026');
  await selecionarOpcao(veiculo.getByLabel('Vínculo', { exact: true }), 'LOCADO');
  await expect(veiculo.getByLabel('Fornecedor de locação', { exact: true })).toBeEnabled();
  await selecionarOpcao(veiculo.getByLabel('Fornecedor de locação', { exact: true }), fornecedorId);
  await veiculo.getByLabel('Fornecedor de locação', { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath('fornecedor-veiculo-1280.png') });
  await veiculo.getByRole('button', { name: 'Salvar veículo', exact: true }).click();
  await expect(veiculo).toHaveCount(0);

  await page.goto(`/gestor/fornecedores/${fornecedorId}`);
  await expect(page.getByRole('heading', { name: nome })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ver veículo T291A01' })).toBeVisible();
  await expect(page.getByText('1 veículo', { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath('fornecedor-detalhe-1280.png'), fullPage: true });
  await page.getByRole('button', { name: 'Editar fornecedor' }).click();
  const edicao = page.getByRole('dialog', { name: 'Editar fornecedor' });
  await selecionarOpcao(edicao.getByLabel('Situação'), 'INATIVO');
  await edicao.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(page.getByText('Fornecedor atualizado.', { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Inativo', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Ver veículo T291A01' }).click();
  await page.getByRole('button', { name: 'Editar veículo', exact: true }).click();
  const edicaoVeiculo = page.getByRole('dialog', { name: 'Editar veículo' });
  const referencia = edicaoVeiculo.getByLabel('Fornecedor de locação', { exact: true });
  await expect(referencia).toContainText('Inativo (vínculo atual)');
  await edicaoVeiculo.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(edicaoVeiculo).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(nome, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Editar veículo', exact: true }).click();
  await selecionarOpcao(edicaoVeiculo.getByLabel('Vínculo', { exact: true }), 'PROPRIO');
  await edicaoVeiculo.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(edicaoVeiculo).toHaveCount(0);
  await page.goto(`/gestor/fornecedores/${fornecedorId}`);
  await expect(page.getByText('Nenhum veículo locado vinculado.')).toBeVisible();

  const [legado] = await banco<{ id: string }[]>`UPDATE public.veiculo SET vinculo='LOCADO', fornecedor_locacao='Locadora textual'
    WHERE placa='T291A01' AND marca='Fixture T291' RETURNING id`;
  await page.goto(`/gestor/veiculos/${legado.id}`);
  await page.getByRole('button', { name: 'Editar veículo', exact: true }).click();
  await expect(edicaoVeiculo.getByLabel('Fornecedor legado')).toHaveValue('Locadora textual');
  await edicaoVeiculo.getByLabel('Modelo', { exact: true }).fill('Veículo legado editado');
  await edicaoVeiculo.getByRole('button', { name: 'Salvar alterações' }).click();
  await expect(edicaoVeiculo).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Locadora textual', { exact: true })).toBeVisible();
});

test('perfil de atendimento SVO não abre o catálogo por link direto', async ({ page, request }) => {
  const atendente = await token(request, 'atendente_svo');
  await entrar(page, atendente, '/gestor/fornecedores');
  await expect(page).not.toHaveURL(/\/gestor\/fornecedores$/);
  await expect(page.getByRole('heading', { name: 'Fornecedores', exact: true })).toHaveCount(0);
});
