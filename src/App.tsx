import { Router, Route, useNavigate } from "./router";
import { Layout } from "./components/layout";
import { GlobalSearchShortcut } from "./components/ui/SearchInput";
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
import { PrivacyPage } from "./pages/PrivacyPage";

export function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

function AppRoutes() {
  const navigate = useNavigate();

  return (
    <>
      <GlobalSearchShortcut onOpen={() => navigate("/search")} />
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
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Layout>
    </>
  );
}
