import {
  ArgumentsHost,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  let filter: HttpExceptionFilter;

  beforeEach(() => {
    filter = new HttpExceptionFilter();
  });

  it('formats HTTP exceptions into a standardized JSON response', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'GET',
          originalUrl: '/api/samples/missing',
          url: '/api/samples/missing',
        }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(new NotFoundException('Sample not found'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        error: 'Not Found',
        message: 'Sample not found',
        path: '/api/samples/missing',
        method: 'GET',
        timestamp: expect.any(String),
      }),
    );
  });

  it('preserves validation error arrays from BadRequestException', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      getType: () => 'http',
      switchToHttp: () => ({
        getRequest: () => ({
          method: 'POST',
          originalUrl: '/api/samples',
          url: '/api/samples',
        }),
        getResponse: () => ({ status }),
      }),
    } as unknown as ArgumentsHost;

    filter.catch(
      new BadRequestException(['title should not be empty', 'sector must be valid']),
      host,
    );

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 400,
        error: 'Bad Request',
        message: ['title should not be empty', 'sector must be valid'],
      }),
    );
  });

  it('rethrows exceptions outside HTTP contexts', () => {
    const exception = new NotFoundException('GraphQL error');
    const host = {
      getType: () => 'graphql',
    } as unknown as ArgumentsHost;

    expect(() => filter.catch(exception, host)).toThrow(exception);
  });
});
