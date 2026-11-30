import api from "../api/axios";

export interface FaydaVerificationRequest {
  fanNumber: string;
  fullName?: string;
  phoneNumber?: string;
}

export interface FaydaVerificationResponse {
  verified: boolean;
  fanNumber: string;
  status: string;
  legalFullName?: string;
  legalFullNameAmharic?: string;
  dateOfBirth?: string;
  gender?: string;
  region?: string;
  nationality?: string;
  picture?: string;
  nameMatchScore?: number;
  verificationRef?: string;
  failureReason?: string;
}

export interface FaydaGatewayStatus {
  gateway: string;
  status: string;
  protocol: string;
}

export const verifyFaydaFan = async (
  request: FaydaVerificationRequest
): Promise<FaydaVerificationResponse> => {
  const response = await api.post<FaydaVerificationResponse>(
    "/api/fayda/verify",
    request
  );
  return response.data;
};

export const getFaydaGatewayStatus = async (): Promise<FaydaGatewayStatus> => {
  const response = await api.get<FaydaGatewayStatus>("/api/fayda/status");
  return response.data;
};
