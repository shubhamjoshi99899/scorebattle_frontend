export type NewsArticleDto = {
  id: string;
  slug: string;
  title: string;
  category: string;
  categorySlug: string;
  excerpt?: string | null;
  imageUrl?: string | null;
  publishedAt?: string | null;
  source?: string | null;
  views?: number | null;
  duration?: string | null;
  articleUrl?: string | null;
  teamSlug?: string | null;
  isHighlight?: boolean;
  isFeatured?: boolean;
};

export type NewsCategoryDto = {
  slug: string;
  label: string;
};
