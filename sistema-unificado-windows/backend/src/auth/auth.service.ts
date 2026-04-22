import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { AlunoTokenDto } from "./dto/aluno-token.dto";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
    private config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user || !user.ativo) {
      throw new UnauthorizedException("Credenciais inválidas");
    }

    const ok = await bcrypt.compare(dto.senha, user.senhaHash);
    if (!ok) throw new UnauthorizedException("Credenciais inválidas");

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      environment: user.environment,
    };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.get<string>("JWT_SECRET"),
      expiresIn: this.config.get<string>("JWT_EXPIRATION") || "1d",
    });

    await this.prisma.log.create({
      data: {
        userId: user.id,
        acao: "LOGIN",
        entidade: "auth",
        environment: user.environment,
      },
    });

    return {
      accessToken,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
        environment: user.environment,
        avatarUrl: user.avatarUrl,
      },
    };
  }

  /**
   * Autenticação do APP DO ALUNO/RESPONSÁVEL via token de cadastro.
   * O token retornado aqui NÃO dá acesso ao admin — é um JWT com escopo restrito.
   */
  async loginAlunoByToken(dto: AlunoTokenDto) {
    const aluno = await this.prisma.aluno.findUnique({
      where: { tokenCadastro: dto.token },
    });
    if (!aluno || !aluno.ativo) {
      throw new UnauthorizedException("Token inválido");
    }

    const token = await this.jwt.signAsync(
      {
        sub: aluno.id,
        scope: "ALUNO_APP",
        environment: aluno.environment,
      },
      {
        secret: this.config.get<string>("JWT_SECRET"),
        expiresIn: "30d",
      },
    );

    return {
      accessToken: token,
      aluno: {
        id: aluno.id,
        nome: aluno.nome,
        environment: aluno.environment,
      },
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { permissoes: true },
    });
    if (!user) throw new UnauthorizedException();
    const { senhaHash, ...safe } = user;
    return safe;
  }
}
