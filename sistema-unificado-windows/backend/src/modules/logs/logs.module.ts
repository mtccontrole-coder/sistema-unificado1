import { Controller, Get, Module, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../prisma/prisma.service';
import { CurrentUser, AuthUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('logs')
@ApiBearerAuth()
@Controller('logs')
@UseGuards(RolesGuard)
class LogsController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @Roles('ADMIN_MASTER', 'COORDENACAO')
  list(
    @CurrentUser() user: AuthUser,
    @Query('entidade') entidade?: string,
    @Query('userId') userId?: string,
    @Query('limit') limit?: string,
  ) {
    const take = Math.min(Number(limit) || 100, 500);
    return this.prisma.log.findMany({
      where: {
        environment: user.environment,
        ...(entidade && { entidade }),
        ...(userId && { userId }),
      },
      include: { user: { select: { id: true, nome: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take,
    });
  }
}

@Module({ controllers: [LogsController] })
export class LogsModule {}
