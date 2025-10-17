import { Application, NextFunction, Request, Response } from 'express';

import { TaskRequest, TaskRequestStatusEnum } from '../../../sdk/api-sdk';
import caseworkerService from '../services/caseworkerService';
import taskService from '../services/taskService';

interface ValidationError {
  param: string;
  msg: string;
}

function dateInputToDate(data: any, prefix: string, time: string | null): Date | null {
  const day = parseInt(data[`${prefix}-day`], 10);
  const month = parseInt(data[`${prefix}-month`], 10);
  const year = parseInt(data[`${prefix}-year`], 10);

  if (isNaN(day) || isNaN(month) || isNaN(year)) {
    return null;
  }

  const date = new Date(year, month - 1, day);
  if (time) {
    const [hours, minutes] = time.split(':').map((part: string) => parseInt(part, 10));
    if (!isNaN(hours) && !isNaN(minutes)) {
      date.setHours(hours, minutes, 0, 0);
    }
  }
  return date.getDate() === day && date.getMonth() === month - 1 && date.getFullYear() === year ? date : null;
}

/**
 * Validates task form data
 */
function validateTaskForm(body: any, isEdit: boolean = false): ValidationError[] {
  const errors: ValidationError[] = [];

  // Validate title
  if (!body.title || body.title.trim().length === 0) {
    errors.push({ param: 'title', msg: 'Enter a task title' });
  } else if (body.title.trim().length < 3) {
    errors.push({ param: 'title', msg: 'Task title must be at least 3 characters' });
  } else if (body.title.length > 200) {
    errors.push({ param: 'title', msg: 'Task title must be 200 characters or less' });
  }

  // Validate description (optional but with length constraint)
  if (body.description && body.description.trim().length > 0) {
    if (body.description.length > 2000) {
      errors.push({ param: 'description', msg: 'Task description must be 2000 characters or less' });
    }
  }

  // Validate status only if provided (for editing)
  if (body.status) {
    const validStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];
    if (!validStatuses.includes(body.status)) {
      errors.push({ param: 'status', msg: 'Select a valid task status' });
    }
  }

  // Validate due date
  const { dueDateDay, dueDateMonth, dueDateYear } = {
    dueDateDay: body['dueDate-day'],
    dueDateMonth: body['dueDate-month'],
    dueDateYear: body['dueDate-year'],
  };
  if (!dueDateDay || !dueDateMonth || !dueDateYear) {
    errors.push({ param: 'dueDate', msg: 'Enter a due date' });
  } else {
    const day = parseInt(dueDateDay, 10);
    const month = parseInt(dueDateMonth, 10);
    const year = parseInt(dueDateYear, 10);

    if (isNaN(day) || isNaN(month) || isNaN(year)) {
      errors.push({ param: 'dueDate', msg: 'Due date must be a valid date' });
    } else if (day < 1 || day > 31) {
      errors.push({ param: 'dueDate', msg: 'Day must be between 1 and 31' });
    } else if (month < 1 || month > 12) {
      errors.push({ param: 'dueDate', msg: 'Month must be between 1 and 12' });
    } else if (year < 2000 || year > 2100) {
      errors.push({ param: 'dueDate', msg: 'Year must be between 2000 and 2100' });
    } else {
      const dueDate = new Date(year, month - 1, day);
      if (dueDate.getDate() !== day || dueDate.getMonth() !== month - 1 || dueDate.getFullYear() !== year) {
        errors.push({ param: 'dueDate', msg: 'Due date must be a real date' });
      } else {
        // Check if date is in the past
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        dueDate.setHours(0, 0, 0, 0);
        if (dueDate < now) {
          errors.push({ param: 'dueDate', msg: 'Due date must be today or in the future' });
        }
      }
    }
  }

  // Validate due time
  if (!body.dueTime) {
    errors.push({ param: 'dueTime', msg: 'Enter a due time' });
  } else {
    const timePattern = /^([01]?[0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timePattern.test(body.dueTime)) {
      errors.push({ param: 'dueTime', msg: 'Due time must be in HH:MM format (24-hour)' });
    }
  }

  // Validate assignedToId if provided
  if (body.assignedToId && body.assignedToId !== '') {
    const assignedToId = parseInt(body.assignedToId, 10);
    if (isNaN(assignedToId) || assignedToId < 1) {
      errors.push({ param: 'assignedToId', msg: 'Select a valid caseworker' });
    }
  }

  return errors;
}

/**
 * Converts form data to TaskRequest format
 */
function formToTaskRequest(body: any): TaskRequest {
  const dueDateTime = dateInputToDate(body, 'dueDate', body.dueTime)?.toISOString() || '';

  const taskRequest: TaskRequest = {
    title: body.title.trim(),
    description: body.description ? body.description.trim() : undefined,
    status: body.status || 'PENDING', // Default to PENDING if not provided
    dueDateTime,
  };

  // Add assignedToId if provided
  if (body.assignedToId && body.assignedToId !== '') {
    taskRequest.assignedToId = parseInt(body.assignedToId, 10);
  }

  return taskRequest;
}

