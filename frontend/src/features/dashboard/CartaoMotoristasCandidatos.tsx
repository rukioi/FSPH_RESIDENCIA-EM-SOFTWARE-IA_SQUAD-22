import { Link } from '../../app/routes/router';
import { ROTAS } from '../../app/routes/rotas';
import type { ApiSchemas } from '../../shared/api/generated/schema';

type DisponibilidadeMotoristas = Extract<
  ApiSchemas['DashboardConsolidado']['data'], { visao: 'GESTAO' }
>['disponibilidadeMotoristas'];

type CartaoMotoristasProps = {
  disponibilidade: DisponibilidadeMotoristas | null | undefined;
  carregando: boolean;
  falhou: boolean;
};

function resumir({ disponibilidade, carregando, falhou }: CartaoMotoristasProps): { quantidade?: number; mensagem: string } {
  if (carregando) return { mensagem: 'Carregando candidatos provisórios…' };
  if (falhou) return { mensagem: 'Não foi possível consultar os candidatos no período.' };
  const indisponivel = 'Informações de candidatos indisponíveis.';
  if (!disponibilidade || disponibilidade.cadastroAusente) return { mensagem: indisponivel };

  const { candidatos, cobertura, motivo } = disponibilidade;
  if (candidatos === 0) {
    if (cobertura.semEscalaIntegral > 0) return { mensagem: 'Dados de escala insuficientes no período.' };
    if (cobertura.comEscalaIntegral > 0) return { mensagem: indisponivel };
    const impedimentos = cobertura.impedidos > 0 ? ' Há motoristas com impedimentos registrados no período.' : '';
    return { quantidade: candidatos, mensagem: 'Nenhum motorista atende aos critérios conhecidos no período.' + impedimentos };
  }

  const escala = motivo === 'SEM_ESCALA_E_MATRIZ_CNH' && cobertura.semEscalaIntegral > 0
    ? 'A escala não está confirmada para todos os candidatos no período. '
    : '';
  return { quantidade: candidatos, mensagem: escala + 'A aptidão por veículo depende da matriz de CNH.' };
}

/** Mostra o total informativo quando disponível e mantém o acesso ao cadastro. */
export function CartaoMotoristasCandidatos(props: CartaoMotoristasProps) {
  const { quantidade, mensagem } = resumir(props);
  return (
    <article className="card-kpi">
      <span>{quantidade === 1 ? 'Candidato provisório' : 'Candidatos provisórios'}</span>
      {quantidade !== undefined && <strong>{quantidade}</strong>}
      <small role={props.carregando ? 'status' : undefined}>{mensagem}</small>
      <Link para={ROTAS.motoristasGestor}>Consultar motoristas →</Link>
    </article>
  );
}
