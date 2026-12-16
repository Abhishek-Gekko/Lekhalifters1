import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Boxes,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Star,
  Trash2,
  Pencil,
  Camera,
  CheckCircle,
  XCircle,
  Eye,
} from "lucide-react";
import { formatPrice } from "@/data/products";
import { useStore } from "@/lib/store";
import type { CraneSubmissionStatus } from "@/data/customerCranes";
import Modal from "@/components/Modal";

export const Route = createFileRoute("/admin/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard | Lekha Lifters" },
      { name: "description", content: "Manage products, quotation requests and customer reviews." },
      { property: "og:title", content: "Admin Dashboard | Lekha Lifters" },
      { property: "og:description", content: "Internal management console for Lekha Lifters." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

const tabs = [
  { key: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { key: "products", label: "Products", Icon: Boxes },
  { key: "quotations", label: "Quotation Requests", Icon: FileText },
  { key: "reviews", label: "Customer Reviews", Icon: MessageSquare },
  { key: "cranes", label: "Crane Submissions", Icon: Camera },
];

function Dashboard() {
  const {
    isAdmin,
    logout,
    products,
    quotations,
    reviews,
    customerCranes,
    deleteProduct,
    addProduct,
    setQuotationStatus,
    setReviewStatus,
    setCraneStatus,
    deleteCrane,
  } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState("dashboard");
  const [craneFilter, setCraneFilter] = useState<CraneSubmissionStatus | "All">("All");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [confirmReject, setConfirmReject] = useState<string | null>(null);
  const [lightboxCraneId, setLightboxCraneId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>("");

  const runAdminAction = async (fn: () => Promise<void>) => {
    setActionError("");
    try {
      await fn();
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "Action failed. Check that the backend server is running.",
      );
    }
  };

  useEffect(() => {
    if (!isAdmin) navigate({ to: "/admin" });
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  const pending = quotations.filter((q) => q.status === "Pending").length;
  const approvedReviews = reviews.filter((r) => r.status === "Approved").length;
  const pendingCranes = customerCranes.filter((c) => c.status === "Pending").length;

  const cards = [
    { label: "Total Products", value: products.length },
    { label: "Pending Quotations", value: pending },
    { label: "Approved Reviews", value: approvedReviews },
    { label: "Total Requests", value: quotations.length },
    { label: "Crane Submissions", value: customerCranes.length },
    { label: "Pending Cranes", value: pendingCranes },
  ];

  const th =
    "px-4 py-3 text-left text-[0.65rem] font-bold tracking-widest uppercase text-muted-foreground";
  const td = "px-4 py-3 text-sm";
  const pill = (s: string) =>
    `rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase ${
      s === "Approved"
        ? "bg-primary text-primary-foreground"
        : s === "Pending"
          ? "bg-mist"
          : "bg-ink text-white"
    }`;

  const filteredCranes =
    craneFilter === "All"
      ? customerCranes
      : customerCranes.filter((c) => c.status === craneFilter);

  const lightboxedCrane =
    lightboxCraneId !== null ? customerCranes.find((c) => c.id === lightboxCraneId) : null;

  return (
    <div className="flex min-h-screen bg-mist">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col bg-ink p-6 lg:flex">
        <Link to="/" className="font-display text-lg font-extrabold text-white">
          LEKHA <span className="text-primary">LIFTERS</span>
        </Link>
        <nav className="mt-10 flex-1 space-y-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "text-white/70 hover:bg-white/10"
              }`}
            >
              <t.Icon size={17} /> {t.label}
              {t.key === "cranes" && pendingCranes > 0 && (
                <span className="ml-auto rounded-full bg-destructive px-2 py-0.5 text-[0.6rem] font-bold text-white">
                  {pendingCranes}
                </span>
              )}
            </button>
          ))}
        </nav>
        <button
          onClick={() => {
            logout();
            navigate({ to: "/admin" });
          }}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white/70 transition hover:bg-white/10"
        >
          <LogOut size={17} /> Logout
        </button>
      </aside>

      <main className="flex-1 overflow-x-hidden p-5 lg:p-10">
        {/* Mobile tabs */}
        <div className="mb-6 flex gap-2 overflow-x-auto lg:hidden">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold uppercase ${
                tab === t.key ? "bg-ink text-white" : "bg-card"
              }`}
            >
              {t.label}
              {t.key === "cranes" && pendingCranes > 0 && ` (${pendingCranes})`}
            </button>
          ))}
          <button
            onClick={() => {
              logout();
              navigate({ to: "/admin" });
            }}
            className="shrink-0 rounded-full bg-card px-4 py-2 text-xs font-bold uppercase"
          >
            Logout
          </button>
        </div>

        <h1 className="font-display text-3xl font-extrabold capitalize">
          {tab === "cranes" ? "Customer Crane Submissions" : tabs.find((t) => t.key === tab)?.label}
        </h1>

        {actionError && (
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <span>{actionError}</span>
            <button
              onClick={() => setActionError("")}
              className="text-xs font-bold uppercase underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* ── Dashboard ── */}
        {tab === "dashboard" && (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((c) => (
                <div key={c.label} className="rounded-3xl bg-card p-6 shadow-soft">
                  <p className="text-xs tracking-widest text-muted-foreground uppercase">
                    {c.label}
                  </p>
                  <p className="mt-3 font-display text-4xl font-extrabold">{c.value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-card p-7 shadow-soft">
              <h2 className="font-display text-xl font-extrabold">Recent Activity</h2>
              <ul className="mt-5 space-y-4">
                {quotations.slice(0, 5).map((q) => (
                  <li
                    key={q.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 text-sm"
                  >
                    <span>
                      <span className="font-semibold">{q.customer}</span> requested a quote for{" "}
                      <span className="font-semibold">{q.product}</span>
                    </span>
                    <span className="text-xs text-muted-foreground">{q.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {/* ── Products ── */}
        {tab === "products" && (
          <div className="mt-8 rounded-3xl bg-card p-6 shadow-soft">
            <div className="mb-5 flex justify-end">
              <button
                onClick={() =>
                  addProduct({ name: "New Crane", model: "MODEL-X", availability: "On Request" })
                }
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-xs font-bold text-primary-foreground uppercase transition hover:scale-105"
              >
                <Plus size={15} /> Add Product
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[46rem]">
                <thead className="bg-mist">
                  <tr>
                    {["Name", "Brand", "Model", "Capacity", "Price", "Availability", "Actions"].map(
                      (h) => (
                        <th key={h} className={th}>
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-border">
                      <td className={`${td} font-semibold`}>{p.name}</td>
                      <td className={td}>{p.brand}</td>
                      <td className={td}>{p.model}</td>
                      <td className={td}>{p.capacity} t</td>
                      <td className={td}>{formatPrice(p.price)}</td>
                      <td className={td}>
                        <span
                          className={pill(p.availability === "In Stock" ? "Approved" : "Pending")}
                        >
                          {p.availability}
                        </span>
                      </td>
                      <td className={td}>
                        <div className="flex gap-2">
                          <button
                            className="rounded-lg bg-mist p-2 transition hover:bg-primary"
                            aria-label="Edit"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => deleteProduct(p.id)}
                            className="rounded-lg bg-mist p-2 text-destructive transition hover:bg-destructive hover:text-white"
                            aria-label="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Quotations ── */}
        {tab === "quotations" && (
          <div className="mt-8 overflow-x-auto rounded-3xl bg-card p-6 shadow-soft">
            <table className="w-full min-w-[52rem]">
              <thead className="bg-mist">
                <tr>
                  {[
                    "ID",
                    "Customer",
                    "Company",
                    "Product",
                    "Qty",
                    "Date",
                    "Status",
                    "Actions",
                  ].map((h) => (
                    <th key={h} className={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quotations.map((q) => (
                  <tr key={q.id} className="border-b border-border">
                    <td className={td}>#{q.id}</td>
                    <td className={`${td} font-semibold`}>
                      {q.customer}
                      <span className="block text-xs font-normal text-muted-foreground">
                        {q.phone}
                      </span>
                    </td>
                    <td className={td}>{q.company}</td>
                    <td className={td}>
                      {q.product}
                      <span className="block text-xs text-muted-foreground">
                        {q.brand} · {q.model}
                      </span>
                    </td>
                    <td className={td}>{q.quantity}</td>
                    <td className={td}>{q.date}</td>
                    <td className={td}>
                      <span className={pill(q.status)}>{q.status}</span>
                    </td>
                    <td className={td}>
                      <div className="flex gap-2">
                        <button
                          onClick={() => void runAdminAction(() => setQuotationStatus(q.id, "Approved"))}
                          className="rounded-full bg-primary px-3 py-1.5 text-[0.65rem] font-bold uppercase"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => void runAdminAction(() => setQuotationStatus(q.id, "Closed"))}
                          className="rounded-full bg-mist px-3 py-1.5 text-[0.65rem] font-bold uppercase"
                        >
                          Close
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Reviews ── */}
        {tab === "reviews" && (
          <div className="mt-8 overflow-x-auto rounded-3xl bg-card p-6 shadow-soft">
            <table className="w-full min-w-[46rem]">
              <thead className="bg-mist">
                <tr>
                  {["Customer", "Company", "Rating", "Review", "Status", "Actions"].map((h) => (
                    <th key={h} className={th}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} className="border-b border-border">
                    <td className={`${td} font-semibold`}>{r.name}</td>
                    <td className={td}>{r.company}</td>
                    <td className={td}>
                      <span className="inline-flex items-center gap-1">
                        <Star size={13} className="fill-primary text-primary" /> {r.rating}
                      </span>
                    </td>
                    <td className={`${td} max-w-sm truncate text-muted-foreground`}>{r.text}</td>
                    <td className={td}>
                      <span className={pill(r.status)}>{r.status}</span>
                    </td>
                    <td className={td}>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setReviewStatus(r.id, "Approved")}
                          className="rounded-full bg-primary px-3 py-1.5 text-[0.65rem] font-bold uppercase"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => setReviewStatus(r.id, "Pending")}
                          className="rounded-full bg-mist px-3 py-1.5 text-[0.65rem] font-bold uppercase"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Customer Crane Submissions ── */}
        {tab === "cranes" && (
          <div className="mt-8">
            {/* Status filters */}
            <div className="mb-5 flex flex-wrap gap-2">
              {(["All", "Pending", "Approved", "Rejected"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setCraneFilter(f)}
                  className={`rounded-full px-5 py-2 text-xs font-bold uppercase transition ${
                    craneFilter === f ? "bg-ink text-white" : "bg-card hover:bg-primary/20"
                  }`}
                >
                  {f}
                  {f === "Pending" && pendingCranes > 0 && (
                    <span className="ml-1.5 inline-block rounded-full bg-destructive px-1.5 py-0.5 text-[0.6rem] text-white">
                      {pendingCranes}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {filteredCranes.length === 0 ? (
              <div className="rounded-3xl bg-card p-10 text-center text-sm text-muted-foreground shadow-soft">
                No submissions found for this filter.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredCranes.map((crane) => (
                  <div
                    key={crane.id}
                    className="overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
                  >
                    {/* Thumbnail */}
                    <div
                      className="relative cursor-zoom-in overflow-hidden bg-mist"
                      style={{ aspectRatio: "16/9" }}
                      onClick={() => setLightboxCraneId(crane.id)}
                    >
                      <img
                        src={crane.imageUrl}
                        alt={`${crane.craneBrand} ${crane.craneModel}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLightboxCraneId(crane.id);
                        }}
                        className="absolute top-2 right-2 grid h-8 w-8 place-items-center rounded-full bg-ink/70 text-white transition hover:bg-primary hover:text-primary-foreground"
                        aria-label="View full size photograph"
                      >
                        <Eye size={14} />
                      </button>
                      <span
                        className={`absolute top-2 left-2 rounded-full px-2.5 py-1 text-[0.6rem] font-bold uppercase ${
                          crane.status === "Approved"
                            ? "bg-primary text-primary-foreground"
                            : crane.status === "Pending"
                              ? "bg-white text-ink"
                              : "bg-ink text-white"
                        }`}
                      >
                        {crane.status}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="p-5">
                      <p className="font-display text-base font-extrabold">
                        {crane.craneBrand} {crane.craneModel}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {crane.customerName} · {crane.companyName}
                      </p>
                      {crane.email && (
                        <p className="mt-0.5 text-xs text-muted-foreground">{crane.email}</p>
                      )}
                      {crane.location && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          📍 {crane.location}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Submitted: {crane.createdAt}
                      </p>
                      {crane.message && (
                        <p className="mt-2 line-clamp-2 text-xs italic text-muted-foreground">
                          "{crane.message}"
                        </p>
                      )}

                      {/* Admin actions */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {crane.status !== "Approved" && (
                          <button
                            onClick={() => void runAdminAction(() => setCraneStatus(crane.id, "Approved"))}
                            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-[0.65rem] font-bold uppercase transition hover:scale-105"
                          >
                            <CheckCircle size={12} /> Approve
                          </button>
                        )}
                        {crane.status !== "Rejected" && (
                          <button
                            onClick={() => setConfirmReject(crane.id)}
                            className="inline-flex items-center gap-1 rounded-full bg-mist px-3 py-1.5 text-[0.65rem] font-bold uppercase transition hover:bg-destructive/20"
                          >
                            <XCircle size={12} /> Reject
                          </button>
                        )}
                        <button
                          onClick={() => setConfirmDelete(crane.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-mist px-3 py-1.5 text-[0.65rem] font-bold uppercase text-destructive transition hover:bg-destructive hover:text-white"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Lightbox */}
      {lightboxedCrane && (
        <Modal
          open={!!lightboxedCrane}
          onClose={() => setLightboxCraneId(null)}
          size="lg"
          labelledBy="admin-lightbox-title"
        >
          <div className="bg-ink p-4 sm:p-6">
            <p id="admin-lightbox-title" className="sr-only">
              {lightboxedCrane.craneBrand} {lightboxedCrane.craneModel}
            </p>
            <img
              src={lightboxedCrane.imageUrl}
              alt={`${lightboxedCrane.craneBrand} ${lightboxedCrane.craneModel}`}
              className="mx-auto max-h-[65vh] w-full rounded-2xl object-contain"
            />
            <div className="mt-4 px-2 text-white">
              <p className="font-display text-lg font-extrabold">
                {lightboxedCrane.craneBrand} {lightboxedCrane.craneModel}
              </p>
              <p className="text-sm text-white/60">
                {lightboxedCrane.customerName} · {lightboxedCrane.companyName}
                {lightboxedCrane.email ? ` · ${lightboxedCrane.email}` : ""}
              </p>
              {lightboxedCrane.location && (
                <p className="text-sm text-white/60">📍 {lightboxedCrane.location}</p>
              )}
              {lightboxedCrane.message && (
                <p className="mt-2 text-sm italic text-white/70">"{lightboxedCrane.message}"</p>
              )}
              {lightboxedCrane.consentVersion && lightboxedCrane.consentTimestamp && (
                <p className="mt-1 text-xs text-white/40">
                  Consent: {lightboxedCrane.consentVersion} ·{" "}
                  {new Date(lightboxedCrane.consentTimestamp).toLocaleString("en-IN")}
                </p>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Reject Dialog */}
      {confirmReject !== null && (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
          <button
            onClick={() => setConfirmReject(null)}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
            aria-label="Cancel rejection"
          />
          <div className="animate-zoom relative z-10 w-full max-w-sm rounded-3xl bg-card p-8 text-center shadow-lift">
            <XCircle size={36} className="mx-auto text-destructive" />
            <h3 className="mt-4 font-display text-xl font-extrabold">Reject Submission?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This submission will be hidden from the public gallery. You can re-approve it later.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setConfirmReject(null)}
                className="rounded-full bg-mist px-6 py-2.5 text-sm font-bold uppercase"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const id = confirmReject;
                  setConfirmReject(null);
                  void runAdminAction(() => setCraneStatus(id, "Rejected"));
                }}
                className="rounded-full bg-destructive px-6 py-2.5 text-sm font-bold text-white uppercase"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Dialog */}
      {confirmDelete !== null && (
        <div className="fixed inset-0 z-200 flex items-center justify-center p-4">
          <button
            onClick={() => setConfirmDelete(null)}
            className="fixed inset-0 bg-ink/60 backdrop-blur-sm"
            aria-label="Cancel deletion"
          />
          <div className="animate-zoom relative z-10 w-full max-w-sm rounded-3xl bg-card p-8 text-center shadow-lift">
            <Trash2 size={36} className="mx-auto text-destructive" />
            <h3 className="mt-4 font-display text-xl font-extrabold">Delete Submission?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              This permanently removes the submission and its photograph. This action cannot be
              undone.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="rounded-full bg-mist px-6 py-2.5 text-sm font-bold uppercase"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  const id = confirmDelete;
                  setConfirmDelete(null);
                  void runAdminAction(() => deleteCrane(id));
                }}
                className="rounded-full bg-destructive px-6 py-2.5 text-sm font-bold text-white uppercase"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
