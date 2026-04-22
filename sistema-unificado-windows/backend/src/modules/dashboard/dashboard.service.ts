import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { MatriculaService } from '../matricula/matricula.service';
import { FrequenciaService } from '../frequencia/frequencia.service';
import { PendenciasService } from '../pendencias/pendencias.service';

@Injectable()
export class DashboardService {
  constructor(
    private prisma: PrismaService,
    private matricula: MatriculaService,
    private frequencia: FrequenciaService,
    private pendencias: PendenciasService,
  ) {}

  async overview(environment: string, filtros?: {
    estado?: string; poloId?: string; projetoId?: string;
  }) {
    const [matriculaSummary, frequenciaSummary, pendenciaSummary, fila, alunos, colaboradores] =
      await Promise.all([
        this.matricula.summary(environment),
        this.frequencia.summary(environment),
        this.pendencias.summary(environment),
        this.pendencias.list(environment, { status: 'ABERTA' }),
        this.prisma.aluno.count({
          where: {
            environment, ativo: true,
            ...(filtros?.poloId && { poloId: filtros.poloId }),
            ...(filtros?.estado && { polo: { estado: filtros.estado } }),
          },
        }),
        this.prisma.user.count({ where: { environment, ativo: true } }),
      ]);

    return {
      environment,
      indicadores: {
        alunosAtivos: alunos,
        colaboradoresAtivos: colaboradores,
        matriculas: matriculaSummary,
        frequencia: frequenciaSummary,
        pendencias: pendenciaSummary,
      },
      filaPendencias: fila.slice(0, 20),
      alertas: fila
        .filter((p: any) => p.prioridade === 'CRITICA' || p.prioridade === 'ALTA')
        .slice(0, 10),
    };
  }

  async filtros(environment: string) {
    const [polos, projetos, estados] = await Promise.all([
      this.prisma.polo.findMany({
        where: { environment, ativo: true },
        select: { id: true, nome: true, estado: true },
        orderBy: { nome: 'asc' },
      }),
      this.prisma.projeto.findMany({
        where: { environment, ativo: true },
        select: { id: true, nome: true },
        orderBy: { nome: 'asc' },
      }),
      this.prisma.polo.findMany({
        where: { environment, ativo: true },
        select: { estado: true },
        distinct: ['estado'],
      }),
    ]);
    return { polos, projetos, estados: estados.map((e) => e.estado) };
  }
}
