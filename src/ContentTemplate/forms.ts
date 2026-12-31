// SPDX-FileCopyrightText: 2026 The Inkdex maintainers
//
// SPDX-License-Identifier: AGPL-3.0-or-later

import {
  AdvancedSearchForm,
  ButtonRow,
  closureSelector,
  Form,
  InputRow,
  LabelRow,
  NavigationRow,
  Section,
  SelectRow,
  ToggleRow,
  type FormSectionElement,
} from "@paperback/types";

import { SEARCH_MODES, type SearchMetadata } from "./models";

export function getPreferEnglishTitles(): boolean {
  return (Application.getState("preferEnglishTitles") as boolean | undefined) ?? false;
}

export function setPreferEnglishTitles(value: boolean): void {
  Application.setState(value, "preferEnglishTitles");
}

export class SettingsForm extends Form {
  override getSections(): FormSectionElement<unknown>[] {
    return [
      Section("titles", [
        ToggleRow("preferEnglishTitles", {
          title: "Prefer English Titles",
          value: getPreferEnglishTitles(),
          onValueChange: closureSelector(this, "preferEnglishTitles", async (value) => {
            setPreferEnglishTitles(value);
            this.reloadForm();
          }),
        }),
      ]),
      Section("playground", [
        NavigationRow("playground", {
          title: "SourceUI Playground",
          form: new SourceUIPlaygroundForm(),
        }),
      ]),
    ];
  }
}

// Shows how forms can change while they are open. Its values are not saved.
class SourceUIPlaygroundForm extends Form {
  private inputValue = "";
  private rowsVisible = false;
  private items: string[] = [];

  override getSections(): FormSectionElement<unknown>[] {
    return [
      Section("hideStuff", [
        ToggleRow("toggle", {
          title: "Toggles can hide rows",
          value: this.rowsVisible,
          onValueChange: closureSelector(this, "toggle", async (value) => {
            this.rowsVisible = value;
            this.reloadForm();
          }),
        }),
      ]),

      ...(this.rowsVisible
        ? [
            Section("hiddenSection", [
              InputRow("input", {
                title: "Dynamic Input",
                value: this.inputValue,
                onValueChange: closureSelector(this, "input", async (value) => {
                  this.inputValue = value;
                  this.reloadForm();
                }),
              }),

              LabelRow("boundLabel", {
                title: "Bound label to input",
                subtitle: "This label updates with the input",
                value: this.inputValue,
              }),
            ]),

            Section("items", [
              ...this.items.map((item) => LabelRow(item, { title: item })),

              ButtonRow("addNewItem", {
                title: "Add New Item",
                onSelect: closureSelector(this, "addNewItem", async () => {
                  this.items.push(`Item ${this.items.length + 1}`);
                  this.reloadForm();
                }),
              }),
            ]),
          ]
        : []),
    ];
  }
}

export class SearchForm extends AdvancedSearchForm {
  private mode: SearchMetadata["mode"];

  constructor(metadata: SearchMetadata | undefined) {
    super();
    this.mode = metadata?.mode ?? "include";
  }

  override getSections(): FormSectionElement<unknown>[] {
    return [
      Section("filters", [
        SelectRow("mode", {
          title: "Titles That Match",
          value: [this.mode],
          layout: "list",
          items: SEARCH_MODES,
          minItemCount: 1,
          maxItemCount: 1,
          onValueChange: closureSelector(this, "mode", async (value) => {
            this.mode = value[0] === "exclude" ? "exclude" : "include";
          }),
        }),
      ]),
    ];
  }

  override getSearchQueryMetadata(): SearchMetadata {
    return { mode: this.mode };
  }
}
