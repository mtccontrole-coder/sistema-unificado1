import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { MatriculaService } from './matricula.service';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { EnvironmentGuard } from '../../common/guards/environment.guard';

const STATUSES = ['PRE_MATRICULA','PENDENTE_DOCUMENTOS','ATIVA','INATIVA','CANCELADA','EVADIDA'] as const;

class CreateMatriculaDto {
  @IsString() alunoId: string;
  @IsString() turmaId: string;
  @IsOptional() @IsIn(STATUSES as any) status?: string;
  @IsOptional() @IsString() observacoes?: string;
}

class UpdateStatusDto {
  @IsIn(STATUSES as any) status: string;
  @IsOptional() @IsString() motivo?: string;
}

class EntregarDocDto {
  @IsString() url: string;
}

@ApiTags('matricula')
@ApiBearerAuth()
@Controller('matriculas')
@UseGuards(PermissionsGuard, EnvironmentGuard)
export class MatriculaController {
  constructor(private svc: MatriculaService) {}

  @Get()
  @RequirePermission('matricula', 'view')
  list(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: string,
    @Query('turmaId') turmaId?: string,
  ) {
    return this.svc.list(user.environment, { status, turmaId });
  }

  @Get('summary')
  @RequirePermission('matricula', 'view')
  summary(@CurrentUser() user: AuthUser) {
    return this.svc.summary(user.environment);
  }

  @Get(':id')
  @RequirePermission('matricula', 'view')
  find(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.svc.findOne(id, user.environment);
  }

  @Post()
  @RequirePermission('matricula', 'create')
  create(@Body() dto: CreateMatriculaDto, @CurrentUser() user: AuthUser) {
    return this.svc.create({
      ...dto,
      operadorId: user.id,
      environment: user.environment,
    });
  }

  @Patch(':id/status')
  @RequirePermission('matricula', 'update')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto, @CurrentUser() user: AuthUser) {
    return this.svc.updateStatus(id, dto.status, user.environment, dto.motivo);
  }

  @Patch(':id/documentos/:docId')
  @RequirePermission('matricula', 'update')
  entregarDocumento(
    @Param('id') id: string,
    @Param('docId') docId: string,
    @Body() dto: EntregarDocDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.svc.entregarDocumento(id, docId, dto.url, user.environment);
  }
}
