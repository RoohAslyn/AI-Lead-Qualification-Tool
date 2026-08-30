import { desc, sql } from "drizzle-orm";
import { db } from "./db";
import { leads, type LeadRow } from "./schema";

export interface LeadWithParsedMissingInfo extends Omit<LeadRow, "missingInfo"> {
  missingInfo: string[];
}

export interface LeadCounts {
  high: number;
  medium: number;
  low: number;
  total: number;
}

/** All leads, newest submission first. */
export async function getAllLeads(): Promise<LeadWithParsedMissingInfo[]> {
  const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));

  return rows.map((row) => ({
    ...row,
    missingInfo: safeParseMissingInfo(row.missingInfo),
  }));
}

/** Count of leads per qualification tier, for the dashboard sidebar. */
export async function getLeadCounts(): Promise<LeadCounts> {
  const rows = await db
    .select({
      qualification: leads.qualification,
      count: sql<number>`count(*)::int`,
    })
    .from(leads)
    .groupBy(leads.qualification);

  const counts: LeadCounts = { high: 0, medium: 0, low: 0, total: 0 };
  for (const row of rows) {
    if (row.qualification === "High") counts.high = row.count;
    else if (row.qualification === "Medium") counts.medium = row.count;
    else if (row.qualification === "Low") counts.low = row.count;
    counts.total += row.count;
  }
  return counts;
}

function safeParseMissingInfo(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}
