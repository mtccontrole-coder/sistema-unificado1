import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { RequirePermission } from '../../common/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../common/guards/permissions.guard';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(PermissionsGuard)
export class DashboardController {
  constructor(private svc: DashboardService) {}

  @Get()
  @RequirePermission('dashboard', 'view')
  overview(
    @CurrentUser() user: AuthUser,
    @Query('estado') estado?: string,
    @Query('poloId') poloId?: string,
    @Query('projetoId') projetoId?: string,
  ) {
    return this.svc.overview(user.environment, { estado, poloId, projetoId });
  }

  @Get('filtros')
  @RequirePermission('dashboard', 'view')
  filtros(@CurrentUser() user: AuthUser) {
    return this.svc.filtros(user.environment);
  }
}
