export interface SelfOnboardingDraft {
  fullName: string;
  email: string;
  phoneNumber: string;
  fanNumber: string;
}

const DRAFT_KEY = "coopbank.self-onboarding-draft";

export const saveSelfOnboardingDraft = (draft: SelfOnboardingDraft): void => {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
};

export const readSelfOnboardingDraft = (): SelfOnboardingDraft | null => {
  const raw = sessionStorage.getItem(DRAFT_KEY);
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    if (
      typeof value === "object" &&
      value !== null &&
      "fullName" in value &&
      "email" in value &&
      "phoneNumber" in value &&
      "fanNumber" in value &&
      typeof value.fullName === "string" &&
      typeof value.email === "string" &&
      typeof value.phoneNumber === "string" &&
      typeof value.fanNumber === "string"
    ) {
      return {
        fullName: value.fullName,
        email: value.email,
        phoneNumber: value.phoneNumber,
        fanNumber: value.fanNumber,
      };
    }

    throw new Error("Stored registration details are incomplete.");
  } catch (error: unknown) {
    console.error("Unable to read saved self-onboarding details:", error);
    sessionStorage.removeItem(DRAFT_KEY);
    return null;
  }
};

export const clearSelfOnboardingDraft = (): void => {
  sessionStorage.removeItem(DRAFT_KEY);
};
