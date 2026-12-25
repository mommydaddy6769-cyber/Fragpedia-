import type { FragranceEntry } from "@typeDefs/fragrance";

export const initialFragrances: FragranceEntry[] = [
  {
    id: "afnan-supremacy-collectors-edition",
    slug: "afnan-supremacy-collectors-edition",
    name: "Supremacy Collector's Edition",
    brand: "Afnan",
    brandSlug: "afnan",
    concentration: "EDP",
    year: 2023,
    perfumers: ["Afnan Perfumes"],
    gender: "Unisex",
    notes: {
      top: ["Pineapple", "Bergamot", "Black Currant", "Apple"],
      heart: ["Rose", "Jasmine", "Patchouli", "Birch"],
      base: ["Vanilla", "Amber", "Musk", "Oakmoss", "Ambergris"],
    },
    dna: {
      Citrus: 65,
      Fruity: 70,
      Floral: 55,
      Sweet: 75,
      Woody: 60,
      Earthy: 40,
      Spicy: 20,
      Fresh: 50,
    },
    accords: [
      { name: "Fruity", value: 85 },
      { name: "Sweet", value: 80 },
      { name: "Woody", value: 65 },
      { name: "Fresh", value: 55 },
      { name: "Floral", value: 50 },
      { name: "Powdery", value: 30 },
      { name: "Balsamic", value: 40 },
    ],
    longevity: {
      hours: 10,
      projection: "Strong",
      sillage: "Heavy",
    },
    pricing: {
      retailerQuotes: [
        { retailer: "perfume_network", sizeMl: 100, priceInr: 4499, url: "https://www.perfumenetwork.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "scentoria", sizeMl: 100, priceInr: 4299, url: "https://scentoria.co.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "friday_charm", sizeMl: 100, priceInr: 4599, url: "https://www.fridaycharm.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "second_theory", sizeMl: 100, priceInr: 4399, url: "https://second-theory.com", lastChecked: "2024-12-01", inStock: false },
        { retailer: "belvish", sizeMl: 100, priceInr: 4199, url: "https://belvish.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "myntra", sizeMl: 100, priceInr: 4799, url: "https://www.myntra.com", lastChecked: "2024-12-01", inStock: true },
      ],
      bestValue: { retailer: "belvish", pricePerMl: 41.99 },
      priceRange: { min: 4199, max: 4799 },
    },
    sources: {
      fragrantica: "https://www.fragrantica.com/perfume/Afnan/Supremacy-Collectors-Edition-72549.html",
      brandSite: "https://afnanperfumes.com",
    },
    communityRating: 4.4,
    reviewCount: 287,
    weatherSuitability: {
      sunny: "ideal",
      cloudy: "good",
      rainy: "good",
      cold: "good",
      hot: "ideal",
    },
    seasons: {
      spring: "ideal",
      summer: "ideal",
      autumn: "good",
      winter: "good",
    },
    occasions: {
      daytime: "good",
      evening: "ideal",
      casual: "ideal",
      formal: "good",
      intimate: "good",
      office: "good",
    },
    images: {
      bottle: "/images/fragrances/afnan-supremacy-collectors-edition-bottle.webp",
    },
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-12-01T10:00:00Z",
    verifiedAt: "2024-12-01T10:00:00Z",
  },
  {
    id: "lattafa-khamrah-qahwa",
    slug: "lattafa-khamrah-qahwa",
    name: "Khamrah Qahwa",
    brand: "Lattafa",
    brandSlug: "lattafa",
    concentration: "EDP",
    year: 2023,
    perfumers: ["Lattafa Perfumes"],
    gender: "Unisex",
    notes: {
      top: ["Cardamom", "Ginger", "Cinnamon"],
      heart: ["Praline", "Coffee", "White Flowers"],
      base: ["Vanilla", "Tonka Bean", "Benzoin", "Musk"],
    },
    dna: {
      Citrus: 10,
      Fruity: 15,
      Floral: 30,
      Sweet: 90,
      Woody: 40,
      Earthy: 20,
      Spicy: 70,
      Fresh: 5,
    },
    accords: [
      { name: "Sweet", value: 95 },
      { name: "Warm", value: 85 },
      { name: "Spicy", value: 75 },
      { name: "Gourmand", value: 90 },
      { name: "Powdery", value: 40 },
      { name: "Balsamic", value: 60 },
    ],
    longevity: {
      hours: 12,
      projection: "Enormous",
      sillage: "Nuclear",
    },
    pricing: {
      retailerQuotes: [
        { retailer: "perfume_network", sizeMl: 100, priceInr: 2899, url: "https://www.perfumenetwork.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "scentoria", sizeMl: 100, priceInr: 2699, url: "https://scentoria.co.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "friday_charm", sizeMl: 100, priceInr: 2799, url: "https://www.fridaycharm.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "second_theory", sizeMl: 100, priceInr: 2599, url: "https://second-theory.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "belvish", sizeMl: 100, priceInr: 2499, url: "https://belvish.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "myntra", sizeMl: 100, priceInr: 3099, url: "https://www.myntra.com", lastChecked: "2024-12-01", inStock: true },
      ],
      bestValue: { retailer: "belvish", pricePerMl: 24.99 },
      priceRange: { min: 2499, max: 3099 },
    },
    sources: {
      fragrantica: "https://www.fragrantica.com/perfume/Lattafa/Khamrah-Qahwa-74892.html",
      brandSite: "https://lattafaperfumes.com",
    },
    communityRating: 4.6,
    reviewCount: 512,
    weatherSuitability: {
      sunny: "avoid",
      cloudy: "good",
      rainy: "ideal",
      cold: "ideal",
      hot: "avoid",
    },
    seasons: {
      spring: "avoid",
      summer: "avoid",
      autumn: "ideal",
      winter: "ideal",
    },
    occasions: {
      daytime: "avoid",
      evening: "ideal",
      casual: "good",
      formal: "ideal",
      intimate: "ideal",
      office: "avoid",
    },
    images: {
      bottle: "/images/fragrances/lattafa-khamrah-qahwa-bottle.webp",
    },
    createdAt: "2024-01-20T10:00:00Z",
    updatedAt: "2024-12-01T10:00:00Z",
    verifiedAt: "2024-12-01T10:00:00Z",
  },
  {
    id: "french-avenue-liquid-brun",
    slug: "french-avenue-liquid-brun",
    name: "Liquid Brun",
    brand: "French Avenue",
    brandSlug: "french-avenue",
    concentration: "EDP",
    year: 2023,
    perfumers: ["French Avenue"],
    gender: "Unisex",
    notes: {
      top: ["Almond", "Coffee", "Bergamot"],
      heart: ["Tuberose", "Jasmine", "Orange Blossom"],
      base: ["Vanilla", "Sandalwood", "Musk", "Tonka Bean"],
    },
    dna: {
      Citrus: 25,
      Fruity: 20,
      Floral: 65,
      Sweet: 80,
      Woody: 55,
      Earthy: 15,
      Spicy: 10,
      Fresh: 15,
    },
    accords: [
      { name: "Sweet", value: 85 },
      { name: "Floral", value: 70 },
      { name: "Gourmand", value: 80 },
      { name: "Warm", value: 75 },
      { name: "Creamy", value: 85 },
      { name: "Woody", value: 50 },
    ],
    longevity: {
      hours: 9,
      projection: "Strong",
      sillage: "Heavy",
    },
    pricing: {
      retailerQuotes: [
        { retailer: "perfume_network", sizeMl: 100, priceInr: 3599, url: "https://www.perfumenetwork.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "scentoria", sizeMl: 100, priceInr: 3399, url: "https://scentoria.co.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "friday_charm", sizeMl: 100, priceInr: 3499, url: "https://www.fridaycharm.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "second_theory", sizeMl: 100, priceInr: 3299, url: "https://second-theory.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "belvish", sizeMl: 100, priceInr: 3199, url: "https://belvish.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "myntra", sizeMl: 100, priceInr: 3799, url: "https://www.myntra.com", lastChecked: "2024-12-01", inStock: false },
      ],
      bestValue: { retailer: "belvish", pricePerMl: 31.99 },
      priceRange: { min: 3199, max: 3799 },
    },
    sources: {
      fragrantica: "https://www.fragrantica.com/perfume/French-Avenue/Liquid-Brun-76123.html",
      brandSite: "https://frenchavenue.com",
    },
    communityRating: 4.3,
    reviewCount: 198,
    weatherSuitability: {
      sunny: "good",
      cloudy: "ideal",
      rainy: "ideal",
      cold: "good",
      hot: "avoid",
    },
    seasons: {
      spring: "good",
      summer: "avoid",
      autumn: "ideal",
      winter: "ideal",
    },
    occasions: {
      daytime: "good",
      evening: "ideal",
      casual: "good",
      formal: "ideal",
      intimate: "ideal",
      office: "good",
    },
    images: {
      bottle: "/images/fragrances/french-avenue-liquid-brun-bottle.webp",
    },
    createdAt: "2024-02-01T10:00:00Z",
    updatedAt: "2024-12-01T10:00:00Z",
    verifiedAt: "2024-12-01T10:00:00Z",
  },
  {
    id: "arabiyat-prestige-marwa",
    slug: "arabiyat-prestige-marwa",
    name: "Marwa",
    brand: "Arabiyat Prestige",
    brandSlug: "arabiyat-prestige",
    concentration: "EDP",
    year: 2022,
    perfumers: ["Arabiyat Prestige"],
    gender: "Unisex",
    notes: {
      top: ["Saffron", "Rose", "Geranium"],
      heart: ["Oud", "Patchouli", "Cedar"],
      base: ["Amber", "Musk", "Vanilla", "Sandalwood"],
    },
    dna: {
      Citrus: 5,
      Fruity: 10,
      Floral: 70,
      Sweet: 40,
      Woody: 80,
      Earthy: 60,
      Spicy: 50,
      Fresh: 5,
    },
    accords: [
      { name: "Woody", value: 90 },
      { name: "Oud", value: 85 },
      { name: "Rose", value: 75 },
      { name: "Warm", value: 80 },
      { name: "Balsamic", value: 70 },
      { name: "Spicy", value: 55 },
      { name: "Animalic", value: 40 },
    ],
    longevity: {
      hours: 14,
      projection: "Enormous",
      sillage: "Nuclear",
    },
    pricing: {
      retailerQuotes: [
        { retailer: "perfume_network", sizeMl: 100, priceInr: 5299, url: "https://www.perfumenetwork.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "scentoria", sizeMl: 100, priceInr: 4999, url: "https://scentoria.co.in", lastChecked: "2024-12-01", inStock: true },
        { retailer: "friday_charm", sizeMl: 100, priceInr: 5199, url: "https://www.fridaycharm.com", lastChecked: "2024-12-01", inStock: false },
        { retailer: "second_theory", sizeMl: 100, priceInr: 4899, url: "https://second-theory.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "belvish", sizeMl: 100, priceInr: 4799, url: "https://belvish.com", lastChecked: "2024-12-01", inStock: true },
        { retailer: "myntra", sizeMl: 100, priceInr: 5599, url: "https://www.myntra.com", lastChecked: "2024-12-01", inStock: true },
      ],
      bestValue: { retailer: "belvish", pricePerMl: 47.99 },
      priceRange: { min: 4799, max: 5599 },
    },
    sources: {
      fragrantica: "https://www.fragrantica.com/perfume/Arabiyat-Prestige/Marwa-68945.html",
      brandSite: "https://arabiyat.com",
    },
    communityRating: 4.5,
    reviewCount: 324,
    weatherSuitability: {
      sunny: "avoid",
      cloudy: "good",
      rainy: "good",
      cold: "ideal",
      hot: "avoid",
    },
    seasons: {
      spring: "avoid",
      summer: "avoid",
      autumn: "good",
      winter: "ideal",
    },
    occasions: {
      daytime: "avoid",
      evening: "ideal",
      casual: "avoid",
      formal: "ideal",
      intimate: "ideal",
      office: "avoid",
    },
    images: {
      bottle: "/images/fragrances/arabiyat-prestige-marwa-bottle.webp",
    },
    createdAt: "2024-02-15T10:00:00Z",
    updatedAt: "2024-12-01T10:00:00Z",
    verifiedAt: "2024-12-01T10:00:00Z",
  },
];

export function getFragranceBySlug(slug: string): FragranceEntry | undefined {
  return initialFragrances.find((f) => f.slug === slug);
}

export function getFragranceById(id: string): FragranceEntry | undefined {
  return initialFragrances.find((f) => f.id === id);
}

export function getFragrancesByBrand(brandSlug: string): FragranceEntry[] {
  return initialFragrances.filter((f) => f.brandSlug === brandSlug);
}

export function getAllBrands(): string[] {
  return Array.from(new Set(initialFragrances.map((f) => f.brandSlug))).sort();
}

export interface SearchOptions {
  query?: string;
  brands?: string[];
  concentrations?: string[];
  priceRange?: [number, number];
  notes?: string[];
  seasons?: string[];
  projection?: string[];
  longevityMin?: number;
}

export function searchFragrances(fragrances: FragranceEntry[], options: SearchOptions): FragranceEntry[] {
  return fragrances.filter((f) => {
    if (options.query) {
      const q = options.query.toLowerCase();
      const haystack = `${f.name} ${f.brand} ${f.notes.top.join(" ")} ${f.notes.heart.join(" ")} ${f.notes.base.join(" ")} ${f.accords.map((a) => a.name).join(" ")}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (options.brands?.length && !options.brands.includes(f.brandSlug)) return false;
    if (options.concentrations?.length && !options.concentrations.includes(f.concentration)) return false;
    if (options.priceRange) {
      const [min, max] = options.priceRange;
      if (f.pricing.priceRange.min < min || f.pricing.priceRange.max > max) return false;
    }
    if (options.notes?.length) {
      const allNotes = [...f.notes.top, ...f.notes.heart, ...f.notes.base];
      if (!options.notes.some((n) => allNotes.some((nn) => nn.toLowerCase().includes(n.toLowerCase())))) return false;
    }
    if (options.seasons?.length) {
      const seasonRatings = Object.values(f.seasons);
      if (!options.seasons.some((s) => seasonRatings.includes(s as any))) return false;
    }
    if (options.projection?.length) {
      if (!options.projection.includes(f.longevity.projection)) return false;
    }
    if (options.longevityMin && f.longevity.hours < options.longevityMin) return false;
    return true;
  });
}

export function buildFacets(fragrances: FragranceEntry[]) {
  const brands = Array.from(new Set(fragrances.map((f) => f.brand))).sort();
  const concentrations = Array.from(new Set(fragrances.map((f) => f.concentration))).sort();
  const notes = Array.from(new Set(fragrances.flatMap((f) => [...f.notes.top, ...f.notes.heart, ...f.notes.base]))).sort();
  const accords = Array.from(new Set(fragrances.flatMap((f) => f.accords.map((a) => a.name)))).sort();
  const seasons = ["spring", "summer", "autumn", "winter"];
  const projections = ["Intimate", "Moderate", "Strong", "Enormous"];
  return { brands, concentrations, notes, accords, seasons, projections };
}
