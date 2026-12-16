import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products as seedProducts, type Product } from "@/data/products";
import { reviews as seedReviews, type Review } from "@/data/reviews";
import { quotations as seedQuotations, type Quotation } from "@/data/quotations";
import { customerCranes as seedCranes, type CustomerCrane, type CraneSubmissionStatus } from "@/data/customerCranes";
import {
  deleteCraneApi,
  fetchAllCranesApi,
  fetchApprovedCranesApi,
  fetchQuotationsApi,
  updateCraneStatusApi,
  updateQuotationStatusApi,
} from "@/lib/api";

type Store = {
  products: Product[];
  reviews: Review[];
  quotations: Quotation[];
  customerCranes: CustomerCrane[];
  addQuotation: (q: Omit<Quotation, "id" | "date" | "status">) => void;
  setQuotationStatus: (id: string | number, status: Quotation["status"]) => Promise<void>;
  setReviewStatus: (id: number, status: Review["status"]) => void;
  deleteProduct: (id: number) => void;
  addProduct: (p: Partial<Product>) => void;
  addCustomerCrane: (c: Omit<CustomerCrane, "id" | "status" | "createdAt">) => void;
  setCraneStatus: (id: string, status: CraneSubmissionStatus) => Promise<void>;
  deleteCrane: (id: string) => Promise<void>;
  refreshApprovedCranes: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  isAdmin: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
};

const AppStore = createContext<Store | null>(null);

export const ADMIN_EMAIL = "admin@lekhalifters.com";
export const ADMIN_PASSWORD = "admin123";

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [reviews, setReviews] = useState<Review[]>(seedReviews);
  const [quotations, setQuotations] = useState<Quotation[]>(seedQuotations);
  const [customerCranes, setCustomerCranes] = useState<CustomerCrane[]>(seedCranes);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshApprovedCranes = useCallback(async () => {
    try {
      const approved = await fetchApprovedCranesApi();
      setCustomerCranes((prev) => {
        const nonApproved = prev.filter((c) => c.status !== "Approved");
        return [...approved, ...nonApproved];
      });
    } catch (error) {
      console.error("Failed to fetch approved cranes:", error);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    try {
      const [liveQuotes, liveCranes] = await Promise.all([
        fetchQuotationsApi(),
        fetchAllCranesApi(),
      ]);
      setQuotations(liveQuotes);
      setCustomerCranes(liveCranes);
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      void refreshAdminData();
    } else {
      void refreshApprovedCranes();
    }
  }, [isAdmin, refreshAdminData, refreshApprovedCranes]);

  const value = useMemo<Store>(
    () => ({
      products,
      reviews,
      quotations,
      customerCranes,
      addQuotation: (q) =>
        setQuotations((prev) => [
          {
            ...q,
            id: 2000 + prev.length,
            date: new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
            status: "Pending",
          },
          ...prev,
        ]),
      setQuotationStatus: async (id, status) => {
        if (typeof id === "string") {
          const updated = await updateQuotationStatusApi(id, status);
          setQuotations((prev) => prev.map((q) => (q.id === id ? updated : q)));
        } else {
          setQuotations((prev) => prev.map((q) => (q.id === id ? { ...q, status } : q)));
        }
      },
      setReviewStatus: (id, status) =>
        setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r))),
      deleteProduct: (id) => setProducts((prev) => prev.filter((p) => p.id !== id)),
      addProduct: (p) =>
        setProducts((prev) => [
          {
            ...(prev[0] as Product),
            ...p,
            id: Math.max(...prev.map((x) => x.id)) + 1,
          } as Product,
          ...prev,
        ]),
      addCustomerCrane: (c) =>
        setCustomerCranes((prev) => [
          {
            ...c,
            id: String(3000 + prev.length),
            status: "Pending",
            createdAt: new Date().toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            }),
          },
          ...prev,
        ]),
      setCraneStatus: async (id, status) => {
        const updated = await updateCraneStatusApi(id, status);
        setCustomerCranes((prev) => prev.map((c) => (c.id === id ? updated : c)));
      },
      deleteCrane: async (id) => {
        await deleteCraneApi(id);
        setCustomerCranes((prev) => prev.filter((c) => c.id !== id));
      },
      refreshApprovedCranes,
      refreshAdminData,
      isAdmin,
      login: (email, password) => {
        const ok = email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD;
        if (ok) setIsAdmin(true);
        return ok;
      },
      logout: () => setIsAdmin(false),
    }),
    [products, reviews, quotations, customerCranes, isAdmin, refreshApprovedCranes, refreshAdminData],
  );

  return <AppStore.Provider value={value}>{children}</AppStore.Provider>;
}

export function useStore() {
  const ctx = useContext(AppStore);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}
