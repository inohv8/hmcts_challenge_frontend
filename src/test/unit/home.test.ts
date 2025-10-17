import axios from 'axios';
import express, { Application } from 'express';
import request from 'supertest';

import homeRoutes from '../../main/routes/home';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Home Route', () => {
  let app: Application;

  beforeEach(() => {
    // Create Express app
    app = express();

    // Mock view engine - handle the rendering without circular references
    app.set('view engine', 'njk');
    app.set('views', 'src/main/views');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    app.engine('njk', (path: string, options: any, callback: (err: Error | null, html?: string) => void) => {
      try {
        // Only extract the data we care about for testing
        const safeOptions = {
          example: options.example,
        };
        callback(null, JSON.stringify(safeOptions));
      } catch (error) {
        callback(error as Error);
      }
    });

    // Register routes
    homeRoutes(app);

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('GET /', () => {
    it('should render home page with example data on successful API call', async () => {
      const mockData = {
        id: 1,
        caseNumber: 'ABC123',
        title: 'Test Case',
        description: 'Test Description',
        status: 'Open',
        createdDate: '2025-01-01T00:00:00Z',
      };

      mockedAxios.get.mockResolvedValue({
        data: mockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:4000/get-example-case');

      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toEqual(mockData);
    });

    it('should render home page with empty data when API call fails', async () => {
      mockedAxios.get.mockRejectedValue(new Error('Network error'));

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:4000/get-example-case');

      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toBeUndefined();
    });

    it('should handle API timeout gracefully', async () => {
      mockedAxios.get.mockRejectedValue({
        code: 'ETIMEDOUT',
        message: 'Request timeout',
      });

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toBeUndefined();
    });

    it('should handle API 404 error', async () => {
      mockedAxios.get.mockRejectedValue({
        response: {
          status: 404,
          data: { message: 'Not Found' },
        },
      });

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toBeUndefined();
    });

    it('should handle API 500 error', async () => {
      mockedAxios.get.mockRejectedValue({
        response: {
          status: 500,
          data: { message: 'Internal Server Error' },
        },
      });

      const response = await request(app).get('/');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toBeUndefined();
    });

    it('should render home page with complex example data', async () => {
      const complexMockData = {
        id: 999,
        caseNumber: 'COMPLEX-2025',
        title: 'Complex Test Case',
        description: 'A more complex test description with special characters: !@#$%',
        status: 'In Progress',
        createdDate: '2025-10-17T10:30:00Z',
        metadata: {
          priority: 'High',
          assignedTo: 'John Doe',
        },
      };

      mockedAxios.get.mockResolvedValue({
        data: complexMockData,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const response = await request(app).get('/');

      expect(response.status).toBe(200);

      const renderedData = JSON.parse(response.text);
      expect(renderedData.example).toEqual(complexMockData);
      expect(renderedData.example.metadata).toBeDefined();
      expect(renderedData.example.metadata.priority).toBe('High');
    });
  });
});
