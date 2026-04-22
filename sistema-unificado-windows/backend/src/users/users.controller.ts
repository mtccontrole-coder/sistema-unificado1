import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import { UsersService } from './users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';

const ROLES = ['ADMIN_MASTER','COORDENACAO','PROFESSOR','FINANCEIRO','MARKETING','SOCIAL','ADMINISTRATIVO','CAPACITADOR'] as const;
const ENVS = ['MTC','ITC'] as const;

class CreateUserDto {
  @IsString() nome: string;
  @IsEmail() email: string;
  @IsString() @MinLength(6) senha: string;
  @IsIn(ROLES as any) role: string;
  @IsIn(ENVS as any) environment: string;
  @IsOptional() @IsString() telefone?: string;
}

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(RolesGuard)
export class UsersController {
  constructor(private users: UsersService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.users.list(user.environment);
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.users.findById(id);
  }

  @Post()
  @Roles('ADMIN_MASTER', 'COORDENACAO')
  create(@Body() dto: CreateUserDto, @CurrentUser() user: AuthUser) {
    const environment = user.role === 'ADMIN_MASTER' ? dto.environment : user.environment;
    return this.users.create({ ...dto, environment });
  }

  @Patch(':id/toggle-ativo')
  @Roles('ADMIN_MASTER')
  toggle(@Param('id') id: string) {
    return this.users.toggleAtivo(id);
  }
}
