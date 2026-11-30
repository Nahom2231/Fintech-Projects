import api from "../api/axios";
import type { KycDocument } from "../types/KycDocument";

export interface UploadKycRequest {
  customerId: number;
  documentType: "PASSPORT" | "NATIONAL_ID" | "DRIVING_LICENSE";
  documentNumber: string;
  fileName: string;
}

export const getKycDocuments = async (
  customerId: number
): Promise<KycDocument[]> => {
  const response = await api.get<KycDocument[]>(
    `/api/kyc/customer/${customerId}`
  );
  return response.data;
};

export const uploadKycDocument = async (
  request: UploadKycRequest
): Promise<KycDocument> => {
  const response = await api.post<KycDocument>("/api/kyc/upload", request);
  return response.data;
};
