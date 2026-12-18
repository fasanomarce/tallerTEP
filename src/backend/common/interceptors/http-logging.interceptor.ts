import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

/** Propiedades mínimas de la solicitud HTTP requeridas para el registro. */
interface HttpRequestInfo {
  method: string;
  url: string;
  originalUrl?: string;
}

/** Propiedades mínimas de la respuesta HTTP requeridas para el registro. */
interface HttpResponseInfo {
  statusCode?: number;
}

/**
 * Interceptor AOP encargado de auditar las peticiones HTTP de la API REST,
 * registrando método, ruta, código de estado, tiempo de ejecución y errores.
 */
@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(HttpLoggingInterceptor.name);

  /**
   * Intercepta peticiones HTTP para registrar su ciclo de vida y latencia.
   * Ignora contextos que no correspondan a HTTP (por ejemplo, GraphQL).
   * @param context Contexto de ejecución actual de Nest.
   * @param next Manejador del siguiente paso en el pipeline.
   * @returns Flujo observable de la respuesta del controlador.
   */
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<HttpRequestInfo>();
    const response = httpContext.getResponse<HttpResponseInfo>();
    const { method } = request;
    const url = request.originalUrl ?? request.url;
    const startedAt = Date.now();

    return next.handle().pipe(
      tap({
        complete: () => {
          const durationMs = Date.now() - startedAt;
          const statusCode = this.resolveSuccessStatusCode(
            method,
            response.statusCode,
          );
          this.logger.log(
            `REST ${method} ${url} -> ${statusCode} (${durationMs}ms)`,
          );
        },
        error: (error: unknown) => {
          const durationMs = Date.now() - startedAt;
          const statusCode = this.resolveErrorStatusCode(error);
          const message = this.resolveErrorMessage(error);

          if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
            this.logger.error(
              `REST ${method} ${url} -> ${statusCode} (${durationMs}ms): ${message}`,
            );
            return;
          }

          this.logger.warn(
            `REST ${method} ${url} -> ${statusCode} (${durationMs}ms): ${message}`,
          );
        },
      }),
    );
  }

  /**
   * Determina el código HTTP de éxito, contemplando el estado 201 de creación en POST.
   * @param method Método HTTP de la solicitud.
   * @param currentStatusCode Código de estado actual en el objeto Response.
   * @returns Código de estado HTTP efectivo.
   */
  private resolveSuccessStatusCode(
    method: string,
    currentStatusCode?: number,
  ): number {
    if (method === 'POST' && (!currentStatusCode || currentStatusCode === HttpStatus.OK)) {
      return HttpStatus.CREATED;
    }
    return currentStatusCode ?? HttpStatus.OK;
  }

  /**
   * Obtiene el código de estado HTTP a partir de la excepción capturada.
   * @param error Excepción lanzada durante la solicitud.
   * @returns Código de estado HTTP asociado al error.
   */
  private resolveErrorStatusCode(error: unknown): number {
    if (error instanceof HttpException) {
      return error.getStatus();
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  /**
   * Extrae un mensaje legible desde la excepción capturada para los logs.
   * @param error Excepción lanzada durante la solicitud.
   * @returns Descripción textual del error.
   */
  private resolveErrorMessage(error: unknown): string {
    if (error instanceof HttpException) {
      const response = error.getResponse();
      if (typeof response === 'object' && response !== null && 'message' in response) {
        const message = (response as { message?: string | string[] }).message;
        if (Array.isArray(message)) {
          return message.join('; ');
        }
        if (typeof message === 'string') {
          return message;
        }
      }
      return error.message;
    }

    if (error instanceof Error) {
      return error.message;
    }

    return 'Unexpected internal error';
  }
}
