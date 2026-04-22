import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PendenciasService } from '../pendencias/pendencias.service';

export interface CreateMatriculaInput {
  alunoId: string;
  turmaId: string;
  status?: string;
  operadorId: string;
  environment: string;
  observacoes?: string;
}

@Injectable()
export class MatriculaService {
  constructor(
    private prisma: PrismaService,
    private pendencias: PendenciasService,
  ) {}

  async list(environment: string, filters?: { status?: string; turmaId?: string }) {
    return this.prisma.matricula.findMany({
      where: {
        environment,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.turmaId && { turmaId: filters.turmaId }),
      },
      include: {
        aluno: { select: { id: true, nome: true, cpf: true } },
        turma: { select: { id: true, nome: true, codigo: true } },
        operador: { select: { id: true, nome: true } },
        documentos: true,
        _count: { select: { pendencias: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, environment: string) {
    const m = await this.prisma.matricula.findFirst({
      where: { id, environment },
      include: {
        aluno: { include: { responsaveis: true } },
        turma: { include: { polo: true, projeto: true } },
        operador: { select: { id: true, nome: true, email: true } },
        documentos: true,
        pendencias: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!m) throw new NotFoundException('Matrícula não encontrada');
    return m;
  }

  async create(input: CreateMatriculaInput) {
    const [aluno, turma] = await Promise.all([
      this.prisma.aluno.findUnique({ where: { id: input.alunoId } }),
      this.prisma.turma.findUnique({ where: { id: input.turmaId } }),
    ]);
    if (!aluno) throw new NotFoundException('Aluno não encontrado');
    if (!turma) throw new NotFoundException('Turma não encontrada');
    if (aluno.environment !== input.environment || turma.environment !== input.environment) {
      throw new BadRequestException('Aluno/turma de outro ambiente');
    }

    const existing = await this.prisma.matricula.findFirst({
      where: {
        alunoId: input.alunoId,
        turmaId: input.turmaId,
        status: { in: ['PRE_MATRICULA', 'PENDENTE_DOCUMENTOS', 'ATIVA'] },
      },
    });
    if (existing) throw new BadRequestException('Já existe matrícula ativa para este aluno nesta turma');

    const matricula = await this.prisma.matricula.create({
      data: {
        alunoId: input.alunoId,
        turmaId: input.turmaId,
        status: input.status ?? 'PRE_MATRICULA',
        operadorId: input.operadorId,
        environment: input.environment,
        observacoes: input.observacoes,
        documentos: {
          create: [
            { tipo: 'RG' }, { tipo: 'CPF' },
            { tipo: 'Comprovante de residência' },
            { tipo: 'Autorização do responsável' },
          ],
        },
      },
      include: { aluno: true, turma: true, documentos: true },
    });

    if (matricula.status !== 'ATIVA') {
      await this.pendencias.create({
        titulo: `Pré-matrícula aguardando documentos — ${matricula.aluno.nome}`,
        descricao: `Aluno matriculado na turma ${matricula.turma.nome}. Aguardando documentos.`,
        modulo: 'matricula',
        referenciaId: matricula.id,
        matriculaId: matricula.id,
        prioridade: 'ALTA',
        environment: input.environment,
        autor: 'sistema',
        prazo: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      });
    }

    return matricula;
  }

  async updateStatus(id: string, status: string, environment: string, motivo?: string) {
    const atual = await this.findOne(id, environment);

    const updated = await this.prisma.matricula.update({
      where: { id: atual.id },
      data: {
        status,
        ...(status === 'ATIVA' && !atual.dataAtivacao && { dataAtivacao: new Date() }),
        ...(status === 'CANCELADA' && { motivoCancel: motivo }),
      },
    });

    if (status === 'ATIVA') {
      const abertas = await this.prisma.pendencia.findMany({
        where: {
          matriculaId: id,
          status: { in: ['ABERTA', 'EM_ANDAMENTO'] },
          modulo: 'matricula',
        },
      });
      for (const p of abertas) {
        await this.pendencias.resolver(p.id, 'sistema', environment, 'Matrícula ativada');
      }
    }
    return updated;
  }

  async entregarDocumento(matriculaId: string, docId: string, url: string, environment: string) {
    await this.findOne(matriculaId, environment);
    return this.prisma.matriculaDocumento.update({
      where: { id: docId },
      data: { entregue: true, url },
    });
  }

  async summary(environment: string) {
    const [total, ativas, pendentes, evadidas] = await Promise.all([
      this.prisma.matricula.count({ where: { environment } }),
      this.prisma.matricula.count({ where: { environment, status: 'ATIVA' } }),
      this.prisma.matricula.count({
        where: { environment, status: { in: ['PRE_MATRICULA', 'PENDENTE_DOCUMENTOS'] } },
      }),
      this.prisma.matricula.count({ where: { environment, status: 'EVADIDA' } }),
    ]);
    return { total, ativas, pendentes, evadidas };
  }
}
