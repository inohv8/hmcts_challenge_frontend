import config from 'config';

import { CaseworkerManagementApi, CaseworkerResponse, Configuration } from '../../../sdk/api-sdk';

const configuration = new Configuration({
  basePath: config.get('services.backend.url'),
});

const caseworkerApi = new CaseworkerManagementApi(configuration);

/**
 * Service for caseworker-related API operations
 */
const caseworkerService = {
  /**
   * Get all caseworkers
   */
  async getAllCaseworkers(): Promise<CaseworkerResponse[]> {
    const response = await caseworkerApi.getAllCaseworkers();
    return Array.isArray(response.data) ? response.data : [];
  },

  /**
   * Get caseworker by ID
   */
  async getCaseworkerById(id: number): Promise<CaseworkerResponse> {
    const response = await caseworkerApi.getCaseworkerById({ id });
    return response.data;
  },
};

export default caseworkerService;
