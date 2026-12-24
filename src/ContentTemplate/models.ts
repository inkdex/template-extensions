// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Chapter, ContentRating, Tag } from "@paperback/types";

// The example website, from https://github.com/inkdex/template-website
export const DOMAIN = "https://inkdex.github.io/template-website";

export const SEARCH_MODES: Tag[] = [
  { id: "include", title: "Include" },
  { id: "exclude", title: "Exclude" },
];

export type SearchMetadata = {
  mode: "include" | "exclude";
};

export type PageMetadata = {
  page: number;
};

export type ParsedTitleList = {
  items: {
    mangaId: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    contentRating: ContentRating | undefined;
  }[];
  hasNextPage: boolean;
};

export type ParsedChapter = Omit<Chapter, "sourceManga">;
