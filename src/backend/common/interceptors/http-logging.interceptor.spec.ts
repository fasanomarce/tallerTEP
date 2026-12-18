import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Logger,
} from '@nestjs/common';
import { lastValueFrom, of, throwError } from 'rxjs';
import { HttpLoggingInterceptor } from './http-logging.interceptor';

describe('HttpLoggingInterceptor', () => {
  let interceptor: HttpLoggingInterceptor;

  beforeEach(() => {
    interceptor = new HttpLoggingInterceptor();
    jest.restoreAllMocks();
  });

  const createHttpContext = (
    method: string,
    originalUrl: string,
    statusCode = 200,
  ): ExecutionContext =>
    ({
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({ method, originalUrl, url: originalUrl }),
        getResponse: () => ({ statusCode }),
      }),
    }) as unknown as ExecutionContext;

  it('logs completed GET and POST HTTP requests', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const next: CallHandler = { handle: () => of({ ok: true }) };

    await lastValueFrom(
      interceptor.intercept(createHttpContext('GET', '/api/samples', 200), next),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^REST GET \/api\/samples -> 200 \(\d+ms\)$/),
    );

    await lastValueFrom(
      interceptor.intercept(createHttpContext('POST', '/api/samples', 200), next),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/^REST POST \/api\/samples -> 201 \(\d+ms\)$/),
    );
  });

  it('logs 4xx HTTP errors as warnings and 5xx errors as errors', async () => {
    const warnSpy = jest.spyOn(Logger.prototype, 'warn').mockImplementation();
    const errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();

    const badRequestNext: CallHandler = {
      handle: () =>
        throwError(() => new BadRequestException(['title should not be empty'])),
    };
    await expect(
      lastValueFrom(
        interceptor.intercept(
          createHttpContext('POST', '/api/samples'),
          badRequestNext,
        ),
      ),
    ).rejects.toThrow(BadRequestException);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringMatching(
        /^REST POST \/api\/samples -> 400 \(\d+ms\): title should not be empty$/,
      ),
    );

    const internalNext: CallHandler = {
      handle: () => throwError(() => new Error('Database failure')),
    };
    await expect(
      lastValueFrom(
        interceptor.intercept(
          createHttpContext('GET', '/api/samples'),
          internalNext,
        ),
      ),
    ).rejects.toThrow('Database failure');
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringMatching(
        /^REST GET \/api\/samples -> 500 \(\d+ms\): Database failure$/,
      ),
    );
  });

  it('skips non-HTTP execution contexts such as GraphQL', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const graphqlContext = {
      getType: () => 'graphql',
    } as unknown as ExecutionContext;
    const next: CallHandler = { handle: () => of('graphql-result') };

    const result = await lastValueFrom(
      interceptor.intercept(graphqlContext, next),
    );

    expect(result).toBe('graphql-result');
    expect(logSpy).not.toHaveBeenCalled();
  });
});
