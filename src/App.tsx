import { Router, Route } from "./router";
import { Layout } from "./components/layout";
import { HomePage } from "./pages/HomePage";
import { SearchPage } from "./pages/SearchPage";
import { FragranceDetailPage } from "./pages/FragranceDetailPage";
import { CollectionPage } from "./pages/CollectionPage";
import { ComparePage } from "./pages/ComparePage";
import { JournalPage } from "./pages/JournalPage";
import { BrandPage } from "./pages/BrandPage";
import { BrandsPage } from "./pages/BrandsPage";
import { NoteEncyclopediaPage } from "./pages/NoteEncyclopediaPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <Router>
      <Layout>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/fragrance/:slug" element={<FragranceDetailPage />} />
        <Route path="/collection" element={<CollectionPage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/journal" element={<JournalPage />} />
        <Route path="/brand/:slug" element={<BrandPage />} />
        <Route path="/brands" element={<BrandsPage />} />
        <Route path="/notes" element={<NoteEncyclopediaPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Layout>
    </Router>
  );
}
