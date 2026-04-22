import { Injectable, NotFoundException } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";

export interface CreateUserInput {
  nome: string;
  email: string;
  senha: string;
  role: string;
  environment: string;
  telefone?: string;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async list(environment: string) {
    return this.prisma.user.findMany({
      where: { environment },
      orderBy: { nome: "asc" },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        environment: true,
        ativo: true,
        createdAt: true,
        telefone: true,
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: { permissoes: true },
    });
    if (!user) throw new NotFoundException("Usuário não encontrado");
    const { senhaHash, ...safe } = user;
    return safe;
  }

  async create(data: CreateUserInput) {
    const senhaHash = await bcrypt.hash(data.senha, 10);
    const user = await this.prisma.user.create({
      data: {
        nome: data.nome,
        email: data.email,
        senhaHash,
        role: data.role,
        environment: data.environment,
        telefone: data.telefone,
      },
    });
    const { senhaHash: _, ...safe } = user;
    return safe;
  }

  async toggleAtivo(id: string) {
    const user = await this.findById(id);
    return this.prisma.user.update({
      where: { id },
      data: { ativo: !user.ativo },
    });
  }
}
