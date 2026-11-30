import api from "../api/axios";

export interface RegisterCustomerDto {
  fullName: string;
  phoneNumber: string;
  email: string;
  nationalId: string;
}

export interface CustomerData {
  id: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  nationalId: string;
  status?: string;
  createdAt?: string;
}

export const registerCustomer = async (data: RegisterCustomerDto): Promise<CustomerData> => {
  const response = await api.post<CustomerData>("/api/customers/register", data);
  return response.data;
};

export const getCustomerById = async (id: number): Promise<CustomerData> => {
  const response = await api.get<CustomerData>(`/api/customers/${id}`);
  return response.data;
};

export const getCustomerByPhone = async (phoneNumber: string): Promise<CustomerData> => {
  const response = await api.get<CustomerData>(`/api/customers/by-phone/${phoneNumber}`);
  return response.data;
};

export const updateCustomerStatus = async (id: number, status: "ACTIVE" | "INACTIVE" | "SUSPENDED"): Promise<CustomerData> => {
  const response = await api.patch<CustomerData>(`/api/customers/${id}/status?status=${status}`);
  return response.data;
};

export const getAllCustomers = async (): Promise<CustomerData[]> => {
  const response = await api.get<CustomerData[]>("/api/customers");
  return response.data;
};
