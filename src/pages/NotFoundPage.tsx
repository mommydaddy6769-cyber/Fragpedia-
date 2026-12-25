import { Search } from "lucide-react";
import { useNavigate } from "@/router";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <section className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
        <PaperSurface className="p-8 sm:p-12 lg:p-16 text-center max-w-md animate-atelier-reveal">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-ash-100 flex items-center justify-center">
            <Search className="w-8 h-8 text-ash-400" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-ink mb-3">404 — Not Found</h1>
          <p className="text-ash-600 mb-8 leading-relaxed">
            The page you're looking for doesn't exist. It may have moved or never existed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <MagneticButton variant="primary" onClick={() => navigate("/")}>
              Home
            </MagneticButton>
            <MagneticButton variant="ghost" onClick={() => navigate("/search")}>
              Browse Fragrances
            </MagneticButton>
          </div>
        </PaperSurface>
      </section>
    </div>
  );
}
