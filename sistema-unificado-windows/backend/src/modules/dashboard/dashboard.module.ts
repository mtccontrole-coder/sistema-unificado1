import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { MatriculaModule } from '../matricula/matricula.module';
import { FrequenciaModule } from '../frequencia/frequencia.module';
import { PendenciasModule } from '../pendencias/pendencias.module';

@Module({
  imports: [MatriculaModule, FrequenciaModule, PendenciasModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
