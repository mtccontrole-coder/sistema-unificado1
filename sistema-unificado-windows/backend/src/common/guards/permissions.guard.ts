import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import {
  PERMISSION_KEY,
  RequiredPermission,
} from '../decorators/require-permission.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<RequiredPermission>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Usuário não autenticado');

    // Admin Master sempre passa (dentro do próprio ambiente)
    if (user.role === 'ADMIN_MASTER') return true;

    const perm = await this.prisma.permission.findUnique({
      where: {
        userId_modulo_environment: {
          userId: user.id,
          modulo: required.modulo,
          environment: user.environment,
        },
      },
    });

    if (!perm) {
      throw new ForbiddenException(
        `Sem permissão no módulo "${required.modulo}"`,
      );
    }

    const allowed = {
      view: perm.canView,
      create: perm.canCreate,
      update: perm.canUpdate,
      delete: perm.canDelete,
    }[required.action];

    if (!allowed) {
      throw new ForbiddenException(
        `Sem permissão "${required.action}" no módulo "${required.modulo}"`,
      );
    }
    return true;
  }
}
