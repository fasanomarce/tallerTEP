import { CallHandler, ExecutionContext, Logger } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { lastValueFrom, of, throwError } from 'rxjs';
import { GraphqlLoggingInterceptor } from './graphql-logging.interceptor';

describe('GraphqlLoggingInterceptor', () => {
  let interceptor: GraphqlLoggingInterceptor;

  beforeEach(() => {
    interceptor = new GraphqlLoggingInterceptor();
    jest.restoreAllMocks();
  });

  it('ignores HTTP contexts so REST endpoints are unaffected', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const httpContext = {
      getType: () => 'http',
    } as unknown as ExecutionContext;
    const next: CallHandler = { handle: () => of(['ok']) };

    const result = await lastValueFrom(interceptor.intercept(httpContext, next));

    expect(result).toEqual(['ok']);
    expect(logSpy).not.toHaveBeenCalled();
  });

  it('logs GraphQL field completion and errors', async () => {
    const logSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
    const errorSpy = jest.spyOn(Logger.prototype, 'error').mockImplementation();
    jest.spyOn(GqlExecutionContext, 'create').mockReturnValue({
      getInfo: () => ({ fieldName: 'samples' }),
    } as unknown as GqlExecutionContext);

    const graphqlContext = {
      getType: () => 'graphql',
    } as unknown as ExecutionContext;

    await lastValueFrom(
      interceptor.intercept(graphqlContext, { handle: () => of([]) }),
    );
    expect(logSpy).toHaveBeenCalledWith('GraphQL samples completed');

    await expect(
      lastValueFrom(
        interceptor.intercept(graphqlContext, {
          handle: () => throwError(() => new Error('Boom')),
        }),
      ),
    ).rejects.toThrow('Boom');
    expect(errorSpy).toHaveBeenCalledWith('GraphQL samples failed: Boom');
  });
});
