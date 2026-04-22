import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_INTERCEPTOR, APP_GUARD } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MatriculaModule } from './modules/matricula/matricula.module';
import { FrequenciaModule } from './modules/frequencia/frequencia.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { PendenciasModule } from './modules/pendencias/pendencias.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { LogsModule } from './modules/logs/logs.module';

import { LogInterceptor } from './common/interceptors/log.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    LogsModule,
    PermissionsModule,
    MatriculaModule,
    FrequenciaModule,
    PendenciasModule,
    DashboardModule,
  ],
  providers: [
    // Todas as rotas são protegidas por padrão (opt-out via @Public())
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Log global de todas as chamadas
    { provide: APP_INTERCEPTOR, useClass: LogInterceptor },
  ],
})
export class AppModule {}
