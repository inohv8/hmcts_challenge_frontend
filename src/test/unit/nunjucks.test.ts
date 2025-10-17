import express from 'express';

import { Nunjucks } from '../../main/modules/nunjucks';

// Mock nunjucks
jest.mock('nunjucks');

describe('Nunjucks Module', () => {
  let app: express.Express;

  beforeEach(() => {
    app = express();
    jest.clearAllMocks();
  });

  describe('Constructor', () => {
    it('should create instance with development mode enabled', () => {
      const nunjucks = new Nunjucks(true);
      expect(nunjucks.developmentMode).toBe(true);
    });

    it('should create instance with development mode disabled', () => {
      const nunjucks = new Nunjucks(false);
      expect(nunjucks.developmentMode).toBe(false);
    });
  });

  describe('enableFor', () => {
    it('should configure nunjucks for Express app', () => {
      const nunjucks = new Nunjucks(true);
      const setSpy = jest.spyOn(app, 'set');
      const useSpy = jest.spyOn(app, 'use');

      nunjucks.enableFor(app);

      expect(setSpy).toHaveBeenCalledWith('view engine', 'njk');
      expect(useSpy).toHaveBeenCalled();
    });

    it('should add middleware for pagePath', () => {
      const nunjucks = new Nunjucks(false);
      const middlewares: any[] = [];

      // Capture middleware
      jest.spyOn(app, 'use').mockImplementation((middleware: any) => {
        middlewares.push(middleware);
        return app;
      });

      nunjucks.enableFor(app);

      // Find the pagePath middleware
      const pagePathMiddleware = middlewares.find(m => typeof m === 'function');
      expect(pagePathMiddleware).toBeDefined();

      // Test the middleware
      const mockReq = { path: '/test-path' } as any;
      const mockRes = { locals: {} } as any;
      const mockNext = jest.fn();

      pagePathMiddleware(mockReq, mockRes, mockNext);

      expect(mockRes.locals.pagePath).toBe('/test-path');
      expect(mockNext).toHaveBeenCalled();
    });

    it('should enable watch mode when in development', () => {
      const nunjucksMock = require('nunjucks');
      const configureSpy = jest.fn().mockReturnValue({});
      nunjucksMock.configure = configureSpy;

      const nunjucks = new Nunjucks(true);
      nunjucks.enableFor(app);

      expect(configureSpy).toHaveBeenCalled();
      const configArg = configureSpy.mock.calls[0][1];
      expect(configArg.watch).toBe(true);
    });

    it('should disable watch mode when not in development', () => {
      const nunjucksMock = require('nunjucks');
      const configureSpy = jest.fn().mockReturnValue({});
      nunjucksMock.configure = configureSpy;

      const nunjucks = new Nunjucks(false);
      nunjucks.enableFor(app);

      expect(configureSpy).toHaveBeenCalled();
      const configArg = configureSpy.mock.calls[0][1];
      expect(configArg.watch).toBe(false);
    });
  });
});
