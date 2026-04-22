import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PendenciasService } from '../pendencias/pendencias.service';

export interface RegistrarFrequenciaInput {
  alunoId: string;
  turmaId: string;
  professorId: string;
  data: Date;
  status: string;
  justificativa?: string;
  environment: string;
}

@Injectable()
export class FrequenciaService {
  constructor(
    private prisma: PrismaService,
    private pendencias: PendenciasService,
  ) {}

  async list(environment: string, filters?: { turmaId?: string; alunoId?: string; data?: Date }) {
    return this.prisma.frequencia.findMany({
      where: {
        environment,
        ...(filters?.turmaId && { turmaId: filters.turmaId }),
        ...(filters?.alunoId && { alunoId: filters.alunoId }),
        ...(filters?.data && { data: filters.data }),
      },
      include: {
        aluno: { select: { id: true, nome: true } },
        turma: { select: { id: true, nome: true, codigo: true } },
        professor: { select: { id: true, nome: true } },
      },
      orderBy: { data: 'desc' },
      take: 500,
    });
  }

  async chamada(turmaId: string, data: Date, environment: string) {
    const matriculas = await this.prisma.matricula.findMany({
      where: { turmaId, environment, status: { in: ['ATIVA', 'PENDENTE_DOCUMENTOS'] } },
      include: { aluno: true },
    });

    const registros = await this.prisma.frequencia.findMany({
      where: { turmaId, data, environment },
    });

    return matriculas.map((m) => {
      const r = registros.find((x) => x.alunoId === m.alunoId);
      return {
        alunoId: m.alunoId,
        nome: m.aluno.nome,
        matriculaId: m.id,
        status: r?.status ?? null,
        justificativa: r?.justificativa ?? null,
        frequenciaId: r?.id ?? null,
      };
    });
  }

  async registrar(input: RegistrarFrequenciaInput) {
    const registro = await this.prisma.frequencia.upsert({
      where: {
        alunoId_turmaId_data: {
          alunoId: input.alunoId,
          turmaId: input.turmaId,
          data: input.data,
        },
      },
      create: {
        alunoId: input.alunoId,
        turmaId: input.turmaId,
        professorId: input.professorId,
        data: input.data,
        status: input.status,
        justificativa: input.justificativa,
        environment: input.environment,
      },
      update: {
        status: input.status,
        justificativa: input.justificativa,
        professorId: input.professorId,
      },
    });

    if (input.status === 'FALTA') {
      await this.verificarPreEvasao(input.alunoId, input.turmaId, input.environment);
    }
    return registro;
  }

  async registrarLote(entries: RegistrarFrequenciaInput[]) {
    const results = [];
    for (const e of entries) results.push(await this.registrar(e));
    return { count: results.length, results };
  }

  async verificarPreEvasao(alunoId: string, turmaId: string, environment: string) {
    const ultimas = await this.prisma.frequencia.findMany({
      where: { alunoId, turmaId, environment },
      orderBy: { data: 'desc' },
      take: 3,
    });
    if (ultimas.length < 3) return;
    const todasFalta = ultimas.every((f) => f.status === 'FALTA');
    if (!todasFalta) return;

    const aluno = await this.prisma.aluno.findUnique({ where: { id: alunoId } });
    if (!aluno) return;

    const existente = await this.prisma.pendencia.findFirst({
      where: {
        modulo: 'frequencia',
        referenciaId: alunoId,
        status: { in: ['ABERTA', 'EM_ANDAMENTO'] },
      },
    });
    if (existente) return;

    await this.pendencias.create({
      titulo: `⚠️ Pré-evasão detectada — ${aluno.nome}`,
      descricao: `3 faltas consecutivas registradas. Ação imediata recomendada.`,
      modulo: 'frequencia',
      referenciaId: alunoId,
      prioridade: 'CRITICA',
      environment,
      autor: 'sistema',
    });
  }

  async summary(environment: string) {
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const [presencas, faltas, atrasos] = await Promise.all([
      this.prisma.frequencia.count({ where: { environment, data: hoje, status: 'PRESENTE' } }),
      this.prisma.frequencia.count({ where: { environment, data: hoje, status: 'FALTA' } }),
      this.prisma.frequencia.count({ where: { environment, data: hoje, status: 'ATRASO' } }),
    ]);
    const total = presencas + faltas + atrasos;
    const taxaPresenca = total > 0 ? Math.round((presencas / total) * 100) : 0;
    return { presencasHoje: presencas, faltasHoje: faltas, atrasosHoje: atrasos, taxaPresenca };
  }
}
