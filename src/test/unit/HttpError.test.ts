import { HTTPError } from '../../main/HttpError';

describe('HTTPError', () => {
  describe('constructor', () => {
    it('should create an HTTPError with message and status', () => {
      const error = new HTTPError('Not Found', 404);

      expect(error).toBeInstanceOf(Error);
      expect(error).toBeInstanceOf(HTTPError);
      expect(error.message).toBe('Not Found');
      expect(error.status).toBe(404);
    });

    it('should create an HTTPError with 400 status', () => {
      const error = new HTTPError('Bad Request', 400);

      expect(error.message).toBe('Bad Request');
      expect(error.status).toBe(400);
    });

    it('should create an HTTPError with 401 status', () => {
      const error = new HTTPError('Unauthorized', 401);

      expect(error.message).toBe('Unauthorized');
      expect(error.status).toBe(401);
    });

    it('should create an HTTPError with 403 status', () => {
      const error = new HTTPError('Forbidden', 403);

      expect(error.message).toBe('Forbidden');
      expect(error.status).toBe(403);
    });

    it('should create an HTTPError with 500 status', () => {
      const error = new HTTPError('Internal Server Error', 500);

      expect(error.message).toBe('Internal Server Error');
      expect(error.status).toBe(500);
    });

    it('should create an HTTPError with 503 status', () => {
      const error = new HTTPError('Service Unavailable', 503);

      expect(error.message).toBe('Service Unavailable');
      expect(error.status).toBe(503);
    });
  });

  describe('inheritance', () => {
    it('should inherit from Error', () => {
      const error = new HTTPError('Test Error', 400);

      expect(error instanceof Error).toBe(true);
    });

    it('should have Error prototype chain', () => {
      const error = new HTTPError('Test Error', 400);

      expect(Object.getPrototypeOf(error).constructor.name).toBe('HTTPError');
    });

    it('should have name property from Error', () => {
      const error = new HTTPError('Test Error', 400);

      expect(error.name).toBe('Error');
    });
  });

  describe('properties', () => {
    it('should have both message and status properties', () => {
      const error = new HTTPError('Custom Error', 418);

      expect(error).toHaveProperty('message');
      expect(error).toHaveProperty('status');
    });

    it('should allow modification of status', () => {
      const error = new HTTPError('Error', 404);
      error.status = 500;

      expect(error.status).toBe(500);
    });

    it('should allow modification of message', () => {
      const error = new HTTPError('Original', 400);
      error.message = 'Modified';

      expect(error.message).toBe('Modified');
    });
  });

  describe('error throwing', () => {
    it('should be catchable when thrown', () => {
      expect(() => {
        throw new HTTPError('Test', 500);
      }).toThrow(HTTPError);
    });

    it('should preserve message when thrown and caught', () => {
      try {
        throw new HTTPError('Test Message', 404);
      } catch (error) {
        expect(error).toBeInstanceOf(HTTPError);
        expect((error as HTTPError).message).toBe('Test Message');
        expect((error as HTTPError).status).toBe(404);
      }
    });

    it('should preserve status when thrown and caught', () => {
      try {
        throw new HTTPError('Server Error', 503);
      } catch (error) {
        expect((error as HTTPError).status).toBe(503);
      }
    });
  });

  describe('edge cases', () => {
    it('should handle empty message', () => {
      const error = new HTTPError('', 400);

      expect(error.message).toBe('');
      expect(error.status).toBe(400);
    });

    it('should handle status code 0', () => {
      const error = new HTTPError('Error', 0);

      expect(error.status).toBe(0);
    });

    it('should handle negative status codes', () => {
      const error = new HTTPError('Error', -1);

      expect(error.status).toBe(-1);
    });

    it('should handle very long error messages', () => {
      const longMessage = 'A'.repeat(1000);
      const error = new HTTPError(longMessage, 400);

      expect(error.message).toBe(longMessage);
      expect(error.message).toHaveLength(1000);
    });

    it('should handle special characters in message', () => {
      const specialMessage = 'Error: <script>alert("XSS")</script> & "quotes"';
      const error = new HTTPError(specialMessage, 400);

      expect(error.message).toBe(specialMessage);
    });
  });

  describe('use cases', () => {
    it('should work in async error handling', async () => {
      const asyncFunction = async () => {
        throw new HTTPError('Async Error', 500);
      };

      await expect(asyncFunction()).rejects.toThrow(HTTPError);
      await expect(asyncFunction()).rejects.toThrow('Async Error');
    });

    it('should work in promise rejection', () => {
      const promise = Promise.reject(new HTTPError('Promise Error', 400));

      return expect(promise).rejects.toBeInstanceOf(HTTPError);
    });

    it('should allow checking status in catch block', async () => {
      const errorHandler = async () => {
        try {
          throw new HTTPError('Not Found', 404);
        } catch (error) {
          if (error instanceof HTTPError && error.status === 404) {
            return 'handled 404';
          }
          throw error;
        }
      };

      const result = await errorHandler();
      expect(result).toBe('handled 404');
    });
  });
});
