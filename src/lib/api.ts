import type { CraneSubmissionStatus, CustomerCrane } from "@/data/customerCranes";
import type { Quotation } from "@/data/quotations";

export const API_BASE_URL =
  import.meta.env["VITE_API_URL"]?.replace(/\/+$/, "") || "http://localhost:5000";

type ApiEnvelope<T = Record<string, unknown>> = T & {
  success: boolean;
  message?: string;
};

type BackendCrane = {
  _id: string;
  customerName: string;
  companyName: string;
  email?: string;
  craneBrand: string;
  craneModel: string;
  location?: string;
  message?: string;
  imageUrl: string;
  status?: "pending" | "approved" | "rejected";
  consentGiven?: boolean;
  consentTimestamp?: string;
  consentVersion?: string;
  createdAt?: string;
};

type BackendQuotation = {
  _id: string;
  product?: string;
  Customername: string;
  phone: string;
  email: string;
  brand: string;
  model: string;
  Companyname: string;
  Quantity: number | string;
  requirements?: string;
  status?: "Pending" | "Approved" | "Closed";
  CreatedAt?: string;
};

const formatDisplayDate = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const normalizeCraneStatus = (status?: string): CraneSubmissionStatus => {
  const s = (status || "approved").toLowerCase();
  if (s === "pending") return "Pending";
  if (s === "rejected") return "Rejected";
  return "Approved";
};

export const mapBackendCrane = (c: BackendCrane): CustomerCrane => ({
  id: c._id,
  customerName: c.customerName,
  companyName: c.companyName,
  craneBrand: c.craneBrand,
  craneModel: c.craneModel,
  imageUrl: c.imageUrl,
  status: normalizeCraneStatus(c.status),
  createdAt: formatDisplayDate(c.createdAt),
  ...(c.email ? { email: c.email } : {}),
  ...(c.location ? { location: c.location } : {}),
  ...(c.message ? { message: c.message } : {}),
  ...(c.consentGiven !== undefined ? { consentGiven: c.consentGiven } : {}),
  ...(c.consentTimestamp ? { consentTimestamp: c.consentTimestamp } : {}),
  ...(c.consentVersion ? { consentVersion: c.consentVersion } : {}),
});

export const mapBackendQuotation = (q: BackendQuotation): Quotation => ({
  id: q._id,
  product: q.product || "General Enquiry",
  brand: q.brand,
  model: q.model,
  customer: q.Customername,
  phone: q.phone,
  email: q.email,
  company: q.Companyname,
  quantity: Number(q.Quantity) || 1,
  requirements: q.requirements || "",
  date: formatDisplayDate(q.CreatedAt),
  status: q.status || "Pending",
});

async function requestJson<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  const data = (await res.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}

export async function submitEnquiryApi(payload: {
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  return requestJson("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function submitQuotationApi(payload: {
  product: string;
  brand: string;
  model: string;
  Customername: string;
  phone: string;
  email: string;
  Companyname: string;
  Quantity: number;
  requirements: string;
}) {
  return requestJson<{
    emailSent?: boolean;
    emailError?: string;
    quotation?: BackendQuotation;
  }>("/api/quotation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function fetchQuotationsApi(): Promise<Quotation[]> {
  const data = await requestJson<{ quotations: BackendQuotation[] }>("/api/quotations");
  return (data.quotations || []).map(mapBackendQuotation);
}

export async function updateQuotationStatusApi(
  id: string,
  status: Quotation["status"],
): Promise<Quotation> {
  const data = await requestJson<{ quotation: BackendQuotation }>(
    `/api/quotations/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    },
  );
  return mapBackendQuotation(data.quotation);
}

export async function submitCraneFormApi(formData: FormData) {
  return requestJson<{ crane: { id: string; status: string } }>("/api/cranes/submit", {
    method: "POST",
    body: formData,
  });
}

export async function fetchApprovedCranesApi(): Promise<CustomerCrane[]> {
  const data = await requestJson<{ cranes: BackendCrane[] }>("/api/cranes/approved");
  return (data.cranes || []).map((c) => mapBackendCrane({ ...c, status: "approved" }));
}

export async function fetchAllCranesApi(): Promise<CustomerCrane[]> {
  const data = await requestJson<{ cranes: BackendCrane[] }>("/api/cranes");
  return (data.cranes || []).map(mapBackendCrane);
}

export async function updateCraneStatusApi(
  id: string,
  status: CraneSubmissionStatus,
): Promise<CustomerCrane> {
  const data = await requestJson<{ crane: BackendCrane }>(
    `/api/cranes/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: status.toLowerCase() }),
    },
  );
  return mapBackendCrane(data.crane);
}

export async function deleteCraneApi(id: string) {
  return requestJson(`/api/cranes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
