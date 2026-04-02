"use client";

import { useMemo, useState } from "react";

import { EmptyState } from "@/components/common/EmptyState";
import { Skeleton } from "@/components/common/Skeleton";
import { useFeaturedNews, useHighlightsFeed, useNewsByCategory, useNewsCategories, useNewsFeed } from "@/hooks/queries/useNews";
import type { NewsArticleDto } from "@/types/api/news";

const fallbackCategories = [
  { slug: "latest", label: "Latest" },
  { slug: "teams", label: "Teams" },
  { slug: "stats-hub", label: "Stats Hub" },
  { slug: "editor-picks", label: "Editor's Picks" },
];

function categoryTone(category: string) {
  if (category.toLowerCase().includes("injury")) return "text-[#ffb082]";
  if (category.toLowerCase().includes("transfer")) return "text-[#6da8ff]";
  if (category.toLowerCase().includes("stats")) return "text-[#ffd76a]";
  return "text-[#ff8b7a]";
}

function formatRelativeTime(value?: string | null) {
  if (!value) return "Recently";

  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "Recently";

  const diff = Date.now() - timestamp;
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < hour) {
    const minutes = Math.max(1, Math.floor(diff / minute));
    return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  }

  if (diff < day) {
    const hours = Math.max(1, Math.floor(diff / hour));
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.max(1, Math.floor(diff / day));
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function articleAccent(article: NewsArticleDto, index: number) {
  if (article.categorySlug.includes("injury")) return "from-[#d7b26b] via-[#8a6a38] to-[#1b140d]";
  if (article.categorySlug.includes("transfer")) return "from-[#3f506b] via-[#14343f] to-[#0b0f14]";
  if (article.categorySlug.includes("stats")) return "from-[#67b5ff] to-[#17304c]";
  if (article.isHighlight) return "from-[#21445a] to-[#0e1621]";

  return index % 2 === 0
    ? "from-[#20374a] via-[#10161f] to-[#0b0f14]"
    : "from-[#3d2812] via-[#17130f] to-[#0b0f14]";
}

function articleMeta(article: NewsArticleDto) {
  const age = formatRelativeTime(article.publishedAt);
  const views = article.views ? ` • ${article.views}` : "";
  return `${age}${views}`;
}

function storyImage(article: NewsArticleDto, className: string) {
  if (!article.imageUrl) {
    return <div className={className} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={article.imageUrl} alt={article.title} className={className} />
  );
}

export default function NewsPage() {
  const categoriesQuery = useNewsCategories();
  const featuredQuery = useFeaturedNews(6);
  const highlightsQuery = useHighlightsFeed(10);
  const feedQuery = useNewsFeed(20);

  const categories = useMemo(() => {
    const fromApi = (categoriesQuery.data ?? []).filter((entry) => entry.slug && entry.label);
    return fromApi.length ? fromApi : fallbackCategories;
  }, [categoriesQuery.data]);

  const [activeCategory, setActiveCategory] = useState("latest");
  const selectedCategory =
    categories.find((category) => category.slug === activeCategory) ??
    categories[0] ??
    fallbackCategories[0];

  const categoryFeedQuery = useNewsByCategory(
    selectedCategory.slug,
    20,
    selectedCategory.slug !== "latest",
  );

  const featuredStories = featuredQuery.data ?? [];
  const highlights = highlightsQuery.data ?? [];
  const topStory = featuredStories[0] ?? feedQuery.data?.[0] ?? null;
  const editorialRail = (featuredStories.length > 1 ? featuredStories.slice(1, 3) : feedQuery.data?.slice(1, 3)) ?? [];
  const articleFeed =
    selectedCategory.slug === "latest"
      ? (feedQuery.data ?? [])
      : (categoryFeedQuery.data ?? []);

  const isInitialLoading =
    categoriesQuery.isLoading ||
    featuredQuery.isLoading ||
    highlightsQuery.isLoading ||
    feedQuery.isLoading;

  const hasFatalError =
    categoriesQuery.isError &&
    featuredQuery.isError &&
    highlightsQuery.isError &&
    feedQuery.isError;

  if (isInitialLoading && !topStory) {
    return (
      <main className="space-y-5">
        <Skeleton className="h-56 rounded-[28px]" />
        <Skeleton className="h-36 rounded-[24px]" />
        <Skeleton className="h-36 rounded-[24px]" />
        <div className="-mx-4 overflow-hidden px-4">
          <div className="flex gap-3">
            <Skeleton className="h-44 w-[13.5rem] shrink-0 rounded-[22px]" />
            <Skeleton className="h-44 w-[13.5rem] shrink-0 rounded-[22px]" />
          </div>
        </div>
        <Skeleton className="h-24 rounded-[22px]" />
        <Skeleton className="h-24 rounded-[22px]" />
      </main>
    );
  }

  if (hasFatalError) {
    return (
      <main>
        <EmptyState
          title="News unavailable"
          description="We could not load the latest IPL coverage right now."
        />
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {topStory ? (
        <section className="space-y-4">
          <article className="card-elevated overflow-hidden rounded-[28px]">
            <div className="relative min-h-[208px] overflow-hidden rounded-[28px] px-5 pb-5 pt-4">
              {storyImage(
                topStory,
                "absolute inset-0 h-full w-full object-cover opacity-55",
              )}
              <div className={`absolute inset-0 bg-gradient-to-br ${articleAccent(topStory, 0)} opacity-75`} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,rgba(0,0,0,0.58))]" />
              <div className="relative z-10 flex min-h-[180px] flex-col justify-between">
                <div className="max-w-[16rem]">
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${categoryTone(topStory.category)}`}>
                    {topStory.category}
                  </p>
                  <h1 className="mt-2 max-w-[16rem] text-[2rem] font-black uppercase leading-[0.95] tracking-[-0.05em] text-white">
                    {topStory.title}
                  </h1>
                </div>
                <p className="text-sm text-[#c3ccd6]">{articleMeta(topStory)}</p>
              </div>
            </div>
          </article>

          <div className="grid gap-4">
            {editorialRail.map((story, index) => (
              <article
                key={story.id}
                className={`card-surface overflow-hidden rounded-[24px] bg-gradient-to-br ${articleAccent(story, index + 1)} p-4`}
              >
                <div className="rounded-[20px] bg-black/35 p-4">
                  <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${categoryTone(story.category)}`}>
                    {story.category}
                  </p>
                  <h2 className="mt-3 max-w-[14rem] text-[1.45rem] font-black leading-[1.02] tracking-[-0.04em] text-white">
                    {story.title}
                  </h2>
                  <p className="mt-3 text-sm text-[#d0d7df]">{formatRelativeTime(story.publishedAt)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {highlights.length ? (
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-[1.65rem] font-black uppercase tracking-[-0.04em] text-white">
                Match Highlights
              </h2>
              <p className="mt-1 text-sm text-muted">Relive the defining moments</p>
            </div>
            <div className="text-sm font-semibold text-[#ff8b7a]">
              {highlights.length} clips
            </div>
          </div>

          <div className="-mx-4 overflow-x-auto px-4 pb-1">
            <div className="flex gap-3">
              {highlights.map((highlight, index) => (
                <article
                  key={highlight.id}
                  className="card-surface w-[13.5rem] shrink-0 overflow-hidden rounded-[22px]"
                >
                  <div className="relative h-32 overflow-hidden">
                    {storyImage(
                      highlight,
                      "absolute inset-0 h-full w-full object-cover opacity-60",
                    )}
                    <div className={`absolute inset-0 bg-gradient-to-br ${articleAccent(highlight, index)} opacity-85`} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/15 text-xl text-white">
                        ▶
                      </div>
                    </div>
                    <div className="absolute bottom-2 right-2 rounded-md bg-black/60 px-2 py-1 text-[11px] font-semibold text-white">
                      {highlight.duration ?? "03:00"}
                    </div>
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-semibold leading-5 text-text">
                      {highlight.title}
                    </h3>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex gap-4 overflow-x-auto pb-1">
          {categories.map((category) => {
            const active = selectedCategory.slug === category.slug;
            return (
              <button
                key={category.slug}
                type="button"
                onClick={() => setActiveCategory(category.slug)}
                className={`shrink-0 border-b-2 px-1 pb-3 text-sm font-medium transition duration-200 ${
                  active
                    ? "border-[#ff8b7a] text-white"
                    : "border-transparent text-muted hover:text-text"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        {categoryFeedQuery.isError && selectedCategory.slug !== "latest" ? (
          <EmptyState
            title="Category unavailable"
            description="We could not load stories for this section right now."
          />
        ) : null}

        {articleFeed.length ? (
          <div className="space-y-3">
            {articleFeed.map((article, index) => (
              <article
                key={article.id}
                className="card-surface flex gap-3 rounded-[22px] p-3 transition duration-200 hover:bg-white/[0.06]"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[16px]">
                  {storyImage(
                    article,
                    "absolute inset-0 h-full w-full object-cover",
                  )}
                  {!article.imageUrl ? (
                    <div
                      className={`h-full w-full bg-gradient-to-br ${articleAccent(article, index)}`}
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                    <span className={categoryTone(article.category)}>{article.category}</span>
                    <span className="px-1.5 text-muted">•</span>
                    {formatRelativeTime(article.publishedAt)}
                  </p>
                  <h3 className="mt-2 text-[1.05rem] font-semibold leading-6 text-text">
                    {article.title}
                  </h3>
                  {article.excerpt ? (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">
                      {article.excerpt}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No stories yet"
            description="This section does not have any IPL articles right now."
          />
        )}
      </section>
    </main>
  );
}
