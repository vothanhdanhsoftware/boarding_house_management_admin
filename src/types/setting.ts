export interface SystemSettings {
  landlordName: string | null;
  landlordIdNumber: string | null;
  landlordPhone: string | null;
  invoiceDueDay: number | null;
  bankCode: string | null;
  bankAccountNo: string | null;
  bankAccountName: string | null;
}

// null = xóa cấu hình, quay về giá trị mặc định
export type UpdateSystemSettingsRequest = Partial<SystemSettings>;

export interface LandlordFormValues {
  landlordName?: string;
  landlordIdNumber?: string;
  landlordPhone?: string;
}

export interface BillingFormValues {
  invoiceDueDay?: number | null;
  bankCode?: string;
  bankAccountNo?: string;
  bankAccountName?: string;
}
