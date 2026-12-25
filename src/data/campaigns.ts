export interface Campaign {
  id: string;
  title: string;
  description: string;
  fragranceSlugs: string[];
  image?: string;
  startDate: string;
  endDate?: string;
  featured: boolean;
}

export const campaigns: Campaign[] = [
  {
    id: "week-1",
    title: "Hero of the Week",
    description: "Afnan's masterpiece — pineapple, rose, and vanilla in perfect harmony. The collector's edition that started a phenomenon.",
    fragranceSlugs: ["afnan-supremacy-collectors-edition"],
    startDate: "2024-12-01",
    featured: true,
  },
  {
    id: "new-arrivals",
    title: "New Arrivals",
    description: "Fresh drops from our favorite houses. Be the first to discover.",
    fragranceSlugs: ["lattafa-khamrah-qahwa", "french-avenue-liquid-brun"],
    startDate: "2024-11-15",
    featured: false,
  },
  {
    id: "editors-pick",
    title: "Editor's Pick",
    description: "Arabiyat Prestige Marwa — oud royalty at an accessible price. Our team's current obsession.",
    fragranceSlugs: ["arabiyat-prestige-marwa"],
    startDate: "2024-11-20",
    featured: false,
  },
  {
    id: "community-favorite",
    title: "Community Favorite",
    description: "Lattafa Khamrah Qahwa — coffee, spice, and vanilla. The highest-rated gourmand in our archive.",
    fragranceSlugs: ["lattafa-khamrah-qahwa"],
    startDate: "2024-11-25",
    featured: false,
  },
  {
    id: "winter-warmers",
    title: "Winter Warmers",
    description: "Rich, spicy, sweet fragrances for cold days. Oud, amber, vanilla, and woods.",
    fragranceSlugs: ["lattafa-khamrah-qahwa", "arabiyat-prestige-marwa", "french-avenue-liquid-brun"],
    startDate: "2024-12-01",
    endDate: "2025-02-28",
    featured: false,
  },
  {
    id: "summer-fresh",
    title: "Summer Fresh",
    description: "Light, citrusy, aquatic scents for hot weather. Bergamot, neroli, marine notes.",
    fragranceSlugs: ["afnan-supremacy-collectors-edition"],
    startDate: "2025-06-01",
    endDate: "2025-08-31",
    featured: false,
  },
];
