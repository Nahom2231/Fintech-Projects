import api from "../api/axios";

import type {
  DashboardSummary
} from "../types/DashboardSummary";

export const getDashboardSummary =
  async (customerId?: number): Promise<DashboardSummary> => {

    const url = customerId 
      ? `/api/dashboard/summary?customerId=${customerId}` 
      : "/api/dashboard/summary";

    const response =
      await api.get<DashboardSummary>(url);

    return response.data;
  };