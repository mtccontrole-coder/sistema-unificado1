import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { PendenciasService } from './pendencias.service';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const PRIORIDADES = ['BAIXA','MEDIA','ALTA','CRITICA'] as const;

class CreatePendenciaDto {
  @IsString() titulo: string;
  @IsOptional() @IsString() descricao?: string;
  @IsString() modulo: string;
  @IsOptional() @IsString() referenciaId?: string;
  @IsOptional() @IsString() matriculaId?: string;
  @IsOptional() @IsIn(PRIORIDADES as any) prioridade?: string;
  @IsOptional() @IsString() responsavelId?: string;
  @IsOptional() @IsString() prazo?: string;
}

class AtribuirDto { @IsString() responsavelId: string; }
class ComentarioDto { @IsString() comentario: string; }
class ResolverDto { @IsOptional() @IsString() detalhes?: string; }

@ApiTags('pendencias')
@ApiBearerAuth()
@Controller('pendencias')
@UseGuards(PermissionsGuard)
export class PendenciasController {
  constructor(private svc: PendenciasService) {}

  @Get()
  @RequirePermission('pendencias', 'view')
  list(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: string,
    @Query('prioridade') prioridade?: string,
    @Query('modulo') modulo?: string,
    @Query('responsavelId') responsavelId?: string,
  ) {
    return this.svc.list(user.environment, { status, prioridade, modulo, responsavelId });
  }

  @Get('summary')
  @RequirePermission('pendencias', 'view')
  summary(@CurrentUser() user: AuthUser) {
    return this.svc.summary(user.environment);
  }

  @Get(':id')
  @RequirePermission('pendencias', 'view')
  find(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.svc.findOne(id, user.environment);
  }

  @Post()
  @RequirePermission('pendencias', 'create')
  create(@Body() dto: CreatePendenciaDto, @CurrentUser() user: AuthUser) {
    return this.svc.create({
      ...dto,
      prazo: dto.prazo ? new Date(dto.prazo) : undefined,
      environment: user.environment,
      autor: user.email,
    });
  }

  @Patch(':id/atribuir')
  @RequirePermission('pendencias', 'update')
  atribuir(@Param('id') id: string, @Body() dto: AtribuirDto, @CurrentUser() user: AuthUser) {
    return this.svc.atribuir(id, dto.responsavelId, user.email, user.environment);
  }

  @Post(':id/comentario')
  @RequirePermission('pendencias', 'update')
  comentar(@Param('id') id: string, @Body() dto: ComentarioDto, @CurrentUser() user: AuthUser) {
    return this.svc.comentar(id, dto.comentario, user.email, user.environment);
  }

  @Patch(':id/resolver')
  @RequirePermission('pendencias', 'update')
  resolver(@Param('id') id: string, @Body() dto: ResolverDto, @CurrentUser() user: AuthUser) {
    return this.svc.resolver(id, user.email, user.environment, dto.detalhes);
  }
}
