import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreatePendenciaInput {
  titulo: string;
  descricao?: string;
  modulo: string;
  referenciaId?: string;
  matriculaId?: string;
  prioridade?: string;
  responsavelId?: string;
  prazo?: Date;
  environment: string;
  autor?: string;
}

@Injectable()
export class PendenciasService {
  constructor(private prisma: PrismaService) {}

  async list(environment: string, filters?: {
    status?: string; prioridade?: string; modulo?: string; responsavelId?: string;
  }) {
    return this.prisma.pendencia.findMany({
      where: {
        environment,
        ...(filters?.status && { status: filters.status }),
        ...(filters?.prioridade && { prioridade: filters.prioridade }),
        ...(filters?.modulo && { modulo: filters.modulo }),
        ...(filters?.responsavelId && { responsavelId: filters.responsavelId }),
      },
      include: {
        responsavel: { select: { id: true, nome: true, email: true } },
        historico: { orderBy: { createdAt: 'desc' }, take: 5 },
      },
      orderBy: [{ prioridade: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findOne(id: string, environment: string) {
    const p = await this.prisma.pendencia.findFirst({
      where: { id, environment },
      include: {
        responsavel: { select: { id: true, nome: true, email: true } },
        historico: { orderBy: { createdAt: 'desc' } },
        matricula: { include: { aluno: true, turma: true } },
      },
    });
    if (!p) throw new NotFoundException('Pendência não encontrada');
    return p;
  }

  async create(input: CreatePendenciaInput) {
    return this.prisma.pendencia.create({
      data: {
        titulo: input.titulo,
        descricao: input.descricao,
        modulo: input.modulo,
        referenciaId: input.referenciaId,
        matriculaId: input.matriculaId,
        prioridade: input.prioridade ?? 'MEDIA',
        responsavelId: input.responsavelId,
        prazo: input.prazo,
        environment: input.environment,
        historico: {
          create: {
            acao: 'criada',
            detalhes: 'Pendência criada',
            autor: input.autor,
          },
        },
      },
      include: { historico: true },
    });
  }

  async atribuir(id: string, responsavelId: string, autor: string, environment: string) {
    const p = await this.findOne(id, environment);
    return this.prisma.pendencia.update({
      where: { id: p.id },
      data: {
        responsavelId,
        status: 'EM_ANDAMENTO',
        historico: {
          create: { acao: 'atribuida', detalhes: `Atribuída para ${responsavelId}`, autor },
        },
      },
    });
  }

  async comentar(id: string, comentario: string, autor: string, environment: string) {
    const p = await this.findOne(id, environment);
    return this.prisma.pendenciaHistorico.create({
      data: { pendenciaId: p.id, acao: 'comentario', detalhes: comentario, autor },
    });
  }

  async resolver(id: string, autor: string, environment: string, detalhes?: string) {
    const p = await this.findOne(id, environment);
    return this.prisma.pendencia.update({
      where: { id: p.id },
      data: {
        status: 'RESOLVIDA',
        resolvidaEm: new Date(),
        historico: {
          create: { acao: 'resolvida', detalhes: detalhes ?? 'Pendência resolvida', autor },
        },
      },
    });
  }

  async summary(environment: string) {
    const [abertas, andamento, resolvidasHoje, criticas] = await Promise.all([
      this.prisma.pendencia.count({ where: { environment, status: 'ABERTA' } }),
      this.prisma.pendencia.count({ where: { environment, status: 'EM_ANDAMENTO' } }),
      this.prisma.pendencia.count({
        where: {
          environment, status: 'RESOLVIDA',
          resolvidaEm: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      this.prisma.pendencia.count({
        where: { environment, status: { in: ['ABERTA', 'EM_ANDAMENTO'] }, prioridade: 'CRITICA' },
      }),
    ]);
    return { abertas, andamento, resolvidasHoje, criticas };
  }
}
