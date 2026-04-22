import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LogInterceptor implements NestInterceptor {
  private readonly logger = new Logger('LogInterceptor');

  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const { method, originalUrl, user } = req;
    const start = Date.now();

    return next.handle().pipe(
      tap(async () => {
        const ms = Date.now() - start;
        this.logger.log(
          `${method} ${originalUrl} - ${ms}ms - user:${user?.email ?? 'anon'}`,
        );

        if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(method) && user) {
          try {
            await this.prisma.log.create({
              data: {
                userId: user.id,
                acao: method,
                entidade: originalUrl.replace('/api/', '').split('/')[0] || 'unknown',
                entidadeId: req.params?.id ?? null,
                detalhes: JSON.stringify({
                  url: originalUrl,
                  body: this.sanitize(req.body),
                }),
                ip: req.ip,
                userAgent: req.headers?.['user-agent'],
                environment: user.environment,
              },
            });
          } catch (e) {
            this.logger.warn(`Falha ao gravar log: ${e.message}`);
          }
        }
      }),
    );
  }

  private sanitize(body: any) {
    if (!body || typeof body !== 'object') return body;
    const clone = { ...body };
    ['senha', 'password', 'senhaHash', 'token'].forEach((k) => {
      if (k in clone) clone[k] = '***';
    });
    return clone;
  }
}
