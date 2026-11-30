export const getCustomerPhoto = (customer?: any): string => {
  if (customer?.picture) return customer.picture;
  if (customer?.photo) return customer.photo;
  const name = customer?.fullName?.toLowerCase() || "";
  const nid = customer?.nationalId?.replace(/\D/g, "") || "";
  if (nid === "5718419520179129" || name.includes("nahom")) {
    return "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80";
  }
  if (nid === "1029384756102938" || name.includes("abebe")) {
    return "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80";
  }
  if (nid === "9482015382019482" || name.includes("chala")) {
    return "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80";
  }
  if (nid === "8391028471920481" || name.includes("rahel")) {
    return "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80";
  }
  return "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80";
};

export const saveAccessToken = (token: string) => {
  localStorage.setItem("accessToken", token);
};

export const saveRefreshToken = (token: string) => {
  localStorage.setItem("refreshToken", token);
};

export const getAccessToken = () => {
  return localStorage.getItem("accessToken");
};

export const setActiveCustomer = (customer: any) => {
  if (customer) {
    if (!customer.picture) {
      customer.picture = getCustomerPhoto(customer);
    }
    localStorage.setItem("coop_active_customer", JSON.stringify(customer));
    if (customer.phoneNumber) {
      localStorage.setItem("auth_phone", customer.phoneNumber);
    }
  }
};

export const getActiveCustomer = () => {
  const data = localStorage.getItem("coop_active_customer");
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const removeTokens = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("coop_active_customer");
  localStorage.removeItem("auth_phone");
};

export const tokenService = {
  saveAccessToken,
  saveRefreshToken,
  getAccessToken,
  setActiveCustomer,
  getActiveCustomer,
  removeTokens,
  setTokens: ({ accessToken, refreshToken }: { accessToken: string; refreshToken?: string }) => {
    saveAccessToken(accessToken);
    if (refreshToken) saveRefreshToken(refreshToken);
  },
};

export default tokenService;
