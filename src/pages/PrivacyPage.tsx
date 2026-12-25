import { Link } from "@/router";
import { PaperSurface } from "@components/ui/PaperSurface";

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-20 sm:py-24 lg:py-32">
      <PaperSurface className="p-8 sm:p-12">
        <h1 className="editorial-serif text-3xl sm:text-4xl text-ink mb-6 tracking-tight">
          Privacy Policy
        </h1>
        <p className="font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight mb-6">
          Last updated December 2026
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Introduction</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Fragpedia ("we", "us", "our") operates fragpedia.com (the "Site"). This
          privacy policy explains what information we collect, how we use it, and
          your choices. Fragpedia is designed to collect as little as possible.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Information stored on your device only</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Your fragrance collection, journal entries, comparison list, theme
          preference, and dismissed notifications are stored in your browser's
          localStorage (keys: <code className="font-mono text-ink">fragpedia-collection</code>,
          <code className="font-mono text-ink">fragpedia-journal</code>,
          <code className="font-mono text-ink">fragpedia-compare</code>,
          <code className="font-mono text-ink">fragpedia_theme</code>). This data never leaves
          your device unless you explicitly export it (CSV/JSON) or paste an
          import file yourself. We do not have access to it.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">No accounts, no personal data</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Fragpedia does not require an account. We do not collect names, email
          addresses, passwords, or payment details. The newsletter sign-up on the
          home page is a preference you enter; it is not stored by us and is not
          shared with any third party. If you change your mind, simply clear your
          browser data or unsubscribe from any future mailings.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Retailer links</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Product pages link to retailer websites (including
          Perfume Network, Scentoria, Friday Charm, Second Theory, Belvish, and
          Myntra). Those retailers are independent; their own privacy policies
          apply once you leave Fragpedia. We do not receive data about your
          visits or purchases there.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Analytics</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Fragpedia does not run third-party analytics, tracking pixels, or
          advertising scripts.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Your rights</h2>
        <p className="text-ash-700 leading-relaxed mb-6">
          Because no personal data leaves your device, there is nothing for us to
          delete on your behalf. To remove your collection, journal, or
          comparison data, clear the Fragpedia site data in your browser settings
          or use your browser's "Clear browsing data" feature.
        </p>

        <h2 className="editorial-serif text-xl text-ink mb-3">Changes</h2>
        <p className="text-ash-700 leading-relaxed mb-8">
          We may update this policy from time to time. The "Last updated" date at
          the top reflects the most recent change.
        </p>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-ash-200">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2 text-ash-600 hover:text-ink font-medium transition-colors focus-luxury"
          >
            ← Back to Fragpedia
          </Link>
        </div>
      </PaperSurface>
    </div>
  );
}
