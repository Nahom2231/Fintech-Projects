export interface LoginResponse {

  status: string;

  accessToken: string;

  refreshToken: string;

  phoneNumber?: string;

  challengePhoneNumber?: string;
}