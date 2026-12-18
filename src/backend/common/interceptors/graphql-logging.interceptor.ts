import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { GqlContextType, GqlExecutionContext } from '@nestjs/graphql';
import { Observable, tap } from 'rxjs';

/**
 * Registra la finalización y los errores de los resolvers de GraphQL como
 * una responsabilidad transversal.
 */
@Injectable()
export class GraphqlLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(GraphqlLoggingInterceptor.name);

  /**
   * Registra el campo GraphQL ejecutado y el resultado de su operación.
   * Ignora contextos que no sean GraphQL para coexistir con la API REST.
   * @param context Contexto de ejecución actual de Nest.
   * @param next Manejador del resolver.
   * @returns Resultado del resolver con registro de finalización o error.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    if (context.getType<GqlContextType>() !== 'graphql') {
      return next.handle();
    }

    const info = GqlExecutionContext.create(context).getInfo();
    const fieldName: string = info.fieldName;

    return next.handle().pipe(
      tap({
        complete: () => this.logger.log(`GraphQL ${fieldName} completed`),
        error: (error: Error) =>
          this.logger.error(`GraphQL ${fieldName} failed: ${error.message}`),
      }),
    );
  }
}
