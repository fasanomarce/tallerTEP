import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './models/sample.model';
import { SamplesService } from './samples.service';

/** Expone mediante GraphQL las operaciones del catálogo de muestras. */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly samplesService: SamplesService) {}

  /**
   * Devuelve todas las muestras del catálogo.
   * @returns La colección de muestras.
   */
  @Query(() => [Sample], { name: 'samples' })
  findAll(): Sample[] {
    return this.samplesService.findAll();
  }

  /**
   * Busca una muestra por su identificador.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   */
  @Query(() => Sample, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.findOne(id);
  }

  /**
   * Crea una muestra.
   * @param input Campos requeridos para la nueva muestra.
   * @returns La muestra creada.
   */
  @Mutation(() => Sample)
  createSample(@Args('input') input: CreateSampleInput): Sample {
    return this.samplesService.create(input);
  }

  /**
   * Actualiza una muestra existente.
   * @param input Identificador y campos que se modificarán.
   * @returns La muestra actualizada.
   */
  @Mutation(() => Sample)
  updateSample(@Args('input') input: UpdateSampleInput): Sample {
    return this.samplesService.update(input);
  }

  /**
   * Elimina y devuelve una muestra.
   * @param id Identificador de la muestra que se eliminará.
   * @returns La muestra eliminada.
   */
  @Mutation(() => Sample)
  deleteSample(@Args('id', { type: () => ID }) id: string): Sample {
    return this.samplesService.remove(id);
  }
}
