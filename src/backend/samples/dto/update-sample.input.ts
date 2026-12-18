import { Field, GraphQLISODateTime, ID, InputType } from '@nestjs/graphql';
import {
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

/** Campos permitidos para editar parcialmente una muestra existente. */
@InputType()
export class UpdateSampleInput {
  @Field(() => ID)
  @IsString()
  @IsNotEmpty()
  id!: string;

  @Field({ nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  title?: string;

  @Field({ nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  description?: string;

  @Field(() => SampleStatus, { nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  @Field(() => [DetectedProperty], { nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsArray()
  @IsEnum(DetectedProperty, { each: true })
  properties?: DetectedProperty[];

  @Field(() => GraphQLISODateTime, { nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsDate()
  collectedAt?: Date;

  @Field(() => ExplorationSector, { nullable: true })
  @ValidateIf((_input, value) => value !== undefined)
  @IsEnum(ExplorationSector)
  sector?: ExplorationSector;
}
