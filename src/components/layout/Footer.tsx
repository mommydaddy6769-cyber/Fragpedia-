import { Github } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-ash-200 bg-paper" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between">
          <p className="font-mono text-[var(--text-mono-small)] text-ash-500">
            © {new Date().getFullYear()} Fragpedia. Built with care.
          </p>

          <div className="flex items-center gap-4">
            <a
              href="https://github.com/mommydaddy6769-cyber/Fragpedia-"
              target="_blank"
              rel="noopener noreferrer"
              className="text-ash-500 hover:text-ink transition-colors focus-luxury"
              aria-label="View on GitHub"
            >
              <Github className="h-5 w-5" aria-hidden="true" />
            </a>
            <span className="font-mono text-[var(--text-mono-small)] text-ash-500">
              Data: Fragrantica, Basenotes, Brand sites
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
