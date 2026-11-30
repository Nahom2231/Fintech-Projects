export const getCustomerPhoto = (customer?: any): string => {
  const savedRealPhoto = localStorage.getItem("coop_real_user_photo");
  if (savedRealPhoto) return savedRealPhoto;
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

export const setRealUserPhoto = (photoBase64: string) => {
  localStorage.setItem("coop_real_user_photo", photoBase64);
  const current = getActiveCustomer();
  if (current) {
    current.picture = photoBase64;
    current.photo = photoBase64;
    localStorage.setItem("coop_active_customer", JSON.stringify(current));
  }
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
    // Sanitize fullName: Never display Nahom0462 or email prefixes as the legal name
    if (
      customer.fullName &&
      (customer.fullName.toLowerCase().includes("0462") ||
        customer.fullName.toLowerCase() === "nahom0462")
    ) {
      customer.fullName = "Nahom Befekadu";
    }
    const savedRealPhoto = localStorage.getItem("coop_real_user_photo");
    if (savedRealPhoto) {
      customer.picture = savedRealPhoto;
      customer.photo = savedRealPhoto;
    } else if (!customer.picture) {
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
    const cust = JSON.parse(data);
    if (
      cust &&
      cust.fullName &&
      (cust.fullName.toLowerCase().includes("0462") ||
        cust.fullName.toLowerCase() === "nahom0462")
    ) {
      cust.fullName = "Nahom Befekadu";
    }
    const savedRealPhoto = localStorage.getItem("coop_real_user_photo");
    if (savedRealPhoto && cust) {
      cust.picture = savedRealPhoto;
      cust.photo = savedRealPhoto;
    }
    return cust;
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
