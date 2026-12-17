import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { FilterSamplesQueryDto } from './dto/filter-samples-query.dto';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './models/sample.model';

/** Datos requeridos para crear o reemplazar completamente una muestra. */
export type SampleData = Omit<Sample, 'id'>;

/**
 * Proporciona operaciones CRUD en memoria para muestras planetarias,
 * compartidas entre la API REST y la API GraphQL.
 */
@Injectable()
export class SamplesService {
  private readonly samples = new Map<string, Sample>();

  /**
   * Devuelve todas las muestras del catálogo, aplicando filtros opcionales si se proporcionan.
   * @param filters Criterios opcionales de filtrado por estado, sector o propiedad.
   * @returns La colección de muestras que cumplen los criterios.
   */
  findAll(filters?: FilterSamplesQueryDto): Sample[] {
    const allSamples = [...this.samples.values()];
    if (!filters) {
      return allSamples;
    }

    return allSamples.filter((sample) => {
      if (filters.status !== undefined && sample.status !== filters.status) {
        return false;
      }
      if (filters.sector !== undefined && sample.sector !== filters.sector) {
        return false;
      }
      if (
        filters.property !== undefined &&
        !sample.properties.includes(filters.property)
      ) {
        return false;
      }
      return true;
    });
  }

  /**
   * Busca una muestra por su identificador único.
   * @param id Identificador de la muestra.
   * @returns La muestra encontrada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  findOne(id: string): Sample {
    const sample = this.samples.get(id);
    if (!sample) {
      throw new NotFoundException(`Sample with id "${id}" was not found`);
    }
    return sample;
  }

  /**
   * Crea y almacena una muestra con un identificador generado por el servidor.
   * @param input Campos validados de la muestra.
   * @returns La muestra creada.
   */
  create(input: SampleData): Sample {
    const sample: Sample = {
      id: randomUUID(),
      ...input,
      properties: [...input.properties],
    };
    this.samples.set(sample.id, sample);
    return sample;
  }

  /**
   * Reemplaza completamente los datos de una muestra existente conservando su identificador.
   * @param id Identificador de la muestra que se reemplazará.
   * @param input Conjunto completo de nuevos valores validados.
   * @returns La muestra reemplazada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  replace(id: string, input: SampleData): Sample {
    this.findOne(id);
    const replaced: Sample = {
      id,
      ...input,
      properties: [...input.properties],
    };
    this.samples.set(id, replaced);
    return replaced;
  }

  /**
   * Aplica los campos proporcionados a una muestra existente.
   * @param input Identificador y campos que se actualizarán.
   * @returns La muestra actualizada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  update(input: UpdateSampleInput): Sample {
    const current = this.findOne(input.id);
    const changes: Partial<SampleData> = {};
    if (input.title !== undefined) changes.title = input.title;
    if (input.description !== undefined) changes.description = input.description;
    if (input.status !== undefined) changes.status = input.status;
    if (input.properties !== undefined) {
      changes.properties = [...input.properties];
    }
    if (input.collectedAt !== undefined) changes.collectedAt = input.collectedAt;
    if (input.sector !== undefined) changes.sector = input.sector;

    const updated: Sample = { ...current, ...changes };
    this.samples.set(input.id, updated);
    return updated;
  }

  /**
   * Elimina y devuelve una muestra.
   * @param id Identificador de la muestra.
   * @returns La muestra eliminada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  remove(id: string): Sample {
    const sample = this.findOne(id);
    this.samples.delete(id);
    return sample;
  }
}
