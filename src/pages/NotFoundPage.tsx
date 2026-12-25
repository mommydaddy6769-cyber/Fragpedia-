import { useNavigate } from "@/router";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Search } from "lucide-react";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36 text-center">
      <PaperSurface className="px-8 sm:px-12 py-16 sm:py-20 inline-block text-left">
        <div className="mx-auto w-16 h-16 rounded-full bg-ash-100 flex items-center justify-center mb-6" aria-hidden="true">
          <Search className="w-8 h-8 text-ash-400" />
        </div>
        <h1 className="editorial-serif text-4xl sm:text-6xl text-ink mb-4 tracking-tight">
          Not Found
        </h1>
        <p className="text-ash-600 leading-relaxed mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist. It may have moved or never
          existed at all — here's where you can go from here.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <MagneticButton variant="primary" onClick={() => navigate("/")}>
            Go Home
          </MagneticButton>
          <MagneticButton variant="ghost" onClick={() => navigate("/search")}>
            Browse Fragrances
          </MagneticButton>
        </div>
      </PaperSurface>
    </div>
  );
}
