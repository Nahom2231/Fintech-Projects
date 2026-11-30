import api from "../api/axios";

export interface EsignetAddress {
  zone: string;
  woreda: string;
  region: string;
}

export interface EsignetUserInfo {
  sub: string;
  fan_number?: string;
  birthdate: string;
  address: EsignetAddress;
  gender: string;
  nationality: string;
  name: string;
  phone_number: string;
  picture: string;
}

export interface EsignetAuthUrlResponse {
  orderId: string;
  authUrl: string;
  redirectUri: string;
}

export interface EsignetSessionState {
  orderId: string;
  status: "PENDING" | "AUTHENTICATED" | "EXPIRED";
  userInfo: EsignetUserInfo | null;
  createdAt: string;
  authenticatedAt: string | null;
}

export interface SelfOnboardRequest {
  orderId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  fanNumber: string;
  accountType?: "SAVINGS" | "CHECKING" | "CURRENT" | "WALLET";
  preferredBranch?: string;
  customerNotes?: string;
}

export interface SelfOnboardResponse {
  customerId: number;
  fullName: string;
  phoneNumber: string;
  email: string;
  nationalId: string;
  accountNumber: string;
  accountType: string;
  availableBalance: number;
  debitCardNumberMasked: string;
  debitCardExpiry: string;
  debitCardCvv: string;
  kycStatus: string;
  createdAt: string;
  message: string;
}

export const esignetService = {
  /**
   * Initializes a Fayda eSignet authentication order and returns the auth URL
   */
  async getAuthUrl(
    redirectUri?: string,
    orderId?: string,
    userDraft?: { fullName?: string; phoneNumber?: string; fanNumber?: string; email?: string }
  ): Promise<EsignetAuthUrlResponse> {
    const params: Record<string, string> = {};
    if (redirectUri) params.redirect_uri = redirectUri;
    if (orderId) params.orderId = orderId;
    if (userDraft?.fullName) params.fullName = userDraft.fullName;
    if (userDraft?.phoneNumber) params.phoneNumber = userDraft.phoneNumber;
    if (userDraft?.fanNumber) params.fanNumber = userDraft.fanNumber;
    if (userDraft?.email) params.email = userDraft.email;

    const response = await api.get<EsignetAuthUrlResponse>("/api/fayda/esignet/get-auth-url", { params });
    return response.data;
  },

  /**
   * Queries status of an active eSignet session
   */
  async getSession(orderId: string): Promise<EsignetSessionState> {
    const response = await api.get<EsignetSessionState>(`/api/fayda/esignet/session/${encodeURIComponent(orderId)}`);
    return response.data;
  },

  /**
   * Callback endpoint invoked when Fayda eSignet authenticates the citizen
   */
  async submitCallback(payload: { user_info: EsignetUserInfo; order_id: string }): Promise<any> {
    const response = await api.post("/api/fayda/esignet/callback", payload);
    return response.data;
  },

  /**
   * Complete full self-onboarding using the verified Fayda eSignet credentials
   */
  async selfOnboard(payload: SelfOnboardRequest): Promise<SelfOnboardResponse> {
    const response = await api.post<SelfOnboardResponse>("/api/customers/self-onboard", payload);
    return response.data;
  },
};

export default esignetService;
