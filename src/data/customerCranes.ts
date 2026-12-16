export type CraneSubmissionStatus = "Pending" | "Approved" | "Rejected";

export type CustomerCrane = {
  id: string;
  customerName: string;
  companyName: string;
  email?: string;
  craneBrand: string;
  craneModel: string;
  location?: string;
  message?: string;
  imageUrl: string;
  status: CraneSubmissionStatus;
  consentGiven?: boolean;
  consentTimestamp?: string; // ISO string
  consentVersion?: string;
  createdAt: string; // formatted date string e.g. "13 Nov 2026"
};

export const customerCranes: CustomerCrane[] = [];
