import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

/** Propiedades mínimas de la solicitud HTTP usadas al construir la respuesta de error. */
interface HttpRequestInfo {
  method: string;
  url: string;
  originalUrl?: string;
}

/** Contrato mínimo de la respuesta HTTP para enviar el error serializado. */
interface HttpResponseWriter {
  status(code: number): { json(body: HttpErrorResponse): unknown };
}

/** Estructura estándar para respuestas de error de la API REST. */
export interface HttpErrorResponse {
  statusCode: number;
  error: string;
  message: string | string[];
  path: string;
  method: string;
  timestamp: string;
}

/**
 * Filtro AOP que normaliza las excepciones HTTP de la API REST
 * en un formato JSON uniforme y predecible para los clientes.
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter<HttpException> {
  /**
   * Captura excepciones HTTP y construye una respuesta JSON estandarizada.
   * @param exception Excepción HTTP lanzada por el controlador, pipe o servicio.
   * @param host Contexto de argumentos de NestJS.
   */
  catch(exception: HttpException, host: ArgumentsHost): void {
    if (host.getType() !== 'http') {
      throw exception;
    }

    const httpContext = host.switchToHttp();
    const request = httpContext.getRequest<HttpRequestInfo>();
    const response = httpContext.getResponse<HttpResponseWriter>();
    const statusCode = exception.getStatus();
    const { error, message } = this.extractErrorDetails(exception, statusCode);

    const payload: HttpErrorResponse = {
      statusCode,
      error,
      message,
      path: request.originalUrl ?? request.url,
      method: request.method,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(payload);
  }

  /**
   * Extrae el nombre del error y los mensajes descriptivos desde la excepción HTTP.
   * @param exception Excepción HTTP capturada.
   * @param statusCode Código de estado asociado.
   * @returns Objeto con el título del error y el detalle del mensaje.
   */
  private extractErrorDetails(
    exception: HttpException,
    statusCode: number,
  ): { error: string; message: string | string[] } {
    const rawResponse = exception.getResponse();

    if (typeof rawResponse === 'string') {
      return {
        error: HttpStatus[statusCode] ?? 'Error',
        message: rawResponse,
      };
    }

    if (typeof rawResponse === 'object' && rawResponse !== null) {
      const responseObj = rawResponse as {
        error?: string;
        message?: string | string[];
      };

      return {
        error: responseObj.error ?? HttpStatus[statusCode] ?? 'Error',
        message: responseObj.message ?? exception.message,
      };
    }

    return {
      error: HttpStatus[statusCode] ?? 'Error',
      message: exception.message,
    };
  }
}
