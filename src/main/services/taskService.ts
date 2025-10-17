import {
  Configuration,
  TaskHistoryResponse,
  TaskManagementApi,
  TaskRequest,
  TaskResponse,
  TaskStatusUpdateRequest,
} from '../../../sdk/api-sdk';

// Backend API base URL
const BACKEND_URL = 'http://localhost:4000';

/**
 * Service class for managing tasks using the generated API SDK
 */
class TaskService {
  private api: TaskManagementApi;

  constructor() {
    const configuration = new Configuration({
      basePath: BACKEND_URL,
    });
    this.api = new TaskManagementApi(configuration);
  }

  /**
   * Get all tasks
   */
  async getAllTasks(): Promise<TaskResponse> {
    const response = await this.api.getAllTasks();
    return response.data;
  }

  /**
   * Get a single task by ID
   */
  async getTaskById(id: number): Promise<TaskResponse> {
    const response = await this.api.getTaskById({ id });
    return response.data;
  }

  /**
   * Create a new task
   */
  async createTask(taskRequest: TaskRequest): Promise<TaskResponse> {
    const response = await this.api.createTask({ taskRequest });
    return response.data;
  }

  /**
   * Update an existing task
   */
  async updateTask(id: number, taskRequest: TaskRequest): Promise<TaskResponse> {
    const response = await this.api.updateTask({ id, taskRequest });
    return response.data;
  }

  /**
   * Update task status only
   */
  async updateTaskStatus(id: number, status: string): Promise<TaskResponse> {
    const taskStatusUpdateRequest: TaskStatusUpdateRequest = {
      status: status as TaskStatusUpdateRequest['status'],
    };
    const response = await this.api.updateTaskStatus({ id, taskStatusUpdateRequest });
    return response.data;
  }

  /**
   * Delete a task
   */
  async deleteTask(id: number): Promise<void> {
    await this.api.deleteTask({ id });
  }

  /**
   * Get task timeline/history
   */
  async getTaskTimeline(id: number): Promise<TaskHistoryResponse[]> {
    const response = await this.api.getTaskTimeline({ id });
    return Array.isArray(response.data) ? response.data : [];
  }
}

export default new TaskService();
