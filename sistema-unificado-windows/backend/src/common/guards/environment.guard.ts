import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

/**
 * Impede que um usuário de um ambiente (MTC/ITC) acesse dados do outro.
 * Todo service deve filtrar por user.environment — este guard é proteção extra.
 * Se a rota receber ?environment=XYZ e não coincidir com o do usuário → 403.
 */
@Injectable()
export class EnvironmentGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;
    if (!user) return true;

    const paramEnv = req.query?.environment || req.body?.environment;
    if (paramEnv && paramEnv !== user.environment) {
      throw new ForbiddenException(
        `Acesso cross-ambiente negado (usuário: ${user.environment}, requisitado: ${paramEnv})`,
      );
    }
    return true;
  }
}
