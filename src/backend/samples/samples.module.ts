import { Module } from '@nestjs/common';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/** Agrupa el resolver del catálogo de muestras y su servicio. */
@Module({
  providers: [SamplesResolver, SamplesService],
})
export class SamplesModule {}
