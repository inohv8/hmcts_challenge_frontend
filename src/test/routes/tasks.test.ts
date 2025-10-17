import bodyParser from 'body-parser';
import express, { Application, NextFunction, Response } from 'express';
import request from 'supertest';

import taskRoutes from '../../main/routes/tasks';
import caseworkerService from '../../main/services/caseworkerService';
import taskService from '../../main/services/taskService';

// Mock the services
jest.mock('../../main/services/taskService');
jest.mock('../../main/services/caseworkerService');

describe('Task Routes', () => {
  let app: Application;
  const mockTaskService = taskService as jest.Mocked<typeof taskService>;
  const mockCaseworkerService = caseworkerService as jest.Mocked<typeof caseworkerService>;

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

  beforeEach(() => {
    app = express();
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));

    // Mock CSRF token
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    app.use((req: any, res: Response, next: NextFunction) => {
      req.csrfToken = () => 'mock-csrf-token';
      next();
    });

    // Mock view rendering - properly handle template rendering without circular reference issues
    app.set('view engine', 'njk');
    app.set('views', 'src/main/views');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    app.engine('njk', (path: string, options: any, callback: (err: Error | null, html?: string) => void) => {
      // Return simplified JSON for easy testing - avoid circular references
      try {
        const safeOptions = {
          pageTitle: options.pageTitle,
          tasks: options.tasks,
          task: options.task,
          timeline: options.timeline,
          caseworkers: options.caseworkers,
          errors: options.errors,
          successMessage: options.successMessage,
          errorMessage: options.errorMessage,
          isCreating: options.isCreating,
          submitButtonText: options.submitButtonText,
        };
        callback(null, JSON.stringify(safeOptions));
      } catch (error) {
        callback(error as Error);
      }
    });

    taskRoutes(app);

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('GET /tasks', () => {
    it('should render tasks list page', async () => {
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

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getAllTasks = jest.fn().mockResolvedValue(mockTasks as any);

      const response = await request(app).get('/tasks');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.tasks).toBeDefined();
      expect(renderedData.tasks).toHaveLength(2);
    });

    it('should handle errors gracefully', async () => {
      mockTaskService.getAllTasks = jest.fn().mockRejectedValue(new Error('Network error'));

      const response = await request(app).get('/tasks');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.tasks).toEqual([]);
      expect(renderedData.errorMessage).toBeDefined();
    });
  });

  describe('GET /tasks/create', () => {
    it('should render create task form', async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue(mockCaseworkers as any);

      const response = await request(app).get('/tasks/create');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.pageTitle).toBe('Create Task');
    });
  });

  describe('POST /tasks/create', () => {
    it('should create a task with valid data', async () => {
      const taskData = {
        title: 'New Task',
        description: 'Task description',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '23:59',
      };

      const mockCreatedTask = {
        id: 1,
        title: 'New Task',
        description: 'Task description',
        status: 'PENDING',
        dueDateTime: '2025-12-31T23:59:00',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.createTask = jest.fn().mockResolvedValue(mockCreatedTask as any);

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks?success=');
    });

    it('should reject task with missing title', async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue([] as any);

      const taskData = {
        title: '',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '23:59',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.errors).toBeDefined();
      expect(renderedData.errors.length).toBeGreaterThan(0);
    });

    it('should reject task with past due date', async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue([] as any);

      const taskData = {
        title: 'Task with past date',
        'dueDate-day': '01',
        'dueDate-month': '01',
        'dueDate-year': '2020',
        dueTime: '12:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.errors).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dateError = renderedData.errors.find((e: any) => e.param === 'dueDate');
      expect(dateError).toBeDefined();
    });
  });

  describe('GET /tasks/:id', () => {
    it('should render task detail page', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: 'PENDING',
        dueDateTime: '2025-12-31T23:59:59',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);

      const response = await request(app).get('/tasks/1');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.task).toBeDefined();
      expect(renderedData.task.id).toBe(1);
    });

    it('should handle task not found', async () => {
      mockTaskService.getTaskById = jest.fn().mockRejectedValue({
        response: { status: 404 },
      });

      const response = await request(app).get('/tasks/999');

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks?error=');
    });
  });

  describe('POST /tasks/:id/status', () => {
    it('should update task status', async () => {
      const mockUpdatedTask = {
        id: 1,
        title: 'Test Task',
        status: 'IN_PROGRESS',
        dueDateTime: '2025-12-31T23:59:59',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.updateTaskStatus = jest.fn().mockResolvedValue(mockUpdatedTask as any);

      const response = await request(app).post('/tasks/1/status').send({ status: 'IN_PROGRESS' });

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks/1?success=');
    });

    it('should reject invalid status', async () => {
      const response = await request(app).post('/tasks/1/status').send({ status: 'INVALID_STATUS' });

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks/1?error=');
    });
  });

  describe('POST /tasks/:id/delete', () => {
    it('should delete a task', async () => {
      mockTaskService.deleteTask = jest.fn().mockResolvedValue(undefined);

      const response = await request(app).post('/tasks/1/delete');

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks?success=');
    });

    it('should handle delete errors', async () => {
      mockTaskService.deleteTask = jest.fn().mockRejectedValue({
        response: { status: 404 },
      });

      const response = await request(app).post('/tasks/999/delete');

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('?error=');
    });
  });

  describe('GET /tasks/create with caseworkers', () => {
    it('should load caseworkers for create form', async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue(mockCaseworkers as any);

      const response = await request(app).get('/tasks/create');

      expect(response.status).toBe(200);
      expect(mockCaseworkerService.getAllCaseworkers).toHaveBeenCalled();
      const renderedData = JSON.parse(response.text);
      expect(renderedData.caseworkers).toEqual(mockCaseworkers);
    });

    it('should handle caseworker service errors', async () => {
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockRejectedValue(new Error('API Error'));

      const response = await request(app).get('/tasks/create');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.caseworkers).toEqual([]);
    });
  });

  describe('POST /tasks/create - validation tests', () => {
    beforeEach(() => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue(mockCaseworkers as any);
    });

    it('should reject title shorter than 3 characters', async () => {
      const taskData = {
        title: 'AB',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '10:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.errors).toBeDefined();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const titleError = renderedData.errors.find((e: any) => e.param === 'title');
      expect(titleError?.msg).toContain('at least 3 characters');
    });

    it('should reject title longer than 200 characters', async () => {
      const taskData = {
        title: 'A'.repeat(201),
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '10:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const titleError = renderedData.errors.find((e: any) => e.param === 'title');
      expect(titleError?.msg).toContain('200 characters or less');
    });

    it('should reject description longer than 2000 characters', async () => {
      const taskData = {
        title: 'Valid Title',
        description: 'A'.repeat(2001),
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '10:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const descError = renderedData.errors.find((e: any) => e.param === 'description');
      expect(descError?.msg).toContain('2000 characters or less');
    });

    it('should reject invalid date (February 31st)', async () => {
      const taskData = {
        title: 'Valid Title',
        'dueDate-day': '31',
        'dueDate-month': '2',
        'dueDate-year': '2025',
        dueTime: '10:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const dateError = renderedData.errors.find((e: any) => e.param === 'dueDate');
      expect(dateError?.msg).toContain('real date');
    });

    it('should reject invalid time format', async () => {
      const taskData = {
        title: 'Valid Title',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '25:00',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timeError = renderedData.errors.find((e: any) => e.param === 'dueTime');
      expect(timeError?.msg).toContain('HH:MM format');
    });

    it('should reject time with invalid minutes', async () => {
      const taskData = {
        title: 'Valid Title',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '10:60',
      };

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const timeError = renderedData.errors.find((e: any) => e.param === 'dueTime');
      expect(timeError?.msg).toContain('HH:MM format');
    });

    it('should accept valid task with all fields', async () => {
      const taskData = {
        title: 'Valid Task Title',
        description: 'Valid description',
        'dueDate-day': '31',
        'dueDate-month': '12',
        'dueDate-year': '2025',
        dueTime: '14:30',
        assignedToId: '1',
      };

      const mockCreatedTask = {
        id: 1,
        title: 'Valid Task Title',
        description: 'Valid description',
        status: 'PENDING',
        dueDateTime: '2025-12-31T14:30:00Z',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.createTask = jest.fn().mockResolvedValue(mockCreatedTask as any);

      const response = await request(app).post('/tasks/create').send(taskData);

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks?success=');
      expect(mockTaskService.createTask).toHaveBeenCalled();
    });
  });

  describe('GET /tasks/:id/edit', () => {
    it('should load task and caseworkers for editing', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        status: 'PENDING',
        dueDateTime: '2025-12-31T10:00:00Z',
        assignedTo: {
          id: 1,
          fullName: 'John Doe',
        },
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockCaseworkerService.getAllCaseworkers = jest.fn().mockResolvedValue(mockCaseworkers as any);

      const response = await request(app).get('/tasks/1/edit');

      expect(response.status).toBe(200);
      expect(mockTaskService.getTaskById).toHaveBeenCalledWith(1);
      expect(mockCaseworkerService.getAllCaseworkers).toHaveBeenCalled();
    });

    it('should redirect for invalid task ID', async () => {
      const response = await request(app).get('/tasks/invalid/edit');

      expect(response.status).toBe(302);
      expect(response.header.location).toMatch(/error=Invalid/);
    });
  });

  describe('POST /tasks/:id/assign', () => {
    it('should update task assignment', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        status: 'PENDING',
        dueDateTime: '2025-12-31T10:00:00Z',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.updateTask = jest.fn().mockResolvedValue(mockTask as any);

      const response = await request(app).post('/tasks/1/assign').send({ assignedToId: '2' });

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('/tasks/1?success=');
      expect(mockTaskService.updateTask).toHaveBeenCalled();
    });

    it('should handle unassignment (empty assignedToId)', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        status: 'PENDING',
        dueDateTime: '2025-12-31T10:00:00Z',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.updateTask = jest.fn().mockResolvedValue(mockTask as any);

      const response = await request(app).post('/tasks/1/assign').send({ assignedToId: '' });

      expect(response.status).toBe(302);
      expect(response.header.location).toContain('success');
    });
  });

  describe('GET /tasks/:id/history', () => {
    it('should load task history', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
      };

      const mockTimeline = [
        {
          id: 1,
          taskId: 1,
          changeType: 'CREATED',
          changedBy: 'System',
          changedAt: '2025-01-01T08:00:00Z',
        },
      ];

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskTimeline = jest.fn().mockResolvedValue(mockTimeline as any);

      const response = await request(app).get('/tasks/1/history');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.task).toBeDefined();
      expect(renderedData.timeline).toBeDefined();
      expect(mockTaskService.getTaskTimeline).toHaveBeenCalledWith(1);
    });

    it('should redirect for invalid task ID', async () => {
      const response = await request(app).get('/tasks/invalid/history');

      expect(response.status).toBe(302);
      expect(response.header.location).toMatch(/error=Invalid/);
    });
  });

  describe('GET /tasks/:id/delete', () => {
    it('should show delete confirmation with task details', async () => {
      const mockTask = {
        id: 1,
        title: 'Test Task',
        dueDateTime: '2025-12-31T10:00:00Z',
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      mockTaskService.getTaskById = jest.fn().mockResolvedValue(mockTask as any);

      const response = await request(app).get('/tasks/1/delete');

      expect(response.status).toBe(200);
      const renderedData = JSON.parse(response.text);
      expect(renderedData.task).toBeDefined();
      expect(mockTaskService.getTaskById).toHaveBeenCalledWith(1);
    });
  });
});
