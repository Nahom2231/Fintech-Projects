export interface KycDocument {
  id: number;
  documentType: string;
  documentNumber: string;
  fileName?: string;
  status: string;
  uploadedAt?: string;
}
