// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  DiscoverSectionType,
  type AdvancedSearchForm,
  type Chapter,
  type ChapterDetails,
  type DiscoverSection,
  type DiscoverSectionItem,
  type ExtensionImpl,
  type Form,
  type PagedResults,
  type SearchQuery,
  type SearchResultItem,
  type SourceManga,
} from "@paperback/types";

import { SearchForm, SettingsForm } from "./forms";
import { DOMAIN, type PageMetadata, type SearchMetadata } from "./models";
import { mainInterceptor, mainRateLimiter, makeRequest } from "./network";
import { parseChapterPages, parseChapters, parseMangaDetails, parseTitleList } from "./parsers";
import type pbconfig from "./pbconfig";

export class ContentTemplateExtension implements ExtensionImpl<typeof pbconfig> {
  async initialise(): Promise<void> {
    mainRateLimiter.registerInterceptor();
    mainInterceptor.registerInterceptor();
  }

  async getSettingsForm(): Promise<Form> {
    return new SettingsForm();
  }

  async getDiscoverSections(): Promise<DiscoverSection[]> {
    // The IDs match the paths of the lists on the website
    return [
      { id: "featured", title: "Featured", type: DiscoverSectionType.featured },
      { id: "popular", title: "Popular", type: DiscoverSectionType.prominentCarousel },
      { id: "latest", title: "Latest", type: DiscoverSectionType.simpleCarousel },
    ];
  }

  async getDiscoverSectionItems(
    section: DiscoverSection,
    metadata: PageMetadata | undefined,
  ): Promise<PagedResults<DiscoverSectionItem>> {
    const page = metadata?.page ?? 1;
    const body = await makeRequest({ url: `${DOMAIN}/${section.id}/${page}.html`, method: "GET" });
    const { items, hasNextPage } = parseTitleList(body);

    return {
      items: items.map((item) => {
        switch (section.type) {
          case DiscoverSectionType.featured:
            return { ...item, type: "featuredCarouselItem", supertitle: item.subtitle };
          case DiscoverSectionType.prominentCarousel:
            return { ...item, type: "prominentCarouselItem" };
          default:
            return { ...item, type: "simpleCarouselItem" };
        }
      }),
      metadata: hasNextPage ? { page: page + 1 } : undefined,
    };
  }

  async getAdvancedSearchForm(query: SearchQuery<SearchMetadata>): Promise<AdvancedSearchForm> {
    return new SearchForm(query.metadata);
  }

  async getSearchResults(
    query: SearchQuery<SearchMetadata>,
    metadata: PageMetadata | undefined,
  ): Promise<PagedResults<SearchResultItem>> {
    const page = metadata?.page ?? 1;
    const body = await makeRequest({ url: `${DOMAIN}/search/${page}.html`, method: "GET" });
    const { items, hasNextPage } = parseTitleList(body);

    // The example website is static, so it can't search. For a real website, add the title and
    // filters to the request instead of filtering the results here.
    const title = query.title.toLowerCase();
    const include = query.metadata?.mode !== "exclude";

    return {
      items: items.filter(
        (item) => `${item.title}\n${item.subtitle}`.toLowerCase().includes(title) === include,
      ),
      metadata: hasNextPage ? { page: page + 1 } : undefined,
    };
  }

  async getMangaDetails(mangaId: string): Promise<SourceManga> {
    const body = await makeRequest({ url: `${DOMAIN}/titles/${mangaId}.html`, method: "GET" });

    return { mangaId, mangaInfo: parseMangaDetails(body) };
  }

  async getChapters(sourceManga: SourceManga): Promise<Chapter[]> {
    const body = await makeRequest({
      url: `${DOMAIN}/titles/${sourceManga.mangaId}.html`,
      method: "GET",
    });

    return parseChapters(body).map((chapter) => ({ ...chapter, sourceManga }));
  }

  async getChapterDetails(chapter: Chapter): Promise<ChapterDetails> {
    const mangaId = chapter.sourceManga.mangaId;
    const body = await makeRequest({
      url: `${DOMAIN}/chapters/${mangaId}/${chapter.chapterId}.html`,
      method: "GET",
    });

    return { id: chapter.chapterId, mangaId, pages: parseChapterPages(body) };
  }
}

export const ContentTemplate = new ContentTemplateExtension();
