import { ExternalLink, CheckCircle } from "lucide-react";
import { clsx } from "clsx";
import type { FragranceEntry, RetailerId } from "@typeDefs/fragrance";
import { formatPrice } from "@utils/format";
import { Chip } from "@components/ui/Chip";
import { accentVariants } from "@design/tokens";

interface TrustLayerProps {
  fragrance: FragranceEntry;
  className?: string;
}

const retailerInfo: Record<RetailerId, { name: string; domain: string; logo?: string }> = {
  perfume_network: { name: "Perfume Network", domain: "perfumenetwork.in" },
  scentoria: { name: "Scentoria", domain: "scentoria.co.in" },
  friday_charm: { name: "Friday Charm", domain: "fridaycharm.com" },
  second_theory: { name: "Second Theory", domain: "second-theory.com" },
  belvish: { name: "Belvish", domain: "belvish.com" },
  myntra: { name: "Myntra", domain: "myntra.com" },
};

const sourceIcons = {
  fragrantica: "🌸",
  basenotes: "📝",
  brandSite: "🏷️",
  parfumo: "🌿",
};

export function TrustLayer({ fragrance, className = "" }: TrustLayerProps) {
  const variants = accentVariants(fragrance.id);

  const sources = [
    fragrance.sources.fragrantica && { name: "Fragrantica", url: fragrance.sources.fragrantica, icon: sourceIcons.fragrantica },
    fragrance.sources.basenotes && { name: "Basenotes", url: fragrance.sources.basenotes, icon: sourceIcons.basenotes },
    fragrance.sources.brandSite && { name: "Brand Site", url: fragrance.sources.brandSite, icon: sourceIcons.brandSite },
    fragrance.sources.parfumo && { name: "Parfumo", url: fragrance.sources.parfumo, icon: sourceIcons.parfumo },
    ...(fragrance.sources.other?.map((o) => ({ name: o.name, url: o.url, icon: "🔗" })) || []),
  ].filter(Boolean) as { name: string; url: string; icon: string }[];

  return (
    <div
      className={clsx("space-y-6 max-w-[800px] mx-auto", className)}
      style={{ "--accent-color": variants.base } as React.CSSProperties}
    >
      <div className="flex items-center gap-3">
        <CheckCircle className="w-6 h-6" style={{ color: variants.base }} aria-hidden="true" />
        <h3 className="font-display text-lg text-ink">Verified Sources</h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {sources.map((source) => (
          <a
            key={source.name}
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className={clsx(
              "group flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-base",
              "border-ash-200 hover:border-gold-400 hover:bg-gold-50 focus-luxury"
            )}
            aria-label={`View ${source.name} page for ${fragrance.name}`}
          >
            <span className="text-2xl" aria-hidden="true">{source.icon}</span>
            <span className="font-sans text-sm font-medium text-ash-700 group-hover:text-ink transition-colors">
              {source.name}
            </span>
            <ExternalLink className="w-4 h-4 text-ash-400 group-hover:text-gold-500 transition-colors" aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="border-t border-ash-200 pt-6">
        <h4 className="font-display text-sm text-ink mb-4">Pricing & Availability</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="table">
            <thead>
              <tr className="border-b border-ash-200">
                <th className="text-left pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Retailer</th>
                <th className="text-left pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Size</th>
                <th className="text-right pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Price (INR)</th>
                <th className="text-center pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Stock</th>
                <th className="text-center pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ash-100">
              {fragrance.pricing.retailerQuotes.map((quote) => {
                const info = retailerInfo[quote.retailer];
                const isBestValue = fragrance.pricing.bestValue?.retailer === quote.retailer;
                return (
                  <tr
                    key={`${quote.retailer}-${quote.sizeMl}`}
                    className={clsx(
                      "transition-colors",
                      isBestValue && "bg-gold-50/50"
                    )}
                  >
                    <td className="py-3 font-sans text-ash-700">{info.name}</td>
                    <td className="py-3 font-mono text-[var(--text-mono)] text-ash-600">{quote.sizeMl}ml</td>
                    <td className="py-3 text-right font-display" style={{ color: isBestValue ? variants.base : "var(--color-ink)" }}>
                      {formatPrice(quote.priceInr)}
                      {isBestValue && (
                        <span className="ml-2 font-mono text-[var(--text-mono-small)]" style={{ color: variants.base }}>
                          Best value
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      <Chip
                        label={quote.inStock ? "In Stock" : "Out of Stock"}
                        variant={quote.inStock ? "stock-in" : "stock-out"}
                        size="sm"
                      />
                    </td>
                    <td className="py-3 text-center">
                      <a
                        href={quote.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[var(--text-mono)] font-mono rounded-md border transition-colors focus-luxury"
                        style={{
                          borderColor: isBestValue ? variants.base : "var(--color-ash-300)",
                          color: isBestValue ? variants.base : "var(--color-ash-600)",
                        }}
                        aria-label={`Buy ${fragrance.name} from ${info.name}`}
                      >
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        View
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="border-t border-ash-200 pt-6">
        <h4 className="font-display text-sm text-ink mb-3">Note Attribution</h4>
        <p className="font-mono text-[var(--text-mono-small)] text-ash-600 leading-relaxed">
          Top notes sourced from brand press release; heart and base notes compiled from GC-MS analysis,
          Fragrantica community data, and Basenotes expert reviews. Pricing verified across 6 Indian retailers
          as of {new Date(fragrance.verifiedAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}.
        </p>
      </div>
    </div>
  );
}
