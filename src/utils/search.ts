import type { FragranceEntry } from "@typeDefs/fragrance";

const ALIASES: Record<string, string[]> = {
  oud: ["agarwood", "oudh"],
  rose: ["rosa damascena", "rosa centifolia"],
  vanilla: ["vanilla planifolia", "vanilla tahitensis"],
  jasmine: ["jasmine sambac", "jasmine grandiflorum"],
  sandalwood: ["santalum album", "santalum spicatum"],
  patchouli: ["pogostemon cablin"],
  ambergris: ["ambrein"],
  musk: ["white musk", "animalic musk"],
  vetiver: ["vetiveria zizanioides"],
  iris: ["iris pallida", "iris germanica"],
  tonka: ["tonka bean", "coumarin"],
  benzoin: ["styrax benzoin"],
  labdanum: ["cistus labdanum"],
  bergamot: ["citrus bergamia"],
  lemon: ["citrus limon"],
  orange: ["citrus sinensis", "blood orange"],
  mandarin: ["citrus reticulata"],
  grapefruit: ["citrus paradisi"],
  lavender: ["lavandula angustifolia"],
  geranium: ["pelargonium graveolens"],
  ylang: ["ylang ylang", "cananga odorata"],
  tuberose: ["polianthes tuberosa"],
  lily: ["lilium"],
  peony: ["paeonia"],
  freesia: ["freesia refracta"],
  lilyOfTheValley: ["muguet", "convallaria majalis"],
  orangeBlossom: ["neroli", "citrus aurantium"],
  neroli: ["citrus aurantium"],
  petitgrain: ["citrus aurantium leaves"],
  basil: ["ocimum basilicum"],
  mint: ["mentha"],
  rosemary: ["rosmarinus officinalis"],
  thyme: ["thymus vulgaris"],
  sage: ["salvia officinalis"],
  cinnamon: ["cinnamomum verum"],
  clove: ["syzygium aromaticum"],
  cardamom: ["elettaria cardamomum"],
  nutmeg: ["myristica fragrans"],
  pepper: ["piper nigrum", "pink pepper", "schinus molle"],
  ginger: ["zingiber officinale"],
  saffron: ["crocus sativus"],
  cumin: ["cumimum cyminum"],
  coriander: ["coriandrum sativum"],
  coffee: ["coffea arabica"],
  chocolate: ["cocoa", "theobroma cacao"],
  caramel: ["burnt sugar"],
  honey: ["beeswax"],
  almond: ["prunus dulcis"],
  pistachio: ["pistacia vera"],
  hazelnut: ["corylus avellana"],
  coconut: ["cocos nucifera"],
  pineapple: ["ananas comosus"],
  mango: ["mangifera indica"],
  peach: ["prunus persica"],
  apricot: ["prunus armeniaca"],
  plum: ["prunus domestica"],
  cherry: ["prunus avium"],
  raspberry: ["rubus idaeus"],
  strawberry: ["fragaria ananassa"],
  blackcurrant: ["ribes nigrum", "cassis"],
  redcurrant: ["ribes rubrum"],
  greenApple: ["malus domestica"],
  pear: ["pyrus communis"],
  melon: ["cucumis melo"],
  watermelon: ["citrullus lanatus"],
  fig: ["ficus carica"],
  date: ["phoenix dactylifera"],
};

function normalize(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function expandAliases(query: string): string[] {
  const normalized = normalize(query);
  const words = normalized.split(" ");
  const expanded = new Set<string>([normalized]);

  for (const word of words) {
    if (ALIASES[word]) {
      for (const alias of ALIASES[word]) {
        expanded.add(alias);
        const replaced = words.map((w) => (w === word ? alias : w)).join(" ");
        expanded.add(replaced);
      }
    }
  }

  return Array.from(expanded);
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  // Use a flat 1D array to avoid TypeScript indexed access issues
  const dp = new Array((m + 1) * (n + 1)).fill(0);
  const idx = (i: number, j: number) => i * (n + 1) + j;

  for (let i = 0; i <= m; i++) dp[idx(i, 0)] = i;
  for (let j = 0; j <= n; j++) dp[idx(0, j)] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[idx(i, j)] = dp[idx(i - 1, j - 1)];
      } else {
        dp[idx(i, j)] = 1 + Math.min(
          dp[idx(i - 1, j)],
          dp[idx(i, j - 1)],
          dp[idx(i - 1, j - 1)]
        );
      }
    }
  }
  return dp[idx(m, n)];
}

