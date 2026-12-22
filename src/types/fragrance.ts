export interface FragranceEntry {
  id: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  concentration: "Parfum" | "EDP" | "EDT" | "EDC" | "Extrait";
  year: number;
  perfumers: string[];
  gender: "Masculine" | "Feminine" | "Unisex";

  notes: {
    top: string[];
    heart: string[];
    base: string[];
  };

  dna: Record<string, number>;

  accords: { name: string; value: number }[];

  longevity: {
    hours: number;
    projection: "Intimate" | "Moderate" | "Strong" | "Enormous";
    sillage: "Soft" | "Moderate" | "Heavy" | "Nuclear";
  };

  pricing: {
    retailerQuotes: {
      retailer: RetailerId;
      sizeMl: number;
      priceInr: number;
      url: string;
      lastChecked: string;
      inStock: boolean;
    }[];
    bestValue?: { retailer: RetailerId; pricePerMl: number };
    priceRange: { min: number; max: number };
  };

  sources: {
    fragrantica?: string;
    basenotes?: string;
    brandSite?: string;
    parfumo?: string;
    other?: { name: string; url: string }[];
  };

  review?: PersonalReview;
  communityRating?: number;
  reviewCount?: number;

  weatherSuitability: {
    sunny: "ideal" | "good" | "avoid";
    cloudy: "ideal" | "good" | "avoid";
    rainy: "ideal" | "good" | "avoid";
    cold: "ideal" | "good" | "avoid";
    hot: "ideal" | "good" | "avoid";
  };
  seasons: {
    spring: "ideal" | "good" | "avoid";
    summer: "ideal" | "good" | "avoid";
    autumn: "ideal" | "good" | "avoid";
    winter: "ideal" | "good" | "avoid";
  };
  occasions: {
    daytime: "ideal" | "good" | "avoid";
    evening: "ideal" | "good" | "avoid";
    casual: "ideal" | "good" | "avoid";
    formal: "ideal" | "good" | "avoid";
    intimate: "ideal" | "good" | "avoid";
    office: "ideal" | "good" | "avoid";
  };

  images: {
    bottle: string;
    box?: string;
    campaign?: string;
  };

  createdAt: string;
  updatedAt: string;
  verifiedAt: string;
}

export interface PersonalReview {
  id: string;
  fragranceId: string;
  rating: number;
  longevity: number;
  projection: "Intimate" | "Moderate" | "Strong" | "Enormous";
  weather: keyof FragranceEntry["weatherSuitability"];
  season: keyof FragranceEntry["seasons"];
  occasion: keyof FragranceEntry["occasions"];
  notes: string;
  wornDate: string;
  createdAt: string;
}

export type CollectionStatus = "owned" | "tested" | "sampled" | "wishlist";

export type SeasonRating = "ideal" | "good" | "avoid" | "unrated";

export type RetailerId =
  | "perfume_network"
  | "scentoria"
  | "friday_charm"
  | "second_theory"
  | "belvish"
  | "myntra";

export interface CollectionEntry {
  id: string;
  fragranceId: string;
  fragrance: FragranceEntry;
  status: CollectionStatus;
  rating?: number;
  notes?: string;
  purchaseDate?: string;
  pricePaid?: number;
  retailer?: RetailerId;
  sizeMl?: number;
  createdAt: string;
  updatedAt: string;
}

export interface JournalEntry {
  id: string;
  fragranceId: string;
  fragrance: FragranceEntry;
  rating: number;
  longevity: number;
  projection: "Intimate" | "Moderate" | "Strong" | "Enormous";
  weather: keyof FragranceEntry["weatherSuitability"];
  season: keyof FragranceEntry["seasons"];
  occasion: keyof FragranceEntry["occasions"];
  notes: string;
  wornDate: string;
  createdAt: string;
}
