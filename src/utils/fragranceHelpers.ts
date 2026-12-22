import type { FragranceEntry, CollectionEntry, JournalEntry } from "@typeDefs/fragrance";
import { accentVariants } from "@design/tokens";

export function getFragranceAccent(fragranceId: string) {
  return accentVariants(fragranceId);
}

export function getConcentrationColor(concentration: FragranceEntry["concentration"]): string {
  const colors: Record<FragranceEntry["concentration"], string> = {
    Parfum: "#B88E3E",
    EDP: "#D4A856",
    EDT: "#E8C56D",
    EDC: "#EEC77A",
    Extrait: "#94702A",
  };
  return colors[concentration] || "#B88E3E";
}

export function getProjectionColor(projection: FragranceEntry["longevity"]["projection"]): string {
  const colors: Record<FragranceEntry["longevity"]["projection"], string> = {
    Intimate: "#4AB390",
    Moderate: "#64C1A8",
    Strong: "#D4A856",
    Enormous: "#B42318",
  };
  return colors[projection] || "#4AB390";
}

export function getProjectionSize(projection: FragranceEntry["longevity"]["projection"]): number {
  const sizes: Record<FragranceEntry["longevity"]["projection"], number> = {
    Intimate: 8,
    Moderate: 12,
    Strong: 16,
    Enormous: 20,
  };
  return sizes[projection] || 8;
}

export function getSeasonRatingColor(rating: "ideal" | "good" | "avoid" | "unrated"): string {
  const colors = {
    ideal: "#3A9478",
    good: "#64C1A8",
    avoid: "#B42318",
    unrated: "#B8BCC5",
  };
  return colors[rating];
}

export function getSeasonRatingLabel(rating: "ideal" | "good" | "avoid" | "unrated"): string {
  const labels = {
    ideal: "Ideal",
    good: "Good",
    avoid: "Avoid",
    unrated: "—",
  };
  return labels[rating];
}

export function getStatusChipVariant(status: "owned" | "tested" | "sampled" | "wishlist"): "default" | "success" | "warning" | "info" | "accent" {
  const variants = {
    owned: "success" as const,
    tested: "info" as const,
    sampled: "warning" as const,
    wishlist: "accent" as const,
  };
  return variants[status];
}

export function getStatusLabel(status: "owned" | "tested" | "sampled" | "wishlist"): string {
  const labels = {
    owned: "Owned",
    tested: "Tested",
    sampled: "Sampled",
    wishlist: "Wishlist",
  };
  return labels[status];
}

export function calculateCollectionValue(entries: CollectionEntry[]): number {
  return entries.reduce((sum, e) => sum + (e.pricePaid || 0), 0);
}

export function calculateCollectionStats(entries: CollectionEntry[]) {
  const byStatus = entries.reduce(
    (acc, e) => {
      acc[e.status] = (acc[e.status] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const totalValue = calculateCollectionValue(entries);
  const ratedEntries = entries.filter((e) => e.rating !== undefined);
  const avgRating = ratedEntries.length > 0
    ? ratedEntries.reduce((sum, e) => sum + (e.rating || 0), 0) / ratedEntries.length
    : 0;

  return {
    total: entries.length,
    byStatus,
    totalValue,
    avgRating: Math.round(avgRating * 10) / 10,
    completionRate: byStatus.owned ? byStatus.owned / entries.length : 0,
  };
}

export function calculateJournalStats(entries: JournalEntry[]) {
  if (entries.length === 0) return { total: 0, avgRating: 0, mostWorn: null, seasonalBreakdown: {} };

  const total = entries.length;
  const avgRating = entries.reduce((sum, e) => sum + e.rating, 0) / total;

  const fragranceCount = entries.reduce(
    (acc, e) => {
      const key = e.fragranceId;
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const mostWornId = Object.entries(fragranceCount).sort((a, b) => b[1] - a[1])[0]?.[0];
  const mostWorn = mostWornId ? entries.find((e) => e.fragranceId === mostWornId)?.fragrance : null;

  const seasonalBreakdown = entries.reduce(
    (acc, e) => {
      acc[e.season] = (acc[e.season] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  return { total, avgRating: Math.round(avgRating * 10) / 10, mostWorn, seasonalBreakdown };
}

export function getDNAAxes(): string[] {
  return ["Citrus", "Fruity", "Floral", "Sweet", "Woody", "Earthy", "Spicy", "Fresh"];
}

export function getAccordNames(): string[] {
  return ["Fresh", "Warm", "Sweet", "Powdery", "Spicy", "Woody", "Balsamic", "Animalic"];
}
