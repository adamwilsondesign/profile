# 08b — Speaking · canonical specification

Status: **Provisional — placeholder implemented, awaiting design** (D-041). No reference.

1. **Objective** — Adam's speaking engagements, directly under Leadership. Part of the Leadership nav anchor: the
   nav marks "Leadership" as current while Speaking is under the bar.
2. **User-approved adaptations** — D-041: "underneath the leadership section, I need to have a area about my speaking
   engagements. That is still going to be part of the leadership anchor link." Design to follow.
3. **Placeholder layout** — header "Speaking." (48 / 40 / 32, as Leadership), a one-line lead, and a hairline list of
   three rows: date, event, talk title, city (two lines per row on phones).
4. **Content** — `content/site.ts → speaking`. Rows are labelled placeholders ("Event one", "Talk title", "City");
   no real events are invented.
5. **Implementation** — `src/sections/speaking/`; static; header entrance via `reveal`.
