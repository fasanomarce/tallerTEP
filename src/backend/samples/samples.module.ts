import { Module } from '@nestjs/common';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/** Agrupa el controlador REST, el resolver GraphQL y el servicio de muestras. */
@Module({
  controllers: [SamplesController],
  providers: [SamplesResolver, SamplesService],
})
export class SamplesModule {}
