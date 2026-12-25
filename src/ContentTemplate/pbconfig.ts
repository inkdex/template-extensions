// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  ContentFormatBadge,
  ContentImageQualityBadge,
  ContentReleaseSpeedBadge,
  ContentSourceBadge,
  ContentTranslationBadge,
} from "@inkdex/extension-badges";
import { ContentRating, SourceIntents, type ExtensionInfo } from "@paperback/types";

export default {
  name: "Content Template",
  description: "Template that shows the functionality of content providing extensions.",
  version: "1.2.0",
  icon: "icon.png",
  language: "en",
  contentRating: ContentRating.EVERYONE,
  capabilities: [
    SourceIntents.SETTINGS_FORM_PROVIDING,
    SourceIntents.DISCOVER_SECTION_PROVIDING,
    SourceIntents.SEARCH_RESULT_PROVIDING,
    SourceIntents.CHAPTER_PROVIDING,
  ],
  badges: [
    ContentFormatBadge.Other,
    ContentImageQualityBadge.Best,
    ContentReleaseSpeedBadge.Slow,
    ContentSourceBadge.Aggregator,
    ContentTranslationBadge.Best,
  ],
  developers: [
    {
      name: "Celarye",
      website: "https://celarye.dev",
      github: "https://github.com/Celarye",
    },
  ],
} satisfies ExtensionInfo;
