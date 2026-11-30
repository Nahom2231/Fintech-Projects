import api from "../api/axios";
import type { Account } from "../types/Account";

export const getAccounts = async (): Promise<Account[]> => {
  const response = await api.get<Account[]>("/api/accounts");
  return response.data;
};

export const getAccountsByCustomer = async (customerId: number): Promise<Account[]> => {
  const response = await api.get<Account[]>(`/api/accounts/customer/${customerId}`);
  return response.data;
};

export const createAccount = async (request: {
  customerId?: number;
  accountType: "SAVINGS" | "CHECKING" | "CURRENT" | "WALLET";
}): Promise<Account> => {
  const response = await api.post<Account>("/api/accounts", request);
  return response.data;
};
