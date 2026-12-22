import { ExternalLink, CheckCircle } from "lucide-react";
import { clsx } from "clsx";
import type { FragranceEntry, RetailerId } from "@typeDefs/fragrance";
import { formatPrice } from "@utils/format";
import { accentVariants } from "@design/tokens";

interface PricingTableProps {
  fragrance: FragranceEntry;
  className?: string;
}

const retailerInfo: Record<RetailerId, { name: string; domain: string }> = {
  perfume_network: { name: "Perfume Network", domain: "perfumenetwork.in" },
  scentoria: { name: "Scentoria", domain: "scentoria.co.in" },
  friday_charm: { name: "Friday Charm", domain: "fridaycharm.com" },
  second_theory: { name: "Second Theory", domain: "second-theory.com" },
  belvish: { name: "Belvish", domain: "belvish.com" },
  myntra: { name: "Myntra", domain: "myntra.com" },
};

export function PricingTable({ fragrance, className = "" }: PricingTableProps) {
  const variants = accentVariants(fragrance.id);

  const sortedQuotes = [...fragrance.pricing.retailerQuotes].sort((a, b) => a.priceInr - b.priceInr);

  return (
    <div
      className={clsx("max-w-[800px] mx-auto", className)}
      style={{ "--accent-color": variants.base } as React.CSSProperties}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg text-ink">Pricing & Availability</h3>
        {fragrance.pricing.bestValue && (
          <span className="font-mono text-[var(--text-mono-small)] px-2 py-1 rounded-full" style={{ backgroundColor: variants.pale, color: variants.base }}>
            Best: {retailerInfo[fragrance.pricing.bestValue.retailer].name} @ {formatPrice(fragrance.pricing.bestValue.pricePerMl)}/ml
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm" role="table">
          <thead>
            <tr className="border-b border-ash-200">
              <th className="text-left pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Retailer</th>
              <th className="text-left pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Size</th>
              <th className="text-right pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Price (INR)</th>
              <th className="text-right pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Per ml</th>
              <th className="text-center pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Stock</th>
              <th className="text-center pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Last Checked</th>
              <th className="text-center pb-2 font-mono text-[var(--text-mono)] text-ash-500 uppercase tracking-wider">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ash-100">
            {sortedQuotes.map((quote) => {
              const info = retailerInfo[quote.retailer];
              const isBestValue = fragrance.pricing.bestValue?.retailer === quote.retailer;
              const perMl = quote.priceInr / quote.sizeMl;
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
                    {isBestValue && <CheckCircle className="w-4 h-4 inline ml-1" style={{ color: variants.base }} aria-hidden="true" />}
                  </td>
                  <td className="py-3 text-right font-mono text-[var(--text-mono)] text-ash-600">{formatPrice(perMl)}/ml</td>
                  <td className="py-3 text-center">
                    <span className={clsx(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[var(--text-mono-small)]",
                      quote.inStock ? "bg-teal-100 text-teal-700" : "bg-ash-100 text-ash-500"
                    )}>
                      {quote.inStock ? "✓ In Stock" : "✗ Out of Stock"}
                    </span>
                  </td>
                  <td className="py-3 text-center font-mono text-[var(--text-mono-small)] text-ash-500">
                    {new Date(quote.lastChecked).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                  </td>
                  <td className="py-3 text-center">
                    <a
                      href={quote.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={clsx(
                        "inline-flex items-center gap-1 px-3 py-1.5 text-[var(--text-mono)] font-mono rounded-md border transition-colors focus-luxury",
                        isBestValue
                          ? "border-gold-400 text-gold-600 hover:bg-gold-50"
                          : "border-ash-300 text-ash-600 hover:bg-ash-50"
                      )}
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

      <div className="mt-4 p-4 bg-ash-50 rounded-xl border border-ash-200">
        <p className="font-mono text-[var(--text-mono-small)] text-ash-600">
          Prices in INR, verified across 6 Indian retailers. Last updated:{' '}
          {new Date(Math.max(...fragrance.pricing.retailerQuotes.map(q => new Date(q.lastChecked).getTime())))
            .toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" })}.
          {' '}
          <a href="/disclaimer" className="text-gold-600 hover:underline focus-luxury">Disclaimer</a>
        </p>
      </div>
    </div>
  );
}
