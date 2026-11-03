export interface CertificateFormValues {
  recipientName: string;
  idNumber: string;
  engagementDate: string;
  retirementDate: string;
  directorateName: string;
  sectionName: string;
  dateIssued: string;
}

export interface Signatory {
  name: string;
  role: string;
}

export type CertificateFieldKey = keyof CertificateFormValues;

export interface CertificateFieldConfig {
  key: CertificateFieldKey;
  label: string;
  type: "text" | "date";
  fullWidth?: boolean;
}

export interface CertificateFieldGroup {
  label: string;
  fields: CertificateFieldConfig[];
}
