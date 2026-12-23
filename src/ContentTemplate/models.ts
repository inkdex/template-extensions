/* SPDX-License-Identifier: GPL-3.0-or-later */
/* Copyright © 2025 Inkdex */

import type { Chapter, Tag } from "@paperback/types";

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
  items: { mangaId: string; title: string; subtitle: string; imageUrl: string }[];
  hasNextPage: boolean;
};

export type ParsedChapter = Omit<Chapter, "sourceManga">;
