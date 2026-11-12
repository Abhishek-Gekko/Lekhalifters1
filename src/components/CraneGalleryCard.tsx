import { useState } from "react";
import { MapPin, Building2, Calendar, ZoomIn } from "lucide-react";
import type { CustomerCrane } from "@/data/customerCranes";
import Modal from "./Modal";

export default function CraneGalleryCard({ crane, index }: { crane: CustomerCrane; index: number }) {
  const [lightbox, setLightbox] = useState(false);

  return (
    <>
      <article
        className="hover-lift group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
        style={{ animationDelay: `${index * 80}ms` }}
      >
        {/* Image */}
        <div
          className="relative cursor-zoom-in overflow-hidden bg-mist"
          style={{ aspectRatio: "4/3" }}
          onClick={() => setLightbox(true)}
          role="button"
          tabIndex={0}
          aria-label={`View full size photo of ${crane.craneBrand} ${crane.craneModel}`}
          onKeyDown={(e) => e.key === "Enter" && setLightbox(true)}
        >
          <img
            src={crane.imageUrl}
            alt={`${crane.craneBrand} ${crane.craneModel} crane delivered to ${crane.customerName}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-all duration-300 group-hover:bg-ink/30">
            <span className="grid h-10 w-10 scale-75 place-items-center rounded-full bg-white/90 opacity-0 shadow-lift transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
              <ZoomIn size={18} className="text-ink" />
            </span>
          </div>
          {/* Brand badge */}
          <span className="absolute top-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-widest text-primary backdrop-blur-sm">
            {crane.craneBrand}
          </span>
        </div>

        {/* Content */}
        <div className="flex flex-1 flex-col p-5">
          <p className="font-display text-base font-extrabold leading-tight">
            {crane.craneModel}
          </p>

          {crane.message && (
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
              "{crane.message}"
            </p>
          )}

          <div className="mt-4 space-y-1.5 border-t border-border pt-4">
            <div className="flex items-center gap-2 text-xs text-foreground">
              <Building2 size={12} className="shrink-0 text-primary" />
              <span className="font-semibold">{crane.customerName}</span>
              <span className="text-muted-foreground">· {crane.companyName}</span>
            </div>
            {crane.location && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin size={12} className="shrink-0 text-primary" />
                <span>{crane.location}</span>
              </div>
            )}
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar size={12} className="shrink-0" />
              <span>{crane.createdAt}</span>
            </div>
          </div>
        </div>
      </article>

      {/* Lightbox */}
      <Modal open={lightbox} onClose={() => setLightbox(false)} size="lg" labelledBy="lightbox-title">
        <div className="bg-ink p-4 sm:p-6">
          <p id="lightbox-title" className="sr-only">
            {crane.craneBrand} {crane.craneModel} — {crane.customerName}
          </p>
          <img
            src={crane.imageUrl}
            alt={`${crane.craneBrand} ${crane.craneModel}`}
            className="mx-auto max-h-[70vh] w-full rounded-2xl object-contain"
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-2">
            <div>
              <p className="font-display text-lg font-extrabold text-white">
                {crane.craneBrand} {crane.craneModel}
              </p>
              <p className="mt-0.5 text-sm text-white/60">
                {crane.customerName} · {crane.companyName}
                {crane.location && ` · ${crane.location}`}
              </p>
            </div>
            <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
              {crane.createdAt}
            </span>
          </div>
        </div>
      </Modal>
    </>
  );
}
