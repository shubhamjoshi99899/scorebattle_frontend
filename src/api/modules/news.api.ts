import { httpClient } from "@/api/client/http";
import type { NewsArticleDto, NewsCategoryDto } from "@/types/api/news";

type RawNewsRecord = Record<string, unknown>;

function slugify(value?: string | null) {
  return (value ?? "")
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toTitleCase(value: string) {
  return value
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

function asString(value: unknown) {
  return typeof value === "string" ? value : null;
}

function asNumber(value: unknown) {
  return typeof value === "number" ? value : null;
}

function readString(raw: RawNewsRecord, keys: string[]) {
  for (const key of keys) {
    const value = asString(raw[key]);
    if (value?.trim()) {
      return value.trim();
    }
  }

  return null;
}

function readNumber(raw: RawNewsRecord, keys: string[]) {
  for (const key of keys) {
    const value = asNumber(raw[key]);
    if (value !== null) {
      return value;
    }
  }

  return null;
}

function readStringArray(raw: RawNewsRecord, keys: string[]) {
  for (const key of keys) {
    const value = raw[key];
    if (Array.isArray(value)) {
      const strings = value.filter((entry): entry is string => typeof entry === "string");
      if (strings.length) {
        return strings;
      }
    }
  }

  return [];
}

function normalizeCategoryLabel(value?: string | null) {
  const slug = slugify(value);

  switch (slug) {
    case "latest":
      return "Latest";
    case "teams":
      return "Teams";
    case "stats":
    case "stats-hub":
      return "Stats Hub";
    case "editor-pick":
    case "editors-picks":
    case "editor-s-picks":
      return "Editor's Picks";
    case "match-report":
      return "Match Report";
    case "injury":
    case "injury-update":
      return "Injury Update";
    case "transfer":
    case "transfer-news":
      return "Transfer News";
    default:
      return value?.trim() ? toTitleCase(value.trim()) : "Latest";
  }
}

function normalizeCategorySlug(value?: string | null) {
  const slug = slugify(value);

  switch (slug) {
    case "stats":
      return "stats-hub";
    case "editor-pick":
    case "editor-s-picks":
      return "editor-picks";
    case "injury":
      return "injury-update";
    case "transfer":
      return "transfer-news";
    default:
      return slug || "latest";
  }
}

function normalizeArticle(raw: unknown, index: number): NewsArticleDto {
  const record = (raw && typeof raw === "object" ? raw : {}) as RawNewsRecord;
  const title =
    readString(record, ["title", "headline", "name"]) ??
    `IPL Story ${index + 1}`;
  const slug =
    readString(record, ["slug"]) ??
    slugify(readString(record, ["url", "articleUrl", "sourceUrl"]) ?? title) ??
    `story-${index + 1}`;
  const categoryValue =
    readString(record, ["category", "categoryName", "type", "tag"]) ??
    readStringArray(record, ["categories", "tags"])[0] ??
    "Latest";

  return {
    id:
      readString(record, ["id", "_id", "guid"]) ??
      slug ??
      `story-${index + 1}`,
    slug,
    title,
    category: normalizeCategoryLabel(categoryValue),
    categorySlug: normalizeCategorySlug(categoryValue),
    excerpt: readString(record, ["excerpt", "summary", "description", "dek"]),
    imageUrl: readString(record, [
      "imageUrl",
      "image",
      "thumbnail",
      "coverImage",
      "heroImage",
      "bannerImage",
    ]),
    publishedAt: readString(record, ["publishedAt", "pubDate", "createdAt", "date"]),
    source: readString(record, ["source", "sourceName", "publisher"]),
    views: readNumber(record, ["views", "viewCount"]),
    duration: readString(record, ["duration", "videoDuration"]),
    articleUrl: readString(record, ["url", "articleUrl", "sourceUrl"]),
    teamSlug:
      readString(record, ["teamSlug"]) ??
      normalizeCategorySlug(readStringArray(record, ["teams"])[0] ?? null),
    isHighlight: Boolean(record.isHighlight) || normalizeCategorySlug(categoryValue) === "highlight",
    isFeatured: Boolean(record.isFeatured),
  };
}

function normalizeCategory(raw: unknown): NewsCategoryDto {
  if (typeof raw === "string") {
    return {
      slug: normalizeCategorySlug(raw),
      label: normalizeCategoryLabel(raw),
    };
  }

  const record = (raw && typeof raw === "object" ? raw : {}) as RawNewsRecord;
  const label = readString(record, ["label", "name", "title", "category"]) ?? "Latest";
  const slug = readString(record, ["slug", "key", "id"]) ?? label;

  return {
    slug: normalizeCategorySlug(slug),
    label: normalizeCategoryLabel(label),
  };
}

function withLimit(path: string, limit = 20) {
  const search = new URLSearchParams({ limit: String(limit) });
  return `${path}?${search.toString()}`;
}

export async function getNewsFeed(limit = 20) {
  const items = await httpClient.get<unknown[]>(withLimit("/news", limit));
  return (items ?? []).map(normalizeArticle);
}

export async function getFeaturedNews(limit = 6) {
  const items = await httpClient.get<unknown[]>(withLimit("/news/featured", limit));
  return (items ?? []).map((item, index) => ({ ...normalizeArticle(item, index), isFeatured: true }));
}

export async function getHighlightsFeed(limit = 10) {
  const items = await httpClient.get<unknown[]>(withLimit("/news/highlights", limit));
  return (items ?? []).map((item, index) => ({ ...normalizeArticle(item, index), isHighlight: true }));
}

export async function getNewsCategories() {
  const items = await httpClient.get<unknown[]>("/news/categories");
  return (items ?? []).map(normalizeCategory);
}

export async function getNewsByCategory(category: string, limit = 20) {
  const items = await httpClient.get<unknown[]>(
    withLimit(`/news/categories/${encodeURIComponent(category)}`, limit),
  );
  return (items ?? []).map(normalizeArticle);
}
