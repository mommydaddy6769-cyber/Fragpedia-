import { SkipLink } from "./SkipLink";
import { Navigation } from "./Navigation";
import { Footer } from "./Footer";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SkipLink />
      <Navigation />
      <main id="main-content" className="flex-1 pt-20 lg:pt-24" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
