import { AxiosResponse } from 'axios';

import taskService from '../../main/services/taskService';

describe('TaskService', () => {
  // Access the private api property for mocking
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mockApi = (taskService as any).api;

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
  });

  describe('getAllTasks', () => {
    it('should return all tasks', async () => {
      const mockTasks = [
        {
          id: 1,
          title: 'Test Task 1',
          status: 'PENDING',
          dueDateTime: '2025-12-31T23:59:59',
        },
        {
          id: 2,
          title: 'Test Task 2',
          status: 'IN_PROGRESS',
          dueDateTime: '2025-11-30T12:00:00',
        },
      ];

      const mockResponse: AxiosResponse = {
        data: mockTasks,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.getAllTasks = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.getAllTasks();

      expect(result).toEqual(mockTasks);
      expect(mockApi.getAllTasks).toHaveBeenCalledTimes(1);
    });

    it('should handle errors when fetching tasks', async () => {
      mockApi.getAllTasks = jest.fn().mockRejectedValue(new Error('Network error'));

      await expect(taskService.getAllTasks()).rejects.toThrow('Network error');
    });
  });

  describe('getTaskById', () => {
    it('should return a single task by ID', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: 'PENDING',
        dueDateTime: '2025-12-31T23:59:59',
      };

      const mockResponse: AxiosResponse = {
        data: mockTask,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.getTaskById = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.getTaskById(1);

      expect(result).toEqual(mockTask);
      expect(mockApi.getTaskById).toHaveBeenCalledWith({ id: 1 });
    });

    it('should handle 404 when task not found', async () => {
      mockApi.getTaskById = jest.fn().mockRejectedValue({
        response: { status: 404 },
      });

      await expect(taskService.getTaskById(999)).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('createTask', () => {
    it('should create a new task', async () => {
      const taskRequest = {
        title: 'New Task',
        description: 'New Description',
        status: 'PENDING' as const,
        dueDateTime: '2025-12-31T23:59:59',
      };

      const mockCreatedTask = {
        id: 1,
        ...taskRequest,
      };

      const mockResponse: AxiosResponse = {
        data: mockCreatedTask,
        status: 201,
        statusText: 'Created',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.createTask = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.createTask(taskRequest);

      expect(result).toEqual(mockCreatedTask);
      expect(mockApi.createTask).toHaveBeenCalledWith({ taskRequest });
    });

    it('should handle validation errors', async () => {
      const taskRequest = {
        title: '',
        status: 'PENDING' as const,
        dueDateTime: '2025-12-31T23:59:59',
      };

      mockApi.createTask = jest.fn().mockRejectedValue({
        response: {
          status: 400,
          data: { error: 'Validation error' },
        },
      });

      await expect(taskService.createTask(taskRequest)).rejects.toMatchObject({
        response: { status: 400 },
      });
    });
  });

  describe('updateTask', () => {
    it('should update an existing task', async () => {
      const taskId = 1;
      const taskRequest = {
        title: 'Updated Task',
        description: 'Updated Description',
        status: 'IN_PROGRESS' as const,
        dueDateTime: '2025-12-31T23:59:59',
      };

      const mockUpdatedTask = {
        id: taskId,
        ...taskRequest,
      };

      const mockResponse: AxiosResponse = {
        data: mockUpdatedTask,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.updateTask = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.updateTask(taskId, taskRequest);

      expect(result).toEqual(mockUpdatedTask);
      expect(mockApi.updateTask).toHaveBeenCalledWith({ id: taskId, taskRequest });
    });
  });

  describe('updateTaskStatus', () => {
    it('should update task status', async () => {
      const taskId = 1;
      const newStatus = 'COMPLETED';

      const mockUpdatedTask = {
        id: taskId,
        title: 'Test Task',
        status: newStatus,
        dueDateTime: '2025-12-31T23:59:59',
      };

      const mockResponse: AxiosResponse = {
        data: mockUpdatedTask,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.updateTaskStatus = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.updateTaskStatus(taskId, newStatus);

      expect(result).toEqual(mockUpdatedTask);
      expect(mockApi.updateTaskStatus).toHaveBeenCalledWith({
        id: taskId,
        taskStatusUpdateRequest: { status: newStatus },
      });
    });
  });

  describe('deleteTask', () => {
    it('should delete a task', async () => {
      const taskId = 1;

      const mockResponse: AxiosResponse = {
        data: undefined,
        status: 204,
        statusText: 'No Content',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.deleteTask = jest.fn().mockResolvedValue(mockResponse);

      await taskService.deleteTask(taskId);

      expect(mockApi.deleteTask).toHaveBeenCalledWith({ id: taskId });
    });

    it('should handle errors when deleting task', async () => {
      const taskId = 999;

      mockApi.deleteTask = jest.fn().mockRejectedValue({
        response: { status: 404 },
      });

      await expect(taskService.deleteTask(taskId)).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('getTaskTimeline', () => {
    it('should return task timeline/history', async () => {
      const taskId = 1;
      const mockTimeline = [
        {
          id: 1,
          taskId: 1,
          changedBy: 'John Doe',
          changeType: 'STATUS_CHANGE',
          oldValue: 'PENDING',
          newValue: 'IN_PROGRESS',
          timestamp: '2025-10-15T10:30:00Z',
        },
        {
          id: 2,
          taskId: 1,
          changedBy: 'Jane Smith',
          changeType: 'ASSIGNMENT',
          oldValue: null,
          newValue: 'John Doe',
          timestamp: '2025-10-16T14:20:00Z',
        },
      ];

      const mockResponse: AxiosResponse = {
        data: mockTimeline,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.getTaskTimeline = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.getTaskTimeline(taskId);

      expect(result).toEqual(mockTimeline);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(2);
      expect(mockApi.getTaskTimeline).toHaveBeenCalledWith({ id: taskId });
    });

    it('should return empty array when timeline data is not an array', async () => {
      const taskId = 1;

      const mockResponse: AxiosResponse = {
        data: null,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.getTaskTimeline = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.getTaskTimeline(taskId);

      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
    });

    it('should return empty array for empty timeline', async () => {
      const taskId = 1;

      const mockResponse: AxiosResponse = {
        data: [],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {
          headers: {} as never,
        } as never,
      };

      mockApi.getTaskTimeline = jest.fn().mockResolvedValue(mockResponse);

      const result = await taskService.getTaskTimeline(taskId);

      expect(result).toEqual([]);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it('should handle errors when fetching timeline', async () => {
      const taskId = 999;

      mockApi.getTaskTimeline = jest.fn().mockRejectedValue({
        response: { status: 404 },
      });

      await expect(taskService.getTaskTimeline(taskId)).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });
});
