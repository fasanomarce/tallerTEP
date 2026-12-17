import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
  ValidateIf,
} from 'class-validator';
import {
  DetectedProperty,
  ExplorationSector,
  SampleStatus,
} from '../sample.enums';
import { parseSampleDate } from './create-sample.dto';

/**
 * DTO de validación para actualizar parcialmente una muestra mediante la API REST.
 * Todos los campos son opcionales, pero si se envían deben cumplir las reglas del dominio.
 */
export class UpdateSampleDto {
  /** Nuevo título de la muestra. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  title?: string;

  /** Nueva descripción de la muestra. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  description?: string;

  /** Nuevo estado de la muestra. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Nueva lista de propiedades detectadas. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsArray()
  @ArrayUnique()
  @IsEnum(DetectedProperty, { each: true })
  properties?: DetectedProperty[];

  /** Nueva fecha y hora de recolección en formato ISO 8601. */
  @ValidateIf((_dto, value) => value !== undefined)
  @Transform(({ value }) => parseSampleDate(value))
  @IsDate()
  collectedAt?: Date;

  /** Nuevo sector o bioma de exploración. */
  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;
}
