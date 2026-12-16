import { useEffect, useState, useMemo } from "react";
import { Camera, ChevronDown } from "lucide-react";
import { useStore } from "@/lib/store";
import Reveal from "./Reveal";
import CraneGalleryCard from "./CraneGalleryCard";
import CraneSubmissionModal from "./CraneSubmissionModal";

const PAGE_SIZE = 6;

export default function CustomerCraneGallery() {
  const { customerCranes, refreshApprovedCranes } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    void refreshApprovedCranes();
  }, [refreshApprovedCranes]);

  // Only show approved, never expose pending or rejected
  const approved = useMemo(
    () => customerCranes.filter((c) => c.status === "Approved"),
    [customerCranes],
  );

  const visible = approved.slice(0, page * PAGE_SIZE);
  const hasMore = visible.length < approved.length;

  return (
    <>
      <section className="border-t border-border bg-surface py-16 lg:py-24">
        <div className="container-x">
          {/* Section header */}
          <Reveal>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">Our Deliveries</p>
                <h2 className="mt-3 font-display text-4xl font-extrabold sm:text-5xl">
                  Our Cranes, Delivered to You
                </h2>
                <p className="mt-4 max-w-xl text-base text-muted-foreground">
                  Real machines. Real customers. Real partnerships. Explore cranes delivered to
                  customers by Lekha Lifters across India.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-white uppercase transition hover:scale-105 hover:bg-primary hover:text-primary-foreground"
              >
                <Camera size={16} />
                Share Your Crane
              </button>
            </div>
          </Reveal>

          {/* Gallery grid */}
          {approved.length === 0 ? (
            <Reveal className="mt-14">
              <div className="flex flex-col items-center rounded-3xl border border-dashed border-border bg-mist py-20 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-card shadow-soft">
                  <Camera size={28} className="text-muted-foreground" />
                </span>
                <p className="mt-5 font-display text-lg font-bold">No deliveries yet</p>
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                  Be the first to share your crane! Click "Share Your Crane" and submit your
                  photograph.
                </p>
                <button
                  onClick={() => setModalOpen(true)}
                  className="mt-6 rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase transition hover:scale-105"
                >
                  Share Your Crane
                </button>
              </div>
            </Reveal>
          ) : (
            <>
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((crane, i) => (
                  <Reveal key={crane.id} delay={i * 70}>
                    <CraneGalleryCard crane={crane} index={i} />
                  </Reveal>
                ))}
              </div>

              {hasMore && (
                <div className="mt-10 flex justify-center">
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-7 py-3 text-sm font-bold uppercase transition hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <ChevronDown size={16} />
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <CraneSubmissionModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
