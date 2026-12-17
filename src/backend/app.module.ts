import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { GraphqlLoggingInterceptor } from './common/interceptors/graphql-logging.interceptor';
import { HttpLoggingInterceptor } from './common/interceptors/http-logging.interceptor';
import { SamplesModule } from './samples/samples.module';

/** Configura GraphQL, la API REST y los interceptores transversales de logging. */
@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,
      sortSchema: true,
      playground: true,
    }),
    SamplesModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: GraphqlLoggingInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: HttpLoggingInterceptor,
    },
  ],
})
export class AppModule {}
