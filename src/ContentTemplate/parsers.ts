// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import { ContentRating, type MangaInfo, type Tag } from "@paperback/types";
import * as cheerio from "cheerio";

import { getPreferEnglishTitles } from "./forms";
import { DOMAIN, type ParsedChapter, type ParsedTitleList } from "./models";

// Discover sections and search results use the same list on the website
export function parseTitleList(body: string): ParsedTitleList {
  const $ = cheerio.load(body);
  const preferEnglishTitles = getPreferEnglishTitles();

  if ($("ul.titles").length === 0) throw new Error("No title list found on the page");

  const items = $("ul.titles > li")
    .toArray()
    .map((element) => {
      const mangaId = $("a", element)
        .attr("href")
        ?.match(/titles\/(.+)\.html$/)?.[1];
      const originalTitle = $("span.title", element).text().trim();
      const englishTitle = $("span.alternative-title", element).text().trim();
      if (!mangaId || !originalTitle) throw new Error("Title without an ID or name in the list");

      const useEnglishTitle = preferEnglishTitles && englishTitle !== "";
      return {
        mangaId,
        title: useEnglishTitle ? englishTitle : originalTitle,
        subtitle: useEnglishTitle ? originalTitle : englishTitle,
        imageUrl: parseImageUrl($("img", element).attr("src")),
        contentRating: parseContentRating($(element).attr("data-content-rating")),
      };
    });

  return { items, hasNextPage: $("a.next").length > 0 };
}

export function parseMangaDetails(body: string): MangaInfo {
  const $ = cheerio.load(body);

  const originalTitle = $("h1.title").text().trim();
  if (!originalTitle) throw new Error("No title found on the details page");

  const titles = [
    originalTitle,
    ...$("ul.alternative-titles > li")
      .toArray()
      .map((element) => $(element).text().trim()),
  ];
  const englishTitle = titles[1];
  const primaryTitle = getPreferEnglishTitles() && englishTitle ? englishTitle : originalTitle;

  return {
    primaryTitle,
    secondaryTitles: titles.filter((title) => title !== primaryTitle),
    thumbnailUrl: parseImageUrl($("img.cover").attr("src")),
    synopsis: $("p.synopsis").text().trim(),
    contentRating:
      parseContentRating($("dd.content-rating").text().trim()) ?? ContentRating.EVERYONE,
    author: $("dd.author").text().trim() || undefined,
    status: $("dd.status").text().trim() || undefined,
    rating: Number($("dd.rating").text()) || undefined,
    shareUrl: $("a.source").attr("href"),
    tagGroups: [
      { id: "genres", title: "Genres", tags: parseTags($, "ul.genres a") },
      { id: "tags", title: "Tags", tags: parseTags($, "ul.tags a") },
    ],
  };
}

function parseContentRating(rating: string | undefined): ContentRating | undefined {
  switch (rating) {
    case "Everyone":
      return ContentRating.EVERYONE;
    case "Mature":
      return ContentRating.MATURE;
    case "Adult":
      return ContentRating.ADULT;
    default:
      return undefined;
  }
}

// The website uses relative image paths, while the app needs full URLs
function parseImageUrl(path: string | undefined): string {
  return path ? path.replace(/^(?:\.\.\/)*/, `${DOMAIN}/`) : "";
}

function parseTags($: cheerio.CheerioAPI, selector: string): Tag[] {
  return $(selector)
    .toArray()
    .map((element) => {
      const title = $(element).text().trim();
      const id = $(element)
        .attr("href")
        ?.match(/([^/]+)\.html$/)?.[1];
      if (!id) throw new Error(`No ID found for the tag ${title}`);

      return { id, title };
    });
}

export function parseChapters(body: string): ParsedChapter[] {
  const $ = cheerio.load(body);

  const chapters = $("ul.chapters a")
    .toArray()
    .map((element) => {
      const chapterId = $(element)
        .attr("href")
        ?.match(/([^/]+)\.html$/)?.[1];
      const chapNum = Number($(element).attr("data-chapter") ?? NaN);
      if (!chapterId || Number.isNaN(chapNum)) {
        throw new Error("Chapter without an ID or number on the details page");
      }

      return {
        chapterId,
        chapNum,
        langCode: $(element).attr("data-language") ?? "",
        volume: Number($(element).attr("data-volume")) || undefined,
      };
    });
  if (chapters.length === 0) throw new Error("No chapters found on the details page");

  return chapters;
}

export function parseChapterPages(body: string): string[] {
  const $ = cheerio.load(body);

  const pages = $("div.pages > img")
    .toArray()
    .map((element) => {
      const url = parseImageUrl($(element).attr("src"));
      if (!url) throw new Error("Page without an image on the chapter page");

      return url;
    });
  if (pages.length === 0) throw new Error("No pages found on the chapter page");

  return pages;
}
