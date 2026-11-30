import api from "../api/axios";

export interface RequestOtpDto {
  phoneNumber: string;
  email?: string;
}

export interface VerifyOtpDto {
  phoneNumber: string;
  otp: string;
}

export const requestOtp = async (phoneNumber: string, email?: string): Promise<string> => {
  const response = await api.post<string>("/api/verifications/request-otp", {
    phoneNumber,
    email,
  });
  return response.data;
};

export const verifyOtp = async (
  phoneNumber: string,
  otp: string
): Promise<string> => {
  const response = await api.post<string>("/api/verifications/verify-otp", {
    phoneNumber,
    otp,
  });
  return response.data;
};

