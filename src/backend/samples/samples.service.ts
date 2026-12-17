import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { CreateSampleInput } from './dto/create-sample.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { Sample } from './models/sample.model';

/**
 * Proporciona operaciones CRUD en memoria para muestras planetarias.
 */
@Injectable()
export class SamplesService {
  private readonly samples = new Map<string, Sample>();

  /**
   * Devuelve todas las muestras del catálogo.
   * @returns La colección actual de muestras.
   */
  findAll(): Sample[] {
    return [...this.samples.values()];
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
  create(input: CreateSampleInput): Sample {
    const sample: Sample = { id: randomUUID(), ...input };
    this.samples.set(sample.id, sample);
    return sample;
  }

  /**
   * Aplica los campos proporcionados a una muestra existente.
   * @param input Identificador y campos que se actualizarán.
   * @returns La muestra actualizada.
   * @throws NotFoundException Si no existe una muestra con ese identificador.
   */
  update(input: UpdateSampleInput): Sample {
    const current = this.findOne(input.id);
    const changes: Partial<Omit<Sample, 'id'>> = {};
    if (input.title !== undefined) changes.title = input.title;
    if (input.description !== undefined) changes.description = input.description;
    if (input.status !== undefined) changes.status = input.status;
    if (input.properties !== undefined) changes.properties = input.properties;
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
