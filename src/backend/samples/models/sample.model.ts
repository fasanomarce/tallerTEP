import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import {
  DetectedProperty,
  ExplorationSector,
  SampleStatus,
} from '../sample.enums';

/** Entrada del catálogo para una muestra geológica o anomalía biológica. */
@ObjectType()
export class Sample {
  @Field(() => ID)
  id!: string;

  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field(() => SampleStatus)
  status!: SampleStatus;

  @Field(() => [DetectedProperty])
  properties!: DetectedProperty[];

  @Field(() => GraphQLISODateTime)
  collectedAt!: Date;

  @Field(() => ExplorationSector)
  sector!: ExplorationSector;
}
