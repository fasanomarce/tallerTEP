import { IsEnum, IsOptional } from 'class-validator';
import {
  DetectedProperty,
  ExplorationSector,
  SampleStatus,
} from '../sample.enums';

/**
 * DTO para validar los filtros opcionales de consulta en `GET /api/samples`.
 */
export class FilterSamplesQueryDto {
  /** Filtra las muestras por su estado actual. */
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  /** Filtra las muestras por el sector o bioma de exploración. */
  @IsOptional()
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;

  /** Filtra las muestras que contengan una propiedad detectada específica. */
  @IsOptional()
  @IsEnum(DetectedProperty)
  property?: DetectedProperty;
}
