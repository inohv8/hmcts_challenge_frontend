// Create mock functions that will be used by the mocked API
const mockGetAllCaseworkers = jest.fn();
const mockGetCaseworkerById = jest.fn();

// Mock the SDK module before importing the service
jest.mock('../../../sdk/api-sdk', () => ({
  CaseworkerManagementApi: jest.fn().mockImplementation(() => ({
    getAllCaseworkers: mockGetAllCaseworkers,
    getCaseworkerById: mockGetCaseworkerById,
  })),
  Configuration: jest.fn(),
}));

// Import the service AFTER the mock is set up
import caseworkerService from '../../main/services/caseworkerService';

describe('Caseworker Service', () => {
  beforeEach(() => {
    // Clear mock calls between tests
    jest.clearAllMocks();
  });

  describe('getAllCaseworkers', () => {
    it('should return array of caseworkers', async () => {
      const mockCaseworkers = [
        {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@test.com',
          fullName: 'John Doe',
        },
        {
          id: 2,
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@test.com',
          fullName: 'Jane Smith',
        },
      ];

      // Mock the API response
      mockGetAllCaseworkers.mockResolvedValue({
        data: mockCaseworkers,
      });

      const result = await caseworkerService.getAllCaseworkers();

      expect(result).toEqual(mockCaseworkers);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
    });

    it('should return empty array when API returns non-array', async () => {
      mockGetAllCaseworkers.mockResolvedValue({
        data: null,
      });

      const result = await caseworkerService.getAllCaseworkers();

      expect(result).toEqual([]);
    });

    it('should handle API errors', async () => {
      mockGetAllCaseworkers.mockRejectedValue(new Error('Network error'));

      await expect(caseworkerService.getAllCaseworkers()).rejects.toThrow('Network error');
    });

    it('should return empty array for empty response', async () => {
      mockGetAllCaseworkers.mockResolvedValue({
        data: [],
      });

      const result = await caseworkerService.getAllCaseworkers();

      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });
  });

  describe('getCaseworkerById', () => {
    it('should return a single caseworker', async () => {
      const mockCaseworker = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        fullName: 'John Doe',
      };

      mockGetCaseworkerById.mockResolvedValue({
        data: mockCaseworker,
      });

      const result = await caseworkerService.getCaseworkerById(1);

      expect(result).toEqual(mockCaseworker);
      expect(result.id).toBe(1);
      expect(result.fullName).toBe('John Doe');
    });

    it('should handle not found errors', async () => {
      mockGetCaseworkerById.mockRejectedValue({
        response: { status: 404 },
      });

      await expect(caseworkerService.getCaseworkerById(999)).rejects.toEqual({
        response: { status: 404 },
      });
    });

    it('should call API with correct parameters', async () => {
      const mockCaseworker = {
        id: 5,
        firstName: 'Test',
        lastName: 'User',
        email: 'test@test.com',
        fullName: 'Test User',
      };

      mockGetCaseworkerById.mockResolvedValue({
        data: mockCaseworker,
      });

      await caseworkerService.getCaseworkerById(5);

      expect(mockGetCaseworkerById).toHaveBeenCalledWith({ id: 5 });
    });
  });

  describe('Caseworker data structure', () => {
    it('should have correct caseworker structure', async () => {
      const mockCaseworker = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@test.com',
        fullName: 'John Doe',
      };

      mockGetCaseworkerById.mockResolvedValue({
        data: mockCaseworker,
      });

      const result = await caseworkerService.getCaseworkerById(1);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('firstName');
      expect(result).toHaveProperty('lastName');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('fullName');

      expect(typeof result.id).toBe('number');
      expect(typeof result.firstName).toBe('string');
      expect(typeof result.lastName).toBe('string');
      expect(typeof result.email).toBe('string');
      expect(typeof result.fullName).toBe('string');
    });
  });
});
