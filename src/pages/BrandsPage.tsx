import { Link, useNavigate } from "@/router";
import { brands } from "@data/brands";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { accentVariants } from "@design/tokens";

export function BrandsPage() {
  const navigate = useNavigate();
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
      <div className="mb-10">
        <h1 className="editorial-serif text-4xl sm:text-5xl text-ink mb-3 tracking-tight">Perfume Houses</h1>
        <p className="text-ash-600 leading-relaxed">
          Explore the brands behind the scents — from designer icons to niche and
          Middle Eastern houses. Tap a house to see every fragrance we index from it.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {brands.map((brand) => {
          const variants = accentVariants(brand.slug);
          return (
            <PaperSurface
              key={brand.slug}
              className="p-5 group hover:shadow-xl transition-shadow duration-300"
            >
              <Link to={`/brand/${brand.slug}`} className="block">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <h2 className="editorial-serif text-xl sm:text-2xl text-ink font-normal leading-tight group-hover:text-brand-accent transition-colors">
                      {brand.name}
                    </h2>
                    <p className="text-sm text-ash-500 mt-1">
                      {brand.country} · Founded {brand.founded}
                    </p>
                  </div>
                  <div className="w-8 h-8 rounded-full" style={{ backgroundColor: variants.base }}>
                    &nbsp;
                  </div>
                </div>
                <p className="text-sm text-ash-600 line-clamp-2 mb-3">
                  {brand.description}
                </p>
                <div className="flex flex-wrap gap-2">
                  {brand.notableFragrances.slice(0, 3).map((frag) => (
                    <Chip key={frag} size="sm" variant="accent">
                      {frag}
                    </Chip>
                  ))}
                  <Chip key="count" size="sm" variant="default" className="ml-auto">
                    {brand.fragranceCount} fragrances
                  </Chip>
                </div>
              </Link>
            </PaperSurface>
          );
        })}
      </div>

      <div className="mt-12 flex justify-center">
        <MagneticButton variant="primary" onClick={() => navigate("/search")}>
          Browse All Fragrances
        </MagneticButton>
      </div>
    </div>
  );
}
