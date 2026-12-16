import { useState, useRef, type ChangeEvent } from "react";
import { CheckCircle2, Upload, X, ImageIcon } from "lucide-react";
import Modal from "./Modal";
import { submitCraneFormApi } from "@/lib/api";
import { useStore } from "@/lib/store";

const CONSENT_VERSION = "v1.0-2026";
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

type FormState = {
  customerName: string;
  companyName: string;
  email: string;
  craneBrand: string;
  craneModel: string;
  location: string;
  message: string;
  consentGiven: boolean;
};

const emptyForm: FormState = {
  customerName: "",
  companyName: "",
  email: "",
  craneBrand: "",
  craneModel: "",
  location: "",
  message: "",
  consentGiven: false,
};

export default function CraneSubmissionModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { isAdmin, refreshAdminData } = useStore();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string>("");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | "image", string>>>({});
  const [submitError, setSubmitError] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof FormState, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setImageError("");
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setImageError("Only JPG, PNG, and WebP images are accepted.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setImageError("Image must be smaller than 5 MB.");
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.customerName.trim()) errs.customerName = "Name is required.";
    if (!form.companyName.trim()) errs.companyName = "Company name is required.";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "A valid email address is required.";
    if (!form.craneBrand.trim()) errs.craneBrand = "Crane brand is required.";
    if (!form.craneModel.trim()) errs.craneModel = "Crane model is required.";
    if (!imageFile || !imagePreview) errs.image = "A crane photograph is required.";
    if (!form.consentGiven) errs.consentGiven = "You must provide consent to submit.";
    return errs;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (submitting || !imageFile) return;

    // Server-side enforcement: re-verify consent
    if (!form.consentGiven) return;

    setSubmitError("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("customerName", form.customerName.trim());
      formData.append("companyName", form.companyName.trim());
      formData.append("email", form.email.trim().toLowerCase());
      formData.append("craneBrand", form.craneBrand.trim());
      formData.append("craneModel", form.craneModel.trim());
      if (form.location.trim()) formData.append("location", form.location.trim());
      if (form.message.trim()) formData.append("message", form.message.trim());
      formData.append("consentGiven", "true");
      formData.append("image", imageFile);

      await submitCraneFormApi(formData);
      if (isAdmin) {
        await refreshAdminData();
      }
      setDone(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Unable to submit crane. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const close = () => {
    onClose();
    setTimeout(() => {
      setDone(false);
      setForm(emptyForm);
      setImageFile(null);
      setImagePreview(null);
      setImageError("");
      setErrors({});
      setSubmitError("");
      setSubmitting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }, 250);
  };

  const field =
    "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/30";
  const errField =
    "w-full rounded-xl border border-destructive bg-background px-4 py-3 text-sm outline-none transition focus:border-destructive focus:ring-2 focus:ring-destructive/20";
  const label = "mb-1.5 block text-xs font-bold tracking-wide uppercase";

  return (
    <Modal open={open} onClose={close} size="lg" labelledBy="crane-modal-title">
      {done ? (
        <div className="animate-zoom p-10 text-center sm:p-16">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary/15 text-primary">
            <CheckCircle2 size={34} />
          </span>
          <h3 className="mt-6 font-display text-2xl font-extrabold">Thank you!</h3>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Thank you for sharing your crane with Lekha Lifters! Your submission has been received
            and will be visible on our website after our team reviews and approves it.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            To request removal of your photograph or personal information, contact us at{" "}
            <a href="mailto:info@lekhalifters.com" className="font-semibold text-primary underline">
              info@lekhalifters.com
            </a>
            .
          </p>
          <button
            onClick={close}
            className="mt-8 rounded-full bg-ink px-8 py-3 text-sm font-bold text-white uppercase transition hover:scale-105"
          >
            Close
          </button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate>
          {/* Header */}
          <div className="bg-ink-gradient px-6 py-7 text-white sm:px-10">
            <p className="eyebrow">Customer Crane Gallery</p>
            <h3 id="crane-modal-title" className="mt-2 font-display text-2xl font-extrabold">
              Share Your Crane
            </h3>
            <p className="mt-2 text-sm text-white/70">
              Show the world your Lekha Lifters crane in action. Approved submissions appear in our
              public gallery.
            </p>
          </div>

          <div className="grid gap-4 px-6 py-7 sm:grid-cols-2 sm:px-10">
            {/* Customer Name */}
            <div>
              <label className={label}>
                Customer Name <span className="text-destructive">*</span>
              </label>
              <input
                required
                className={errors.customerName ? errField : field}
                value={form.customerName}
                onChange={(e) => set("customerName", e.target.value)}
                placeholder="Your full name"
              />
              {errors.customerName && (
                <p className="mt-1 text-xs text-destructive">{errors.customerName}</p>
              )}
            </div>

            {/* Company Name */}
            <div>
              <label className={label}>
                Company Name <span className="text-destructive">*</span>
              </label>
              <input
                required
                className={errors.companyName ? errField : field}
                value={form.companyName}
                onChange={(e) => set("companyName", e.target.value)}
                placeholder="Your company or organization"
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-destructive">{errors.companyName}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className={label}>
                Email Address <span className="text-destructive">*</span>
              </label>
              <input
                required
                type="email"
                className={errors.email ? errField : field}
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                placeholder="you@company.com"
              />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email}</p>}
            </div>

            {/* Location (optional) */}
            <div>
              <label className={label}>
                Delivery Location{" "}
                <span className="text-muted-foreground font-normal normal-case">(optional — may be displayed publicly)</span>
              </label>
              <input
                className={field}
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="e.g. Mumbai, Maharashtra"
              />
            </div>

            {/* Crane Brand */}
            <div>
              <label className={label}>
                Crane Brand <span className="text-destructive">*</span>
              </label>
              <input
                required
                className={errors.craneBrand ? errField : field}
                value={form.craneBrand}
                onChange={(e) => set("craneBrand", e.target.value)}
                placeholder="e.g. Liebherr, Tadano, XCMG"
              />
              {errors.craneBrand && (
                <p className="mt-1 text-xs text-destructive">{errors.craneBrand}</p>
              )}
            </div>

            {/* Crane Model */}
            <div>
              <label className={label}>
                Crane Model <span className="text-destructive">*</span>
              </label>
              <input
                required
                className={errors.craneModel ? errField : field}
                value={form.craneModel}
                onChange={(e) => set("craneModel", e.target.value)}
                placeholder="e.g. LR 1250"
              />
              {errors.craneModel && (
                <p className="mt-1 text-xs text-destructive">{errors.craneModel}</p>
              )}
            </div>

            {/* Message / Caption (optional) */}
            <div className="sm:col-span-2">
              <label className={label}>
                Caption / Message{" "}
                <span className="text-muted-foreground font-normal normal-case">(optional)</span>
              </label>
              <textarea
                rows={3}
                className={field}
                value={form.message}
                onChange={(e) => set("message", e.target.value)}
                placeholder="Briefly describe the project or how the crane was used..."
              />
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2">
              <label className={label}>
                Crane Photograph <span className="text-destructive">*</span>
              </label>

              {!imagePreview ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-10 text-center transition hover:border-primary hover:bg-primary/5 ${
                    errors.image ? "border-destructive bg-destructive/5" : "border-border"
                  }`}
                >
                  <span className="grid h-12 w-12 place-items-center rounded-full bg-mist">
                    <Upload size={22} className="text-muted-foreground" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">Click to upload a crane photograph</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      JPG, PNG or WebP · Max 5 MB
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-2xl border border-border">
                  <img
                    src={imagePreview}
                    alt="Crane preview"
                    className="max-h-64 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full bg-ink/80 text-white transition hover:bg-destructive"
                    aria-label="Remove photograph"
                  >
                    <X size={15} />
                  </button>
                  <div className="flex items-center gap-2 bg-mist px-4 py-2">
                    <ImageIcon size={13} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {imageFile?.name} ({((imageFile?.size ?? 0) / 1024 / 1024).toFixed(2)} MB)
                    </span>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="ml-auto text-xs font-semibold text-primary underline"
                    >
                      Replace
                    </button>
                  </div>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                className="hidden"
                onChange={handleImageChange}
              />

              {(imageError || errors.image) && (
                <p className="mt-1 text-xs text-destructive">{imageError || errors.image}</p>
              )}
            </div>

            {/* Consent */}
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={form.consentGiven}
                  onChange={(e) => set("consentGiven", e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
                />
                <span className="text-xs leading-relaxed text-foreground">
                  I confirm that I have the right to share this photograph and authorize Lekha
                  Lifters to display the submitted photograph, my name, company name, crane details
                  and location (if provided) on its website, social media and promotional
                  materials.
                </span>
              </label>
              {errors.consentGiven && (
                <p className="mt-1 ml-7 text-xs text-destructive">{errors.consentGiven}</p>
              )}
              <p className="mt-3 ml-7 text-xs leading-relaxed text-muted-foreground">
                Your information and photograph will be reviewed by our team before publication.
                Approved submissions may be displayed on the Lekha Lifters website and promotional
                channels. To request removal, email{" "}
                <a href="mailto:info@lekhalifters.com" className="text-primary underline">
                  info@lekhalifters.com
                </a>
                .
              </p>
            </div>

            {submitError && (
              <p className="rounded-xl bg-destructive/10 px-4 py-3 text-xs font-medium text-destructive sm:col-span-2">
                {submitError}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-primary py-4 text-sm font-bold text-primary-foreground uppercase transition hover:scale-[1.02] hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
            >
              {submitting ? (
                <>
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Submitting…
                </>
              ) : (
                "Submit Your Crane"
              )}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