/**
 * Formats a date string for display (DD/MM/YYYY HH:mm)
 */
function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  } catch {
    return dateString;
  }
}

/**
 * Formats a date string for display (DD MMMM YYYY)
 */
function formatDateLong(dateString: string): string {
  try {
    const date = new Date(dateString);
    const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
  } catch {
    return dateString;
  }
}

/**
 * Formats time from a date string (HH:mm)
 */
function formatTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  } catch {
    return dateString;
  }
}

export default function (app: Application): void {
  /**
   * GET /tasks - List all tasks
   */
  app.get('/tasks', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tasksResponse = await taskService.getAllTasks();
      const tasks = Array.isArray(tasksResponse) ? tasksResponse : [];

      // Format dates for display
      const tasksWithFormattedDates = tasks.map(task => ({
        ...task,
        formattedDueDate: task.dueDateTime ? formatDate(task.dueDateTime) : '-',
      }));

      res.render('tasks', {
        tasks: tasksWithFormattedDates,
        successMessage: req.query.success,
        errorMessage: req.query.error,
      });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.render('tasks', {
        tasks: [],
        errorMessage: 'Failed to load tasks. Please try again.',
      });
    }
  });

  /**
   * GET /tasks/create - Show create task form
   */
  app.get('/tasks/create', async (req: Request, res: Response) => {
    try {
      const caseworkers = await caseworkerService.getAllCaseworkers();

      res.render('task-form', {
        pageTitle: 'Create Task',
        submitButtonText: 'Create task',
        task: { status: 'PENDING' },
        caseworkers,
        isCreating: true, // Hide status field when creating
        backLink: '/tasks',
        cancelLink: '/tasks',
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching caseworkers:', error);
      res.render('task-form', {
        pageTitle: 'Create Task',
        submitButtonText: 'Create task',
        task: { status: 'PENDING' },
        caseworkers: [],
        isCreating: true,
        backLink: '/tasks',
        cancelLink: '/tasks',
        csrfToken: req.csrfToken?.() || '',
      });
    }
  });

  /**
   * POST /tasks/create - Handle create task form submission
   */
  app.post('/tasks/create', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const errors = validateTaskForm(req.body);
      const caseworkers = await caseworkerService.getAllCaseworkers();

      if (errors.length > 0) {
        return res.render('task-form', {
          pageTitle: 'Create Task',
          submitButtonText: 'Create task',
          task: req.body,
          caseworkers,
          isCreating: true,
          errors,
          backLink: '/tasks',
          cancelLink: '/tasks',
          csrfToken: req.csrfToken?.() || '',
        });
      }

      const taskRequest = formToTaskRequest(req.body);
      await taskService.createTask(taskRequest);

      res.redirect('/tasks?success=Task created successfully');
    } catch (error) {
      console.error('Error creating task:', error);
      const caseworkers = await caseworkerService.getAllCaseworkers();
      res.render('task-form', {
        pageTitle: 'Create Task',
        submitButtonText: 'Create task',
        task: req.body,
        caseworkers,
        isCreating: true,
        errors: [{ param: '', msg: 'Failed to create task. Please try again.' }],
        backLink: '/tasks',
        cancelLink: '/tasks',
        csrfToken: req.csrfToken?.() || '',
      });
    }
  });

  /**
   * GET /tasks/:id - View task details
   */
  app.get('/tasks/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);

      // Format dates for display
      const taskWithFormattedDates = {
        ...task,
        formattedDueDate: task.dueDateTime ? formatDateLong(task.dueDateTime) : '-',
        formattedDueTime: task.dueDateTime ? formatTime(task.dueDateTime) : '-',
      };

      res.render('task-detail', {
        task: taskWithFormattedDates,
        successMessage: req.query.success,
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching task:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * GET /tasks/:id/history - View task history
   */
  app.get('/tasks/:id/history', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);
      const timeline = await taskService.getTaskTimeline(taskId);

      // Format timeline dates
      const formattedTimeline = timeline.map(entry => ({
        ...entry,
        formattedDate: entry.changedAt ? formatDateLong(entry.changedAt) : '-',
        formattedTime: entry.changedAt ? formatTime(entry.changedAt) : '-',
      }));

      res.render('task-history', {
        task,
        timeline: formattedTimeline,
      });
    } catch (error) {
      console.error('Error fetching task history:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * GET /tasks/:id/edit - Show edit task form
   */
  app.get('/tasks/:id/edit', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);
      const caseworkers = await caseworkerService.getAllCaseworkers();

      // Parse dueDateTime for form
      const taskWithTime: any = { ...task };
      if (task.dueDateTime) {
        const dueDate = new Date(task.dueDateTime);
        taskWithTime.dueTime = `${String(dueDate.getHours()).padStart(2, '0')}:${String(dueDate.getMinutes()).padStart(2, '0')}`;
        taskWithTime.dueDateParts = {
          day: String(dueDate.getDate()),
          month: String(dueDate.getMonth() + 1),
          year: String(dueDate.getFullYear()),
        };
      }
      // Set assignedToId for the form
      if (task.assignedTo) {
        taskWithTime.assignedToId = task.assignedTo.id;
      }

      res.render('task-form', {
        pageTitle: 'Edit Task',
        submitButtonText: 'Update task',
        task: taskWithTime,
        caseworkers,
        backLink: `/tasks/${taskId}`,
        cancelLink: `/tasks/${taskId}`,
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching task:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * POST /tasks/:id/edit - Handle edit task form submission
   */
  app.post('/tasks/:id/edit', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const errors = validateTaskForm(req.body, true);
      const caseworkers = await caseworkerService.getAllCaseworkers();

      if (errors.length > 0) {
        return res.render('task-form', {
          pageTitle: 'Edit Task',
          submitButtonText: 'Update task',
          task: { ...req.body, id: taskId },
          caseworkers,
          isCreating: false,
          errors,
          backLink: `/tasks/${taskId}`,
          cancelLink: `/tasks/${taskId}`,
          csrfToken: req.csrfToken?.() || '',
        });
      }

      const taskRequest = formToTaskRequest(req.body);
      await taskService.updateTask(taskId, taskRequest);

      res.redirect(`/tasks/${taskId}?success=Task updated successfully`);
    } catch (error) {
      console.error('Error updating task:', error);
      res.render('task-form', {
        pageTitle: 'Edit Task',
        submitButtonText: 'Update task',
        task: { ...req.body, id: parseInt(req.params.id, 10) },
        errors: [{ param: 'title', msg: 'Failed to update task. Please try again.' }],
        backLink: `/tasks/${req.params.id}`,
        cancelLink: `/tasks/${req.params.id}`,
        csrfToken: req.csrfToken?.() || '',
      });
    }
  });

  /**
   * GET /tasks/:id/status - Show change status form
   */
  app.get('/tasks/:id/status', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);

      res.render('task-status-change', {
        task,
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching task:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * POST /tasks/:id/status - Update task status
   */
  app.post('/tasks/:id/status', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const { status } = req.body;
      const validStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETED'];

      if (!status || !validStatuses.includes(status)) {
        return res.redirect(`/tasks/${taskId}?error=Invalid status`);
      }

      await taskService.updateTaskStatus(taskId, status);

      res.redirect(`/tasks/${taskId}?success=Task status updated successfully`);
    } catch (error) {
      console.error('Error updating task status:', error);
      res.redirect(`/tasks/${req.params.id}?error=Failed to update task status`);
    }
  });

  /**
   * GET /tasks/:id/assign - Show assignment change form
   */
  app.get('/tasks/:id/assign', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);
      const caseworkers = await caseworkerService.getAllCaseworkers();

      res.render('task-assignment-change', {
        task,
        caseworkers,
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching task or caseworkers:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * POST /tasks/:id/assign - Handle assignment change
   */
  app.post('/tasks/:id/assign', async (req: Request, res: Response) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const assignedToId = req.body.assignedToId ? parseInt(req.body.assignedToId, 10) : null;

      // Fetch the current task
      const task = await taskService.getTaskById(taskId);

      // Update the task with new assignment
      const updateRequest: TaskRequest = {
        title: task.title!,
        description: task.description,
        status: task.status as TaskRequestStatusEnum,
        dueDateTime: task.dueDateTime!,
        assignedToId: assignedToId || undefined,
      };

      await taskService.updateTask(taskId, updateRequest);

      res.redirect(`/tasks/${taskId}?success=Assignment updated successfully`);
    } catch (error) {
      console.error('Error updating task assignment:', error);
      res.redirect(`/tasks/${req.params.id}?error=Failed to update assignment`);
    }
  });

  /**
   * GET /tasks/:id/delete - Show delete confirmation
   */
  app.get('/tasks/:id/delete', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      const task = await taskService.getTaskById(taskId);

      // Format dates for display
      const taskWithFormattedDates = {
        ...task,
        formattedDueDate: task.dueDateTime ? formatDateLong(task.dueDateTime) : '-',
        formattedDueTime: task.dueDateTime ? formatTime(task.dueDateTime) : '-',
      };

      res.render('task-delete-confirm', {
        task: taskWithFormattedDates,
        csrfToken: req.csrfToken?.() || '',
      });
    } catch (error) {
      console.error('Error fetching task:', error);
      res.redirect('/tasks?error=Task not found');
    }
  });

  /**
   * POST /tasks/:id/delete - Handle task deletion
   */
  app.post('/tasks/:id/delete', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const taskId = parseInt(req.params.id, 10);
      if (isNaN(taskId)) {
        return res.redirect('/tasks?error=Invalid task ID');
      }

      await taskService.deleteTask(taskId);

      res.redirect('/tasks?success=Task deleted successfully');
    } catch (error) {
      console.error('Error deleting task:', error);
      res.redirect(`/tasks/${req.params.id}?error=Failed to delete task`);
    }
  });
}
