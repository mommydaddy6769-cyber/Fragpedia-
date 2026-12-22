import type { FragranceEntry, CollectionEntry, JournalEntry } from "@typeDefs/fragrance";
import { formatPrice, formatDate } from "./format";

function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function rowToCsv(row: string[]): string {
  return row.map(escapeCsv).join(",");
}

export function exportCollectionToCsv(entries: CollectionEntry[]): string {
  const headers = [
    "Fragrance",
    "Brand",
    "Concentration",
    "Year",
    "Status",
    "Rating",
    "Size (ml)",
    "Price Paid (INR)",
    "Retailer",
    "Purchase Date",
    "Notes",
    "Date Added",
  ];

  const rows = entries.map((e) => [
    e.fragrance.name,
    e.fragrance.brand,
    e.fragrance.concentration,
    e.fragrance.year.toString(),
    e.status,
    e.rating?.toString() || "",
    e.sizeMl?.toString() || "",
    e.pricePaid ? formatPrice(e.pricePaid) : "",
    e.retailer || "",
    e.purchaseDate ? formatDate(e.purchaseDate) : "",
    e.notes?.replace(/\n/g, " ") || "",
    formatDate(e.createdAt),
  ]);

  return [rowToCsv(headers), ...rows.map(rowToCsv)].join("\n");
}

export function exportJournalToCsv(entries: JournalEntry[]): string {
  const headers = [
    "Date Worn",
    "Fragrance",
    "Brand",
    "Rating",
    "Longevity (hours)",
    "Projection",
    "Weather",
    "Season",
    "Occasion",
    "Notes",
    "Entry Date",
  ];

  const rows = entries.map((e) => [
    formatDate(e.wornDate),
    e.fragrance.name,
    e.fragrance.brand,
    e.rating.toString(),
    e.longevity.toString(),
    e.projection,
    e.weather,
    e.season,
    e.occasion,
    e.notes.replace(/\n/g, " "),
    formatDate(e.createdAt),
  ]);

  return [rowToCsv(headers), ...rows.map(rowToCsv)].join("\n");
}

export function exportComparisonToCsv(
  fragrances: FragranceEntry[],
  attributes: string[]
): string {
  const headers = ["Attribute", ...fragrances.map((f) => `${f.name} (${f.brand})`)];

  const rows = attributes.map((attr) => {
    const cells = [attr];
    for (const f of fragrances) {
      switch (attr) {
        case "Concentration":
          cells.push(f.concentration);
          break;
        case "Year":
          cells.push(f.year.toString());
          break;
        case "Gender":
          cells.push(f.gender);
          break;
        case "Top Notes":
          cells.push(f.notes.top.join(", "));
          break;
        case "Heart Notes":
          cells.push(f.notes.heart.join(", "));
          break;
        case "Base Notes":
          cells.push(f.notes.base.join(", "));
          break;
        case "Longevity (hours)":
          cells.push(f.longevity.hours.toString());
          break;
        case "Projection":
          cells.push(f.longevity.projection);
          break;
        case "Sillage":
          cells.push(f.longevity.sillage);
          break;
        case "Price Range (INR)":
          cells.push(`${formatPrice(f.pricing.priceRange.min)} - ${formatPrice(f.pricing.priceRange.max)}`);
          break;
        default:
          if (f.dna[attr] !== undefined) {
            cells.push(f.dna[attr].toString());
          } else if (f.accords.find((a) => a.name === attr)) {
            cells.push(f.accords.find((a) => a.name === attr)!.value.toString());
          } else {
            cells.push("");
          }
      }
    }
    return rowToCsv(cells);
  });

  return [rowToCsv(headers), ...rows].join("\n");
}

export function downloadCsv(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function exportCollectionJson(entries: CollectionEntry[]): string {
  return JSON.stringify(entries, null, 2);
}

export function downloadJson(content: string, filename: string): void {
  const blob = new Blob([content], { type: "application/json;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
