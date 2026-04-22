import { Body, Controller, Get, Module, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { PrismaService } from '../../prisma/prisma.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';

class UpsertPermissionDto {
  @IsString() modulo: string;
  @IsOptional() @IsBoolean() canView?: boolean;
  @IsOptional() @IsBoolean() canCreate?: boolean;
  @IsOptional() @IsBoolean() canUpdate?: boolean;
  @IsOptional() @IsBoolean() canDelete?: boolean;
}

@ApiTags('permissions')
@ApiBearerAuth()
@Controller('permissions')
@UseGuards(RolesGuard)
class PermissionsController {
  constructor(private prisma: PrismaService) {}

  @Get('user/:userId')
  @Roles('ADMIN_MASTER', 'COORDENACAO')
  list(@Param('userId') userId: string) {
    return this.prisma.permission.findMany({ where: { userId } });
  }

  @Put('user/:userId')
  @Roles('ADMIN_MASTER')
  async upsert(@Param('userId') userId: string, @Body() dto: UpsertPermissionDto) {
    const target = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new Error('User not found');
    return this.prisma.permission.upsert({
      where: {
        userId_modulo_environment: {
          userId,
          modulo: dto.modulo,
          environment: target.environment,
        },
      },
      update: {
        canView: dto.canView ?? undefined,
        canCreate: dto.canCreate ?? undefined,
        canUpdate: dto.canUpdate ?? undefined,
        canDelete: dto.canDelete ?? undefined,
      },
      create: {
        userId,
        modulo: dto.modulo,
        environment: target.environment,
        canView: dto.canView ?? true,
        canCreate: dto.canCreate ?? false,
        canUpdate: dto.canUpdate ?? false,
        canDelete: dto.canDelete ?? false,
      },
    });
  }
}

@Module({ controllers: [PermissionsController] })
export class PermissionsModule {}
