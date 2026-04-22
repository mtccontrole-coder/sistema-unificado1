import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsArray, IsIn, IsISO8601, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { FrequenciaService } from './frequencia.service';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

const FREQ_STATUS = ['PRESENTE','FALTA','FALTA_JUSTIFICADA','ATRASO'] as const;

class RegistroDto {
  @IsString() alunoId: string;
  @IsIn(FREQ_STATUS as any) status: string;
  @IsOptional() @IsString() justificativa?: string;
}

class ChamadaDto {
  @IsString() turmaId: string;
  @IsISO8601() data: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => RegistroDto)
  registros: RegistroDto[];
}

@ApiTags('frequencia')
@ApiBearerAuth()
@Controller('frequencias')
@UseGuards(PermissionsGuard)
export class FrequenciaController {
  constructor(private svc: FrequenciaService) {}

  @Get()
  @RequirePermission('frequencia', 'view')
  list(
    @CurrentUser() user: AuthUser,
    @Query('turmaId') turmaId?: string,
    @Query('alunoId') alunoId?: string,
    @Query('data') data?: string,
  ) {
    return this.svc.list(user.environment, {
      turmaId, alunoId, data: data ? new Date(data) : undefined,
    });
  }

  @Get('chamada')
  @RequirePermission('frequencia', 'view')
  chamada(
    @CurrentUser() user: AuthUser,
    @Query('turmaId') turmaId: string,
    @Query('data') data: string,
  ) {
    return this.svc.chamada(turmaId, new Date(data), user.environment);
  }

  @Get('summary')
  @RequirePermission('frequencia', 'view')
  summary(@CurrentUser() user: AuthUser) {
    return this.svc.summary(user.environment);
  }

  @Post('chamada')
  @RequirePermission('frequencia', 'create')
  salvarChamada(@Body() dto: ChamadaDto, @CurrentUser() user: AuthUser) {
    const data = new Date(dto.data);
    const entries = dto.registros.map((r) => ({
      alunoId: r.alunoId,
      turmaId: dto.turmaId,
      professorId: user.id,
      data,
      status: r.status,
      justificativa: r.justificativa,
      environment: user.environment,
    }));
    return this.svc.registrarLote(entries);
  }
}
