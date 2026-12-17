import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import {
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

/** Campos necesarios para crear una entrada en el catálogo de muestras. */
@InputType()
export class CreateSampleInput {
  @Field()
  @IsString()
  @IsNotEmpty()
  title!: string;

  @Field()
  @IsString()
  @IsNotEmpty()
  description!: string;

  @Field(() => SampleStatus)
  @IsEnum(SampleStatus)
  status!: SampleStatus;

  @Field(() => [DetectedProperty])
  @IsArray()
  @IsEnum(DetectedProperty, { each: true })
  properties!: DetectedProperty[];

  @Field(() => GraphQLISODateTime)
  @IsDate()
  collectedAt!: Date;

  @Field(() => ExplorationSector)
  @IsEnum(ExplorationSector)
  sector!: ExplorationSector;
}
