import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
} from 'class-validator';
import {
  DetectedProperty,
  ExplorationSector,
  SampleStatus,
} from '../sample.enums';

/**
 * Convierte cadenas ISO 8601 o instancias Date recibidas por JSON en objetos Date.
 * Conserva valores de otros tipos sin modificar para que class-validator los rechace.
 * @param value Valor crudo recibido en la carga útil HTTP.
 * @returns Una instancia Date cuando el valor es string o Date; en caso contrario el valor original.
 */
export function parseSampleDate(value: unknown): unknown {
  if (typeof value === 'string' || value instanceof Date) {
    return new Date(value);
  }
  return value;
}

/**
 * DTO de validación para crear una nueva muestra mediante la API REST.
 */
export class CreateSampleDto {
  /** Título descriptivo de la muestra. */
  @IsString()
  @IsNotEmpty()
  title!: string;

  /** Descripción detallada de los hallazgos observados. */
  @IsString()
  @IsNotEmpty()
  description!: string;

  /** Estado actual de procesamiento de la muestra. */
  @IsEnum(SampleStatus)
  status!: SampleStatus;

  /** Lista única de propiedades detectadas en la muestra. */
  @IsArray()
  @ArrayUnique()
  @IsEnum(DetectedProperty, { each: true })
  properties!: DetectedProperty[];

  /** Fecha y hora de recolección en formato ISO 8601. */
  @Transform(({ value }) => parseSampleDate(value))
  @IsDate()
  collectedAt!: Date;

  /** Sector o bioma donde se recolectó la muestra. */
  @IsEnum(ExplorationSector)
  sector!: ExplorationSector;
}
