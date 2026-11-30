import api from "../api/axios";

export interface VerifyChallengeRequest {
  phoneNumber: string;
  otp: string;
}

export interface AuthenticationResponse {
  accessToken: string;
  refreshToken: string;
}

export const verifyChallenge = async (
  request: VerifyChallengeRequest
): Promise<AuthenticationResponse> => {
  const response = await api.post<AuthenticationResponse>(
    "/api/challenge/verify",
    request
  );
  return response.data;
};