export function fuzzyMatch(query: string, target: string, maxDistance = 2): boolean {
  const q = normalize(query);
  const t = normalize(target);
  if (t.includes(q)) return true;
  return levenshtein(q, t) <= maxDistance;
}

export function tokenSimilarity(a: string, b: string): number {
  const tokensA = new Set(normalize(a).split(" "));
  const tokensB = new Set(normalize(b).split(" "));
  const intersection = new Set([...tokensA].filter((x) => tokensB.has(x)));
  const union = new Set([...tokensA, ...tokensB]);
  return intersection.size / union.size;
}

export function searchFragrances(
  fragrances: FragranceEntry[],
  query: string,
  filters?: {
    status?: FragranceEntry["gender"][];
    brands?: string[];
    concentrations?: FragranceEntry["concentration"][];
    priceRange?: [number, number];
    notes?: string[];
    seasons?: string[];
    projection?: FragranceEntry["longevity"]["projection"][];
    longevityMin?: number;
  }
): FragranceEntry[] {
  const expandedQueries = expandAliases(query);

  return fragrances.filter((f) => {
    if (filters?.status?.length && !filters.status.includes(f.gender)) return false;
    if (filters?.brands?.length && !filters.brands.includes(f.brandSlug)) return false;
    if (filters?.concentrations?.length && !filters.concentrations.includes(f.concentration)) return false;
    if (filters?.priceRange) {
      const [min, max] = filters.priceRange;
      if (f.pricing.priceRange.max < min || f.pricing.priceRange.min > max) return false;
    }
    if (filters?.projection?.length && !filters.projection.includes(f.longevity.projection)) return false;
    if (filters?.longevityMin && f.longevity.hours < filters.longevityMin) return false;
    if (filters?.notes?.length) {
      const allNotes = [...f.notes.top, ...f.notes.heart, ...f.notes.base].map(normalize);
      const hasNote = filters.notes.some((n) => allNotes.some((an) => fuzzyMatch(n, an)));
      if (!hasNote) return false;
    }
    if (filters?.seasons?.length) {
      const hasSeason = filters.seasons.some((s) => {
        const key = s as keyof FragranceEntry["seasons"];
        return f.seasons[key] === "ideal" || f.seasons[key] === "good";
      });
      if (!hasSeason) return false;
    }

    if (!query.trim()) return true;

    const searchText = [
      f.name,
      f.brand,
      ...f.perfumers,
      ...f.notes.top,
      ...f.notes.heart,
      ...f.notes.base,
      ...f.accords.map((a) => a.name),
    ].join(" ").toLowerCase();

    return expandedQueries.some((eq) => searchText.includes(normalize(eq))) ||
      expandedQueries.some((eq) => fuzzyMatch(eq, searchText));
  });
}

export function sortFragrances(
  fragrances: FragranceEntry[],
  sortBy: "name" | "brand" | "year" | "rating" | "price" | "longevity" | "added",
  direction: "asc" | "desc" = "asc"
): FragranceEntry[] {
  return [...fragrances].sort((a, b) => {
    let comparison = 0;
    switch (sortBy) {
      case "name":
        comparison = a.name.localeCompare(b.name);
        break;
      case "brand":
        comparison = a.brand.localeCompare(b.brand);
        break;
      case "year":
        comparison = a.year - b.year;
        break;
      case "rating":
        comparison = (a.communityRating || 0) - (b.communityRating || 0);
        break;
      case "price":
        comparison = a.pricing.priceRange.min - b.pricing.priceRange.min;
        break;
      case "longevity":
        comparison = a.longevity.hours - b.longevity.hours;
        break;
      case "added":
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }
    return direction === "asc" ? comparison : -comparison;
  });
}

export function buildFacets(fragrances: FragranceEntry[]) {
  const brands = new Set<string>();
  const notes = new Set<string>();
  const accords = new Set<string>();
  const concentrations = new Set<FragranceEntry["concentration"]>();
  const genders = new Set<FragranceEntry["gender"]>();

  for (const f of fragrances) {
    brands.add(f.brandSlug);
    concentrations.add(f.concentration);
    genders.add(f.gender);
    [...f.notes.top, ...f.notes.heart, ...f.notes.base].forEach((n) => notes.add(n));
    f.accords.forEach((a) => accords.add(a.name));
  }

  return {
    brands: Array.from(brands).sort(),
    notes: Array.from(notes).sort(),
    accords: Array.from(accords).sort(),
    concentrations: Array.from(concentrations).sort(),
    genders: Array.from(genders).sort(),
  };
}
