# Changelog

All notable changes to DRYL are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

Version bump guide:
- **MAJOR** (1.x.x) — Breaking changes to the public API
- **MINOR** (x.1.x) — New components or features, backwards-compatible
- **PATCH** (x.x.1) — Bug fixes, docs, visual tweaks with no API change

---

## [Unreleased]

## [3.20.1] — 2026-12-19

A popover no longer stays on screen after the part of the page it belonged to has gone.

### Fixed
- `DrylPopover` — A popover removed from the page while it was open, or while it was still closing, left its panel behind: visible, dead to clicks and there until a reload. This happened whenever a toolbar or menu bar disappeared together with the popover in it. The panel now plays its exit and is removed. The same holds for everything built on `DrylPopover`, such as `DrylMenu`, `DrylSelect`, `DrylAutocomplete` and the pickers.

## [3.20.0] — 2026-12-18

A new icon. Nothing else changes.

### Added
- `DrylIcon` — `Scale` (lucide `scale`), for law, justice and anything weighed against a rule.

## [3.19.1] — 2026-12-14

A security update of the packages DRYL depends on. Nothing changes in the components. Agents 0.27.1 ships with it.

### Fixed
- `DRYL.Components` — On `net10.0` the package now requires `Microsoft.AspNetCore.Components.Web` 10.0.16 or later. Before, it could resolve `Microsoft.Extensions.Validation` 10.0.0, which has a known denial-of-service vulnerability (CVE-2026-136568) and raised the NuGet warning NU1903. If your `net10.0` project references an older 10.0.x ASP.NET Core package directly, raise it to 10.0.16 as well.

## [Agents 0.27.1] — 2026-12-14

### Fixed
- `DRYL.Components.Agents` — On `net8.0` and `net9.0` the package now requires `System.Text.Json` 10.0.16 or later. Before, the Microsoft Agent Framework brought in 10.0.13, which has two known denial-of-service vulnerabilities (CVE-2026-128145, CVE-2026-136570). On `net10.0` it requires `Microsoft.AspNetCore.Components.Web` 10.0.16 or later, as the core package does.

## [3.19.0] — 2026-11-25

A Markdown editor: one field with a formatting toolbar and a switch between the source and its rendered preview, bound and validated like a text area, and AI-native. Five text-formatting icons come with it.

### Added
- `DrylMarkdownEditor` — New input for writing Markdown. A switch in its header changes between the source and the preview rendered by `DrylMarkdown`; `@bind-View` (`MarkdownEditorView.Editor` / `Preview`) lets the host open or drive either one. Both views share one box, so switching does not move the page. A toolbar formats the selection — bold, italic, strikethrough, heading (cycles H1 → H2 → H3 → none), bullet, numbered and task list, quote, code, link — and the same command takes the formatting off again. Ctrl/Cmd+B, I, E and K are shortcuts; Enter continues a list, a task list or a quote and ends it on an empty item; Tab is never captured. Commands run in the browser without a server round trip and can be undone with Ctrl/Cmd+Z. It inherits `InputBase<string>`: `@bind-Value`, `EditForm` validation, `Label`, `Placeholder`, `HelperText`, `Rows`, `State`, `Disabled`. Every word it renders is translatable through `MarkdownEditorTexts`. AI: `Ai` and `Aura` frame the whole editor with one aura, the preview shows a `Streaming` draft arriving, and the editor works unchanged inside `DrylAiField` from the Agents package.
- `DrylIcon` — Five new names for text formatting: `Bold`, `Italic`, `Strikethrough`, `ListOrdered` and `ListChecks`.

## [3.18.1] — 2026-11-24

An app shell that no longer lets a wide app bar push the page off a phone, and calendar events that never cut a time or an avatar in half.

### Fixed
- `DrylLayout` — An app bar whose content is wider than the viewport no longer widens the whole shell. Before, the shell's content column grew to the bar's minimum width, so on a phone, a tablet or a narrow desktop window the main area was laid out wider than the screen and clipped at the right edge: text ran off the page and could not be scrolled into view. The column is now exactly the room there is (`minmax(0, 1fr)`), on every breakpoint and with the sidebar collapsed. A bar that is still too wide for its row is clipped by itself, so give its content a way to shrink or hide on small screens.
- `DrylCalendar` — Times and avatars inside an event are no longer cut through. A short single-line event dropped its title to an ellipsis and showed a clipped range such as "09:00 – 0"; it now keeps the title and shows the times, the recurring mark and the avatars only where each fits whole. In a taller event that is narrower than its range the times break at the dash onto a second line, and an event narrower than 56 px leaves them out. The event's accessible name still states everything at any width.

## [3.18.0] — 2026-11-24

DRYL is ready for .NET 11: a `net11.0` build of both packages, and a reconnect modal that stays out of the way when .NET 11 auto-pause hands a hidden tab's circuit back and picks it up again. Agents 0.27.0 ships with it.

### Added
- `DRYL.Components` — The package now carries a `net11.0` build beside `net8.0`, `net9.0` and `net10.0`. Nothing changes for apps on the older frameworks.
- `DrylReconnectModal` — A **paused** state for a session the server paused (`components-reconnect-paused`), with a resume button that calls `Blazor.resumeCircuit()` and reloads the page when the server no longer holds the session. New parameters `PausedText` and `ResumeButtonText`.
- `DrylReconnectModal` — A **resume-failed** state (`components-reconnect-resume-failed`) with a reload button, and the new parameter `ResumeFailedText`. Before, a failed resume left the page dead with nothing on screen.

### Changed
- `DrylReconnectModal` — A circuit the browser paused by itself, as .NET 11 auto-pause (`AddAutoPause`) does for a hidden tab, no longer shows the overlay. Before, the paused state looked like "Reconnecting to the server…", so a visitor returning to the tab saw the modal flash before the framework resumed. This needs `dryl.js` on the page, which tells the two kinds of pause apart; without it every pause shows the paused state. To show the overlay for a browser-side pause as well, override `.reconnect-overlay.components-reconnect-paused` in your own stylesheet.

## [Agents 0.27.0] — 2026-11-24

### Added
- `DRYL.Components.Agents` — The package now carries a `net11.0` build beside `net8.0`, `net9.0` and `net10.0`.

## [3.17.1] — 2026-11-24

A compact table keeps its titles readable, a phone gets the page gutter it was always meant to have, and the page-size selector is never empty.

### Fixed
- `DrylTable` — A long trailing value no longer squeezes a compact record's title into a column a few letters wide. The trailing value now takes the width it needs up to two fifths of the record and wraps beyond that, so a 19-digit ID beside a name leaves the name the larger part of the line. To keep such a value out of the first line altogether, give its column `CompactRole="ColumnCompactRole.Meta"` or `Detail`.
- `DrylMainContent` — On a phone or tablet (below 1024 px) the page now has the narrow 16 px side gutter it was meant to have. The rule for it stood before the desktop rule in `dryl.css` and was overridden by it, so every page kept the 48 px desktop gutter, which cost a quarter of a phone's width. If you relied on the wide gutter on small screens, set your own `padding` on `.main-inner`.
- `DrylPagination`, `DrylTable` — The "Rows" selector no longer shows an empty field when `PageSize` is not one of `PageSizeOptions`, for example `PageSize="25"` with the default options. The current size is now sorted in among the options and shown as selected.

## [3.17.0] — 2026-11-21

A table becomes a list of records on a phone, `DrylMultiSelect` learns to search, validate and speak your language, AI state finds its own marks on components without a surface to frame, and `DrylMarkdown` is hardened against model-authored script. Agents 0.26.0 ships with it.

### Added
- `DrylTable.CompactBelow` — Below this width of its own, a table is no longer a squeezed grid but a list of records: each row is a two-line tile with a title, a trailing value and a meta line, and a chevron unfolds it in place to show the remaining columns, the `DetailTemplate` and the row actions. It defaults to `Breakpoint.Sm`, so every existing table gets it on a phone without a change; the width is the table's own, so a table in a narrow panel becomes a list as well. Set `CompactBelow="null"` to keep the grid at every width, or a larger `Breakpoint` for a table with many columns.
- `DrylColumn.CompactRole` and `ColumnCompactRole` — Which part a column plays in a record. Left on `Auto`, the `Primary` column is the title, the next column the trailing value, the two after that the meta line, and the rest unfold. Set it where the order of your columns is not the order of their importance: `<DrylColumn TItem="Service" Field="@(s => s.Status)" CompactRole="ColumnCompactRole.Trailing" />`. `Detail` keeps a column for the unfolded record, `Hidden` leaves it out while compact.
- `DrylTable` — While compact, sorting and filtering are reached through one "Sort and filter" control, in the toolbar or in a control row of its own when the table has no toolbar. A record in edit mode shows each editor at full width under its column title.
- `Style` on `DrylStack`, `DrylGrid`, `DrylContainer`, `DrylAspectRatio`, `DrylSpacer`, `DrylScrollArea`, `DrylTypo`, `DrylDrawer`, `DrylLayout`, `DrylCalendar` and `DrylImage` — Inline declarations of your own, merged after the component's: `<DrylStack Style="margin-top: var(--sp-4)">`. A plain `style="…"` attribute works the same way. Where you and the component set the same property, yours wins.
- `DrylThemeProvider.Nonce` — For apps with a Content Security Policy that forbids inline code: pass the nonce of the current response and the provider's inline `<style>` and `<script>` carry it. `<DrylThemeProvider Nonce="@_nonce" />`.
- `--glass-fx-thin` — A thin frost (`blur(8px)`) for a layer you are meant to keep seeing through. The dialog backdrop, the flyout sidebar's backdrop and the `DrylDepthGlass` pane use it, so you can now tune or switch off all three in one line of your theme: `--glass-fx-thin: none;`.
- `.ai-mark-ring` — A light ring around a small round mark, for your own AI-aware control that has no surface to frame. Place it inside an element that carries the `ai-aura` state classes and position it over the mark; it breathes at the state's tempo, runs out once on `Generated` and rests on `Proposed`.
- `DrylAuraElements.Frameless` — Renders none of the aura layers and keeps the screen-reader text of `AiState.Proposed`, for a host whose own marks show the AI state.
- `DrylMultiSelect.Searchable` — Turns the field into a chip input that filters a long list as you type: `<DrylMultiSelect @bind-SelectedValues="_skills" Items="_skillItems" Searchable="true" />`. The list opens on the first keystroke, filters case-insensitively on the labels and marks the matching text. Rows that stop matching collapse instead of disappearing, and the highlight stays on its row while they do. `Enter` picks the highlighted option and the query stays, so several matches of one search can be picked in a row; `Space` types. `Backspace` in an empty field marks the last chip, a second press removes it. `Escape` clears the query, a second press closes the list, and closing always clears it. `SearchPlaceholder` is shown once something is picked, `SearchFunc` replaces the filter, and `EmptyText` replaces the text for a query without matches. A screen reader hears how many options a query lists, that the last chip is marked, and that a value was removed. Without `Searchable` the field looks and behaves as before.
- `DrylMultiSelect.Texts` and `MultiSelectTexts` — Translate every word the multi-select renders or announces of its own: `<DrylMultiSelect Texts="@(MultiSelectTexts.Default with { NoOptions = "Keine Optionen", Remove = label => $"{label} entfernen" })" />`. This covers the placeholders, the empty texts, the accessible names of the list and of each chip's remove button, and the screen-reader announcements. The defaults are the English words the field always showed, and `Placeholder` still wins when set.
- `DrylMultiSelect.SelectedValuesExpression` — The multi-select now takes part in an `EditForm`. `@bind-SelectedValues` supplies the expression by itself, so `<DrylMultiSelect @bind-SelectedValues="model.Skills" Items="_items" />` inside a form is all it takes: a validation message for the bound list, for example from `[MinLength(1)]`, turns the field to its error state, sets `aria-invalid` and replaces the helper text, as on `DrylSelect`.
- `DrylSelect.Texts` and `SelectTexts` — Translate the two words the select renders of its own, the `No options` row and the accessible name of the list: `<DrylSelect Texts="@(SelectTexts.Default with { NoOptions = "Keine Optionen" })" />`.
- `DrylMultiSelect` — `Home` and `End` jump to the first and the last option of an open list, and `ArrowUp` on a closed field opens it at the last option.

### Changed
- `DrylChat`, `DrylValidationSummary` — The panel and the banner now take the in-flow glass tier `--glass-fx-flow` like every other surface in the page flow, instead of a blur of their own. With the default tier they keep their translucent fill and no longer blur what lies behind them, which on the page's smooth background looked the same and cost a blur each. Set `--glass-fx-flow: blur(var(--glass-blur)) saturate(140%);` to bring frost back to every in-flow surface at once.
- `DrylAppBar`, `DrylDrawer`, `DrylToast` — The bar, the sidebar and the toast card now take the floating glass tier `--glass-fx-float` instead of a blur of their own, so they frost like every other floating layer and follow your theme's frost setting; the frost is a little stronger than before.
- `DrylDrawer` — The backdrop behind a flyout sidebar blurs the page a little more than before (8 px instead of 4 px), like the backdrop behind a dialog.
- `DrylDepthGlass` — The pane frosts what lies behind it as before and no longer boosts its saturation.
- `DrylReconnectModal` — The full-screen overlay now takes the floating glass tier `--glass-fx-float`, so the page behind it frosts like behind any other floating layer and follows your theme's frost setting; it is a little stronger than before.
- `DrylThemeProvider.Theme` — The parameter is now a real one-way binding: pass a different theme later and it is applied. Before, it was read once at startup and later values were ignored. A theme you set through `IDrylThemeService` stays until the parameter itself changes. `Mode` remains a startup value; switch the mode at runtime with `IDrylThemeService.SetModeAsync`.
- `DrylTable` — The table now reports `role="table"` instead of `role="grid"`, and its rows and cells carry their roles explicitly. The grid role promised arrow-key navigation between cells that the table never had.
- `DrylTable` — A tap on a compact record unfolds it unless `OnRowClick` is set; with `OnRowClick`, the tap is yours and the chevron unfolds.
- `DrylTable` — A table is now a size container unless `CompactBelow` is `null`. In a shrink-to-fit context — an inline block, a flex item without a basis — it no longer takes its width from its columns; give it a width, or opt out.
- `DrylColumn.Width` — Body cells receive the width as the `--tbl-col-w` custom property instead of an inline `width`; the header cell is unchanged. Only CSS that read the inline width of a `td` is affected.
- `dryl.css` — A heading (`h1`–`h6`) or the `main` landmark with `tabindex="-1"` no longer draws the accent focus ring. Blazor's `FocusOnNavigate` focuses the page's first `h1` after every navigation, which put a ring around the page title on each page load; focus still moves there, so the screen reader announcement and the Tab starting point are unchanged, and the `h1:focus { outline: none; }` line from the Blazor template is no longer needed in your `app.css`. Operable elements keep their ring.
- AI state without a frame — Eight components no longer draw the comet frame where there is no surface for it to trace; their own marks show the `AiState` instead, in the same colors and at the same tempo as the aura. Nothing in your markup changes, and no wrapper gains padding or a fill in AI mode any more, so setting `Ai` no longer moves the layout.
  - `DrylProgress` — A sheen travels over the lit cells (`Active`, faster while `Streaming`), a wave runs ahead through the unlit cells while `Thinking`, and the row flashes once on `Generated`. A `Success`, `Warning` or `Danger` bar keeps its own colors.
  - `DrylSkeleton` — `Active` and `Thinking` now tint the lines violet; `Streaming` and `Generated` are unchanged.
  - `DrylSpinner` — Beside its tempo, the spinner takes the state's color: violet while `Thinking`, cyan while `Streaming`.
  - `DrylRating` — Only the stars, with the motion they already had.
  - `DrylSlider` — A light ring breathes around the knob and the fill takes the state's color; `Streaming` sends a sheen through the fill.
  - `DrylRadioGroup` — The selected option carries the state: its fill takes the AI colors and a light ring breathes around it.
  - `DrylStep` — The aura sits on the step's circle instead of framing the header, so it no longer cuts through the connector line.
  - `DrylInputOtp` — The boxes keep ring and halo; one light walks through them in turn instead of a comet on every box.
- `Aura` on `DrylProgress`, `DrylSkeleton`, `DrylSpinner`, `DrylRating`, `DrylSlider` and `DrylRadioGroup` — The parameter stays and no longer has a visible effect, because these components draw no ring to vary.
- `DRYL.Components` — Minimum `Markdig` raised from 1.3.2 to 1.6.0. No API of this package changes; consumers pinned to an older Markdig need to move up with it.
- `DrylMultiSelect` — Bound with `@bind-SelectedValues` inside an `EditForm`, the field now marks its model field as modified on every change and shows that field's validation messages. Before, it did neither. A field outside a form, or bound without `@bind-`, is unchanged.
- `DrylSelect`, `DrylMultiSelect` — The option list's styles moved from the two components' scoped stylesheets into `dryl.css` (`.select-panel`, `.select-option`, `.select-empty`). Nothing looks different; CSS of your own that relied on the scoped attribute of these rules to win a tie now meets a plain class selector.

### Fixed
- `DrylMultiSelect` — `ArrowUp` on an open list without a highlighted option now starts at the last option instead of doing nothing.
- `DrylMultiSelect` — A searchable field in the error or success state keeps that state's focus ring while you type. Until now it fell back to the accent ring.
- `DrylMultiSelect` — Removing a value with a chip's remove button is now announced to screen readers. Until now the chip disappeared silently.
- `DrylStack`, `DrylGrid`, `DrylContainer`, `DrylAspectRatio`, `DrylSpacer`, `DrylScrollArea`, `DrylTypo`, `DrylDrawer`, `DrylLayout`, `DrylCalendar`, `DrylImage` — A `style` attribute no longer replaces the component's own inline style. Before, `style="margin-top: 8px"` on a `DrylStack` removed `display: flex` and every flex setting, and on `DrylLayout` or `DrylDrawer` it silently disabled the width parameters. If you used `style` to switch a component's layout off on purpose, name the property you want to change — yours still wins for it.
- `DrylTypo` — `Variant` now sets the look, as documented. Until now the look followed the rendered tag: `Lead`, `Caption` and `Eyebrow` rendered as plain body text, and `Variant="DrylTypo.TypoVariant.H2" As="h1"` looked like an `h1`. Text you render through `DrylTypo` with one of these variants changes size and color accordingly; `Body` and the heading variants on their own tag look as before.
- `DrylRating` — The glow behind the filled stars no longer turns green while `Thinking`.

### Security
- `DrylMarkdown` — Model-authored Markdown can no longer run script in your app. Two ways through are closed. A link, image or autolink target with a scheme other than `http`, `https`, `mailto` or `tel` (images: `http`, `https`) — `javascript:`, `vbscript:`, `data:` and the rest, in any case, behind character references or with control characters inside — is dropped: a link keeps its text, an image shows its alt text. And attribute blocks such as `{onclick="…"}` or `{style="…"}` are no longer interpreted, so they can no longer put an event handler or an overlay on a rendered element; they now show as plain text. If you render model output with an earlier version, update. Relative links, fragments and `https` images are unchanged; a `{.class}` or `{#id}` block you relied on for styling now renders as text.

## [Agents 0.26.0] — 2026-11-21

### Added
- `DrylAiCommandPalette.Texts` — Translate every word of the palette, as on `DrylCommandPalette`: `<DrylAiCommandPalette Texts="@(CommandPaletteTexts.Default with { Placeholder = "Befehl suchen…", EmptyText = "Keine Treffer" })" />`.
- `DrylAiCommandPalette` — The wrapper now has every parameter of `DrylCommandPalette`: `Items`, `SearchProvider`, `Debounce`, `GroupOrder`, `Fallback`, `OnItemRun`, `Ai`, `Aura`, `AiContent` and `AriaLabel` join the ones it had. You no longer have to switch to the core palette and wire the resolver by hand to use one of them.

### Changed
- This release was opened as 0.25.1 for a dependency update and fixes; the new `DrylAiCommandPalette` parameters make it a minor version.
- `DRYL.Components.Agents` — Minimum `Microsoft.Agents.AI` raised from 1.27.0 to 1.28.0. No API of this package changes; consumers pinned to 1.27.x need to move up with it.
- `DrylVoiceOrb` — An orb without a working session is now the glass sphere alone. Before, it showed an orbiting comet even with no `Run` or an idle one. The aura arrives when the session listens, thinks or speaks, and fades out when it stops instead of vanishing.
- `DrylHandoffTrace` — A lane that completes now plays the same "done" one-shot as a message or a card, and the aura of a lane that fails or is stopped fades out instead of being cut off. A lane that was already done when the trace appears stays calm.
- `DrylAiCommandPalette` — `Placeholder` and `EmptyText` no longer default to German words. Left unset, the palette now shows the same English defaults as `DrylCommandPalette` ("Search commands…", "No results"). If you relied on the German defaults, set them: `<DrylAiCommandPalette Placeholder="Befehl suchen…" EmptyText="Keine Treffer" />`.

### Fixed
- `DrylAiField` — The review chips and the "ready" announcement now appear in the same render. Until now the chips showed up one render early, while the screen-reader live region still read `Texts.Writing`, and the announcement followed a moment later.
- `DrylAgentError`, `DrylAgentUsage` — When you pass a fresh run, the alert and the usage row now slide and fade out. Before, they vanished at once and the exit animation played on an empty element.

## [3.16.0] — 2026-11-02

Motion everywhere: toasts grow from their origin or the bell, spinners turn organic, and tooltips, badges, progress bars, menus, selection controls, trees and expansion panels each gain their own deliberate movement. Agents is unchanged.

### Added
- `ToastOptions.Origin` — The element a toast grows out of, typically the button whose click raised it: the toast starts in that element's shape and place and morphs into its place in the stack. Pass `DrylButton.Element`, or any `ElementReference`: `new ToastOptions { Origin = saveButton.Element }`.
- `ToastOptions.KeepInInbox` — Defaults to `true`. Set it to `false` to keep a toast that came out of the notification bell out of the inbox when it expires.
- `DrylButton.Element` — The rendered `button` element, for use as a toast's `Origin`.
- `DrylBadge.Value` — The label as text, for a badge whose label changes: `<DrylBadge Kind="DrylBadge.BadgeKind.Accent" Value="@openReviews.ToString()" />`. It takes precedence over `ChildContent`, and a change animates: when both values are numbers only the digits that changed roll, up when the number grows and down when it shrinks; otherwise the old word leaves while the new one rises in. The pill's width follows the label. Screen readers get the current value as one string.
- `DrylTooltip.Delay` — How long the pointer or focus has to stay on a trigger before its bubble opens: `<DrylTooltip Text="Bold" Delay="TimeSpan.FromMilliseconds(500)">`. Defaults to `TimeSpan.Zero`, so existing tooltips still open at once. While a bubble is open, or has only just closed, the next trigger skips its delay, so moving along a toolbar waits once and then follows the pointer.

### Changed
- `DrylToastProvider` — Toasts now arrive from where they belong. A toast without an `Origin` comes out of the notification bell of a service-driven `DrylNotifications`: a capsule around its icon leaves the bell, flies to its place and unfolds. With no bell on screen it unfolds from that capsule in place. Neighbours glide into the space a leaving toast frees instead of jumping. All of this runs on the existing motion tokens and falls back to a plain fade under `prefers-reduced-motion`.
- `DrylToastProvider` — **A toast that came out of the bell and expires unread now flies back into the bell and is added to `IDrylNotificationService` as an unread entry**, so it is not lost. Toasts with an `Origin`, toasts closed by the user or by code, and toasts without text never are. If your app shows a `DrylNotifications` bell in service-driven mode and raises toasts without an origin that should not land in the inbox, set `KeepInInbox = false` on them.
- `DrylNotifications` — In service-driven mode the bell carries `data-dryl-inbox`, the marker the toast provider uses to find it.
- `DrylSpinner` — The three variants are redrawn as organic, morphing shapes. `Ring` is now **Liquid**: a torus that turns at constant speed while its outline wobbles and its wall breathes. `Dots` is now **Goo**: three droplets that split from a core and fuse back into it through an SVG goo filter. `Pulse` is now **Bloom**: three translucent membranes that morph around a breathing nucleus. The enum names stay as they are, so no code changes. `Dots` no longer renders as a wide pill but in the same square box as the other variants. If you sized a container around the old capsule, check it. The AI rate cues (slower while `Thinking`, faster while `Streaming`, in between while `Active`) now use one shared tempo per state, so every variant changes speed in the same ratio. `Generated` and `prefers-reduced-motion: reduce` still stop every loop and leave a resting shape.
- `DrylTooltip` — The bubble now opens as a thread: a thin accent line grows out of the trigger, the bubble unfolds from its tip as a pill that settles into a card, and an accent edge draws along the side facing the trigger. While it is open it glides to the next trigger you point at and resizes there instead of closing and reopening. The bubble is slightly larger (12 px text, more padding) and sits a little further from the trigger. The bubble's markup changed: `.tt-portal` now holds `.tt-stem` and `.tt-shape`, and the `from-below` class is replaced by a `data-place` attribute. If your CSS targeted the old bubble, update it. `prefers-reduced-motion: reduce` switches every transition off.
- `DrylBadge` — The badge is no longer static. It grows out of its dot or icon when it appears. A change of `Kind` squishes the pill once and flashes a ring in the new color while fill, border and text glide over. A dot on `Success` beats calmly, on `Warning` quicker and on `Danger` in a double beat; Neutral and Accent dots rest. The label now sits in a `.badge-label` element, so if your CSS or tests expected the text directly inside `.badge`, update them. Badges that other components render, such as the canvas `badge` node, move the same way. `prefers-reduced-motion: reduce` switches all of it off.
- `DrylProgress` — The bar is now a row of glass cells. One gradient runs across all cells, they fill one after another, and the leading cell fills partially, so the value stays exact. Cells that fill spring up once, staggered from the previous leading edge, and a fresh bar fills in from the left. The leading cell breathes while the bar stands still, and the row flashes once at 100 %. `Indeterminate` now rolls a wave of light through the cells. When `Max` is a whole number from 1 to 12, every unit gets its own cell, so `Value="3" Max="5"` lights three of five cells; any other scale uses 20 cells. `Success`, `Warning` and `Danger` now paint a gradient within their hue instead of a flat color. The parameters are unchanged. The fill no longer renders a `width` style, and the `progress-bar` classes are gone. If your CSS or tests targeted them, use `.progress-cell` and its `--f` fill fraction instead. `prefers-reduced-motion: reduce` stops every animation and shows the indeterminate bar as a fully lit row.
- `DrylMenu`, `DrylSelect`, `DrylMultiSelect`, `DrylAutocomplete`, `DrylTimePicker` — The row under the mouse or the keyboard is now marked by the same gliding ink as the active row in `DrylDrawer`: an accent pill with a small glowing bar that springs from row to row, with a soft light that follows the mouse inside it. It starts on the focused or highlighted row without flying in, returns there when the mouse leaves, and turns red on a danger menu item. Each time-picker column has its own ink, without the bar. Rows are now rounded, and the select, multi-select and autocomplete lists are inset by `--sp-1`, so the ink sits inside the list's corners. There is no new parameter. Without JavaScript the rows keep their previous hover fill. If your CSS set a hover background on `.menu-item`, `.select-option`, `.autocomplete-option` or `.time-cell`, it now sits under the ink; the ink lives on the list element's `::before` and `::after`. `prefers-reduced-motion: reduce` moves the ink without a transition.
- `DrylCheckbox`, `DrylToggle`, `DrylRadio` — The selection controls move. The accent fill now springs up from the centre and fades in instead of switching in one frame. The checkbox's check draws itself from left to right and erases when you untick it. The toggle knob stretches as it slides and goes wide and flat while you press it; every control squashes slightly under the pointer. Once the user has changed a control, turning it on sends one short glow pulse; nothing pulses when a page first renders. Keyboard focus now shows a ring on the checkbox and the toggle, and a disabled checkbox or toggle reads dimmed. Checkbox, toggle and radio labels now share one style, 13 px in `--fg-muted`, so radio labels read slightly smaller and quieter than before. The label rows lost their inline styles and carry `.choice` / `.choice-label` instead; if your CSS targeted the old inline look, use these classes. The `.checkbox` input in `DrylTable` and `DrylMultiSelect` gets the new fill and check too. `prefers-reduced-motion: reduce` switches every transition and the pulse off.
- `DrylRadioGroup` — A group that leaves `Ai` at `AiState.None` now shows the state of a surrounding `DrylAiScope`, as promised in 3.15. An explicit `Ai` still wins.
- `DrylExpansion` — A panel now opens along a seam. A thin accent line draws out along the header's lower edge from the point of the click (from the middle when opened from the keyboard), and a soft edge uncovers the body downwards from it. The chevron turns on a spring and glows while the panel is open, and a short light follows the mouse along the header's lower edge. An open panel's border now reads `--accent-line`. The body has `--sp-4` of padding above its content, so an open panel is that much taller. There is no new parameter. `.expansion-header` now clips its overflow, so `HeaderTrailingContent` that draws outside the header without portaling is cut off; DRYL's own floating components portal and are not affected. Without JavaScript the seam starts in the middle and there is no light. A browser without `transition-behavior: allow-discrete` shows the body growing without the soft edge. `prefers-reduced-motion: reduce` switches every transition off and the light with them.
- `DrylTreeView`, `DrylTreeNode` — The tree now unfolds. A folder opens by its height while its children slide out of a thin guide line, one after another, and it closes again just as smoothly. The chevron turns on a spring. The selected row carries the same gliding ink as the active row in `DrylDrawer`, and an accent thread runs to it from the root through every level, so a deep tree shows where the selection sits. When you close a folder around the selection, the ink rests on that folder as an empty frame and comes back when it opens. A soft light follows the mouse across a row. There is no new parameter. Without JavaScript the selected row keeps its previous fill. A closed group no longer carries the `hidden` attribute: it stays in the document inside a `.tree-fold`, without `is-open`, and the chevron's `is-open` class moved from `.tree-toggle` to a new `.tree-chevron` inside it. If your CSS or tests targeted `.tree-group[hidden]` or `.tree-toggle.is-open`, update them. When a folder closes around the focused row, focus now moves to the folder. The keyboard focus ring is stronger, and a disabled node is now dimmed. `prefers-reduced-motion: reduce` switches all of this motion off.

### Fixed
- `DrylToastProvider` — When the oldest of several toasts left, every toast after it was rebuilt and its countdown bar started over, although it still closed on time. Each toast now keeps its element, its bar and its timer.
- `DrylCommandPalette` — A category header no longer stops some Razor compiler versions from building the library: its title is now written as an explicit expression, so `@section` is not read as the `@section` directive.

## [3.15.0] — 2026-10-31

Agents 0.25.0 ships with it. A `DrylAiScope` now reaches the AI state of the components that only took its aura variant, and `DrylAiField` speaks English by default and can be translated.

### Changed
- `DrylStat`, `DrylTable`, `DrylCodeBlock`, `DrylImage`, `DrylTimelineItem`, `DrylAlert`, `DrylEmptyState`, `DrylProgress`, `DrylSkeleton`, `DrylSpinner`, `DrylFileUpload`, `DrylStep` — A component that leaves `Ai` at `AiState.None` now shows the state of a surrounding `DrylAiScope`, as `DrylAiScope` always promised. Until now these components took only the scope's aura variant and stayed dark inside an active scope. An explicit `Ai` still wins, and an inherited move into `Generated` plays the bloom once. If you placed one of them in a scope and relied on it staying plain, give it an explicit `Ai`, or wrap it in a nested `<DrylAiScope State="AiState.None">`, which forces AI off for its region — the same as for `DrylButton` or `DrylCard`.
- `DrylAiScope` — For reference, the components that deliberately keep their own state inside a scope, each with its reason, are `DrylToolCall` and `DrylToolCallGroup` (a call's status is a fact about that call), `DrylCommandPalette` (its `Ai` mounts the AI result panel, which a scope would open empty), `DrylNotifications` and `DrylDialog` (they render at layout root, outside page scopes). Thirteen input-family components without a spec yet — among them `DrylInputNumber`, `DrylDatePicker`, `DrylSlider` — still take only the aura variant and gain the state when their spec is written.

## [Agents 0.25.0] — 2026-10-31

### Added
- `AiFieldTexts` — Every word `DrylAiField` renders or announces of its own, in one record after `CommandPaletteTexts`: the trigger, cancel and send labels, the mini-prompt placeholder, the accept and reject chips, and the five screen-reader announcements (writing, ready, accepted, discarded, failed), which could not be changed at all until now. Pass it through the new `DrylAiField.Texts` parameter and replace only what you translate: `Texts="AiFieldTexts.Default with { Accept = "Übernehmen" }"`.

### Changed
- `DrylAiField` — **The default wording is now English**, like every other default in the library: "Write with AI", "Cancel", "Send", "What should the AI do?", "Accept", "Discard", and English announcements. `TriggerLabel`, `CancelLabel`, `SendLabel`, `PromptPlaceholder`, `AcceptLabel` and `RejectLabel` stay and win over `Texts` when set; their type is now `string?` and their default `null`, so code that assigns them keeps compiling. To keep the previous German wording, pass:

  ```razor
  <DrylAiField Agent="agent" Texts="@(AiFieldTexts.Default with
  {
      Trigger = "Mit AI ausfüllen", Cancel = "Abbrechen", Send = "Senden",
      PromptPlaceholder = "Was soll die AI tun?", Accept = "Übernehmen", Reject = "Verwerfen",
      Writing = "Die AI schreibt …", Ready = "AI-Vorschlag bereit — übernehmen oder verwerfen.",
      Accepted = "Vorschlag übernommen.", Rejected = "Vorschlag verworfen.",
      Failed = "Die AI-Anfrage ist fehlgeschlagen.",
  })">
  ```

## [3.14.0] — 2026-10-31

Agents 0.24.0 ships with it. `AiState.Proposed` reaches the places that were still waiting for a decision without saying so.

### Added
- `IDrylAiOperation.Proposed()` — The handle `IDrylAiActivityService.Begin` returns can now move its key to `AiState.Proposed`, beside `Thinking()`, `Streaming()` and `Generated()`. Resolve it with `Generated()` on accept or by disposing the handle on dismiss. It ships as a default interface implementation that does nothing, so an existing implementation of the interface keeps compiling.

### Changed
- `DrylCommandPalette` — The AI result panel reveals under `AiState.Proposed` as it does under `Generated`, and an accepted proposal (`Proposed` → `Generated`) no longer replays the panel's entrance: the content is already on screen and the palette shell plays the accept wave.

### Fixed
- `DialogOptions.AnimateHandoff`, `DrylTable.AnimateReorder` and `DrylTable.Ai` — The XML documentation said these morphs fall back "in browsers without View Transition support". Since 3.0.0 every morph runs on `IDrylMorph` (FLIP), which needs no browser support of its own; the fallbacks are prerender, a disconnected circuit and `prefers-reduced-motion`, and the docs now say so. The comments in the library that still described morphs as view transitions are rewritten to match.

## [Agents 0.24.0] — 2026-10-31

### Changed
- `DrylAiField` — A finished suggestion now rests at `AiState.Proposed` while it waits for the user, instead of `Generated`: the wrapped input shows the calm, still aurora edge and tells assistive technology that a decision is pending. Accepting moves it to `Generated`, so the accept wave and the bloom play when the user takes the suggestion rather than before; rejecting takes the aura out as before. A consumer that styled the review state through `.ai-generated` now finds `.ai-proposed` there.
- `DRYL.Components.Agents` — Minimum `Microsoft.Agents.AI` raised from 1.25.0 to 1.27.0. No API of this package changes; consumers pinned to 1.25.x need to move up with it.

## [3.13.0] — 2026-10-31

A visual refresh across the library.

### Changed
- `DrylStepper` — The stepper now shows progress as it moves. Horizontally, one glowing gradient ring glides to the active step instead of the ring jumping from circle to circle, and the connectors behind the active step fill with the accent gradient, one after another on a jump over several steps. The body leaves the way the user came from while the next one arrives from the direction of travel, so a step's body now also animates out. Vertically, the body unfolds directly under its own header with the rail running beside it, instead of below the whole track. Pending indicators use a solid hairline instead of a dashed border. The public API is unchanged; a completed step's connector stays `--success`.
- `DrylAlert` — Alerts are alive. Two soft glows in the kind's tone drift behind the content, calmest for `Info`, `Success` and `Ai`, faster and brighter for `Warning` and `Danger`; the border carries a hint of the same tone. On mount a band of light sweeps from the icon across the alert and the icon chip springs in. Dismissing no longer just fades: the alert shrinks, blurs and fades where it stands, then the space it held closes so the content below glides up. This exit plays in every configuration, without a `DrylPresence` around the alert; with an `OnDismiss` handler the callback is now raised once the exit has played, and a host that keeps the alert gets it back. The self-dismissing configuration no longer wraps the alert in a `DrylPresence` element. Under `prefers-reduced-motion` the glows stand still and arrival and exit are skipped.
- `DrylDrawer` / `DrylNavLink` / `DrylNavGroup` — The sidebar moves. The active row's highlight is now one shared glass pill that glides with a spring to the next page's row instead of jumping, follows a group as it opens or closes above it, fades out while its own group is closed and shrinks to the icon square on the collapsed rail. The glowing accent edge now sits inside the row; it used to hang outside and was clipped away by the scrolling content region. The active row's icon takes the accent colour, a soft accent light follows the mouse across a hovered row, and the scrolling region fades into the header and footer instead of being cut. When prefix matching leaves a parent route active beside its child, the pill marks the longer route. The public API is unchanged; a `DrylNavLink` outside a `DrylDrawer` keeps the static active look. Under `prefers-reduced-motion` the pill moves without travel and the hover light is off.
- `DrylPopover` — The panel flows out of its trigger. It now opens from the trigger's exact shape and corner radius and grows with a spring to its own size, the content fading in on the way, while the trigger gives a short squeeze; closing runs the same path back into the trigger in 240 ms instead of fading. Every component built on the popover moves the same way: `DrylMenu`, `DrylSelect`, `DrylMultiSelect`, `DrylAutocomplete`, `DrylDatePicker`, `DrylTimePicker`, `DrylCitation`, `DrylNotifications`, `DrylCanvasWorkspace`'s version history and the agents package's `DrylAiField`. A consumer's own glass surface (`Surface="false"`) keeps its frost throughout, content rendered while the panel is open (a filter, the next month) does not replay the entrance, and the drop shadow arrives once the morph has settled. The public API is unchanged. Under `prefers-reduced-motion` the panel opens and closes without animation.

### Added
- `dryl.motion.navGlide(drawer)` / `dryl.motion.disposeNavGlide(drawer)` (JS) — The sidebar glide and hover light behind `DrylDrawer`.
- `dryl.motion.collapse(el)` / `dryl.motion.restore(el)` (JS) — A two-beat exit for an in-flow element: shrink, blur and fade in place, then close its height and the gap of a flex or grid parent, so neighbours glide instead of jumping. `restore` plays it backwards. Uses `--dur-choreo` and `--ease-in-out`; reduced motion settles at once.

## [3.12.3] — 2026-10-30

### Fixed
- `IDrylMorph` — On Blazor Server, the destination of a morph no longer flashes at its final size before it moves. This affects `DrylMorph`, `DrylRouteTransition`, the dialog handoff, `DrylTable` with `AnimateReorder` and the canvas. The engine played a round trip after the render, so the browser had already painted the new state once; it now arms the browser (`dryl.morph.arm`), which plays from inside the render that brings the target in. Its own play after the render remains as the fallback for a render that inserts no target. `dryl.morph.arm` also takes `null` as its root, meaning the whole document, and no longer drops its capture after two seconds — it only stops watching, so a slow navigation still morphs.
- `DrylCanvas` — Expanding to fullscreen no longer flashes the full-size canvas for a frame and no longer jumps halfway through when it enters the top layer. `dryl.morph.arm` now also plays when a captured target only changes its `class`, and promotes a target that has just been given `popover` into the top layer before it measures.
- `DrylCanvas` — The expanded canvas is opaque. It kept the translucent in-flow glass, so the whole page showed through it in fullscreen; it now sits on `--bg-2` without `backdrop-filter`.

## [3.12.2] — 2026-10-30

Agents 0.23.2 ships with it.

### Fixed
- `DrylTooltip` — No bubble opens for a trigger inside a morph target that is still moving. A trigger that slides under a cursor that stood still was not hovered, and its rect is the stretched FLIP geometry: a collapsing `DrylCanvasDock` popped its button's tooltip above the middle of the old panel. The next pointer movement after the morph shows the bubble as usual.

### Added
- `dryl.morph.arm(root, durationMs, enterMs)` (JS) — Captures now and plays from inside the render that changes `root`, before the browser paints it. On Blazor Server, `IDrylMorph` plays a round trip after the render, so the new state can show for a frame at its final size before the morph puts it back. `IDrylMorph` is unchanged.

## [Agents 0.23.2] — 2026-10-30

Requires core 3.12.2.

### Fixed
- `DrylCanvasDock` (Agents 0.23.2) — Collapsing the dock no longer throws the button across the screen. The panel and the collapsed button were two `DrylPresence`s cross-fading in the same box, so for the length of the panel's exit the button sat at the top-left of the 420px card and then jumped into the corner. The two are now one morph target: the panel shrinks into the button, and the button grows back into the panel, through the depth-glass blur on the shared morph curve. A host that sets `Collapsed` gets the same movement. The morph plays from inside the render (`dryl.morph.arm`), so the expanded panel no longer flashes at full size before it grows out of the button. `CollapsedChanged` still fires with the flip, and a voice session started from the collapsed button still starts at once. Instant under reduced motion.

## [3.12.1] — 2026-10-29

Documentation only — no code changes. Agents 0.23.1 ships the same readme section.

### Added
- `PACKAGE.md` (both packages) — A "Using DRYL with AI coding agents" section. DRYL now runs a read-only MCP server at `https://components.dryl.dev/mcp` that gives Claude Code, Codex, GitHub Copilot and Cursor the real API — `search_components`, `get_component` (parameters, enum members with their qualified names, an example), `get_tokens` (the CSS variables with dark and light values) and `validate_markup` (checks `<Dryl…>` markup against the real API and suggests fixes). The section gives the install line for each client, links `llms.txt` / `llms-full.txt`, and carries a copy-ready `AGENTS.md` / `CLAUDE.md` rules snippet.

### Fixed
- `PACKAGE.md`, `README.md` — The quick start wrote `Variant="ButtonVariant.Primary"`, which does not compile in consumer code: `ButtonVariant` is nested in `DrylButton`. It now reads `Variant="DrylButton.ButtonVariant.Primary"`.
- `PACKAGE.md`, `README.md` — The AI mode table listed five states; it now includes `AiState.Proposed`.

## [3.12.0] — 2026-10-19

### Added
- `DrylCommandPalette` — A host can now make it the one field that finds anything in its application. New `Fallback` (`Func<string, CommandItem?>`) keeps one entry present for every non-blank query — "Ask the assistant: …", "Search the web", "Create '…'": it sits last while other rows match and moves first, focused, when none does, and follows the query as it is typed. New `OnItemRun` (`EventCallback<CommandItem>`) fires for every provider item, static item and fallback that runs, before its navigation or action; the palette stores nothing, so return your own recent items as the result of the empty query. New `GroupOrder` of the new enum `CommandGroupOrder` (`Alphabetical`, the default and the previous behaviour, or `AsProvided`). New `Debounce` (default 250 ms, as before); the empty query is no longer debounced, so the start state appears at once. New `Texts` of the new record `CommandPaletteTexts` translates every word of the palette's own chrome — placeholder, accessible name, empty text, the loading label, back, run, thinking, the AI result panel, the destructive-command confirmation and the footer hints.
- `CommandItem` — New `Id`, the item's identity across searches, and `Meta`, a short muted fact at the trailing end of the row ("12 in stock").
- `DrylCommandPalette` — Tab / Shift+Tab in the search field jump to the first row of the next / previous group, wrapping. Groups with a header are `role="group"` named by their header. A footer shows the key hints (hidden on narrow screens).
- Specs for `DrylCommandPalette` (split, four stories) and `DrylCommand` under `specs/E10 Navigation/`.

### Changed
- `DrylCommandPalette` — Nothing pops any more. The overlay mounts through `DrylPresence`: the backdrop fades and the panel scales in and out, and closing plays the exit before the overlay leaves the DOM. Rows are keyed by `CommandItem.Id` (an item without one by its category and label): a row that survives a keystroke keeps its element, a new row grows in, a dropped row collapses out in place, and the list changes height with them instead of snapping. The first rows after opening arrive staggered. The first load shows a skeleton in the shape of result rows instead of a spinner; a later query keeps the previous rows visible, quieted, until the new ones arrive. All of it is instant under reduced motion.
- `DrylCommandPalette` — `EmptyText` defaults to English ("No results") instead of "Keine Treffer", so the component has one default language. `Placeholder`, `EmptyText` and `AriaLabel` are now nullable and default to `null`; when set they still win over `Texts`, so a host that set them sees no change.
- `DrylCommandPalette` — The panel sits towards the top of the viewport instead of in its centre, so a phone's keyboard does not cover the results, and keeps a wider gutter on narrow screens. ↑ / ↓ no longer move the caret of the search field.

## [3.11.0] — 2026-10-19

### Added
- `DrylIcon` — Thirty new icons in the same line style, for what an app built on DRYL kept standing in for with a near miss (a globe for a map, a crown for dues, a database for a fuel tank, a star for "pinned"): `Send`, `Crosshair`, `Swords`, `Shield`, `Coins`, `HandCoins`, `BookOpen`, `BookAudio`, `GraduationCap`, `ClipboardCheck`, `CalendarClock`, `CalendarPlus`, `Brain`, `MessageSquare`, `Heading`, `Pin`, `Briefcase`, `Warehouse`, `Factory`, `Workflow`, `Merge`, `Calculator`, `Repeat`, `ChefHat`, `Fuel`, `FlaskConical`, `Gem`, `Pickaxe`, `Radio` and `DoorOpen` (lucide `send`, `crosshair`, `swords`, `shield`, `coins`, `hand-coins`, `book-open`, `book-audio`, `graduation-cap`, `clipboard-check`, `calendar-clock`, `calendar-plus`, `brain`, `message-square`, `heading`, `pin`, `briefcase`, `warehouse`, `factory`, `workflow`, `merge`, `calculator`, `repeat`, `chef-hat`, `fuel`, `flask-conical`, `gem`, `pickaxe`, `radio`, `door-open`). `Send` was asked for before it existed and rendered blank.

## [3.10.1] — 2026-10-17

### Fixed
- `DrylReveal` — A wrapper taller than viewport / `Threshold` never revealed: the observer waited for 15 % of the element to be visible, which a long grid on a phone never reaches, so its content stayed invisible however far you scrolled (and on a wide screen only appeared deep into the list). A wrapper now also counts as in view once it fills `Threshold` of the viewport.
- `DrylReveal` with `Stagger` — Each direct child is now watched on its own and comes in as it scrolls into view, delayed by its place among the children arriving together (at most ten steps) instead of by its index in the whole list, where the fortieth tile waited 2.4 s. Children added after the first render are watched too. A shown child carries `data-revealed`; the wrapper no longer gets `is-revealed` in this mode, except under reduced motion, where everything still shows at once.

## [3.10.0] — 2026-10-17

### Added
- `DrylCanvas` — New `CanvasTexts.TypeName` names an element type for humans (default: "Line chart" for `lineChart`, "Element" for a missing type). It names an element that has no title, label or text of its own — in its accessible name, the selection announcement, the `CanvasEdit.Label` and `CanvasSelection.Label` — so a translated canvas no longer falls back to English there. `DrylCanvas` hands it to its `Selection`, so the prompt dock's context chip and the prompt to the model carry the translated name as well; `CanvasSelection.Type` still carries the catalog id. Map the types you translate and fall back to the default for the rest: `TypeName = t => t == "lineChart" ? "Liniendiagramm" : CanvasTexts.Default.TypeName(t)`. A blank result falls back to the default name. New overload `CanvasLabel.For(CanvasNode, Func<string?, string>)`; `CanvasLabel.For(CanvasNode)` is unchanged.
- `DrylCanvasWorkspace` — New `Texts` (`CanvasTexts`) translates the workspace's chrome, which was fixed English until now: the undo, redo and version history buttons, the "Close …" label of a view chip, the history announcements and the generated "Version n" label. `CanvasTexts` gains `Undo`, `Redo`, `VersionHistory`, `Undone`, `Redone`, `Restored`, `CloseView` and `VersionLabel`, each defaulting to the previous wording. The workspace hands its `Texts` to the `DrylCanvas` it renders without a `View` slot, which until now could not be translated at all.

### Changed
- `DrylCanvas` — A selectable element's accessible name, the selection announcement and the "waiting for …" caption now read the type name instead of the raw catalog id: "Revenue, Stat" and "waiting for Line chart…" instead of "Revenue, stat" and "waiting for lineChart…". A screen reader no longer spells out an identifier. `CanvasTexts.Selected` and `CanvasTexts.WaitingFor` receive the type name in their `type` argument; a host that matched on the raw id there should match in `TypeName` instead.

## [3.9.0] — 2026-10-17

### Added
- `DrylCanvas` — New `Texts` of the new record `CanvasTexts` translates the canvas's own chrome in one place: the expand and refresh buttons, the node toolbar (prompt, pin / unpin, duplicate, remove, reorder), the pinned state in an element's accessible name, the "waiting for …" caption, the "Required" hint, the "Not up to date" marker, the row-limit note, the data grid's accessible name, every selection and command announcement in the `aria-live` region, the `CanvasEdit.Label` of a direct manipulation, the "Source … is unavailable." and "Action … failed." errors, the message shown when a confirmation is required but no dialog service is registered, and the confirmation dialog's title (for an unlabelled button) and its Cancel button, which until now always read "Cancel". `CanvasDataBinder` and `CanvasActionRunner` gain a matching `Texts` property, which `DrylCanvas` keeps in step. Every member defaults to the English text the canvas used before, so nothing changes until you pass one; replace only what you translate with `CanvasTexts.Default with { Expand = "Vergrößern" }`. Texts with a placeholder (an element's label, a node type, a position) are `Func<…, string>`. The artifact's own content is authored by the spec and is not covered.
- `DrylAiCanvas` (Agents 0.23.0) — New `Texts`, forwarded to the inner `DrylCanvas`.
- `DrylAiStream` — New `Paused` for a stream that is open while nobody writes into it. While it is `true`, `Thinking` and `Streaming` read as `AiState.None` — in the context and under `Key` alike — and the text stays and keeps accumulating; setting it back restores the live state without restarting the run. A stream that ends while paused still reaches `Generated` and `SettleTo`. This replaces the 3.8.0 workaround for a run awaiting a tool approval: bind `Paused="@(_run.State == AiState.Proposed)"` instead of rewriting `context.State`, which also stops a `DrylAiScope` keyed to the stream from reading as working.
- `DrylToolCall` — New `Running` for an accepted call that still executes. With `Ai` at `AiState.Generated` the status pill reads "Running" and its indicator runs, while the card itself stays `Generated`, so the accept wave plays once and is not replayed; clear it when the result is in and the pill reads "Done".
- `DrylToolInvocation` (Agents 0.23.0) — New derived `Running`: the call is neither pending nor declined and neither `Result` nor `Error` is in.

### Changed
- `DrylAgentToolCalls` (Agents 0.23.0) — An approved call no longer reads "Done" before its tool has run. From the moment the run resumes (once no call is pending) until its result or error arrives, its card sets `Running`, so the pill reads "Running"; the group then reads as running and names it, and `ActiveOnly` keeps it on screen. An approved call whose siblings still await a decision has not run yet and keeps reading "Done" until the run resumes.

## [3.8.0] — 2026-10-17

### Added
- `DrylToolCall` — A call can now be approved or denied on the card. With `Ai` at `AiState.Proposed`, new `OnApprove` and `OnDeny` callbacks each render a button in a row under the head, visible while the body is collapsed; a button whose callback is unbound is not rendered, so `Proposed` without callbacks stays the resting look alone. The card decides nothing itself: move `Ai` to `AiState.Generated` to accept (the accept wave starts at the button) or to `AiState.None` to dismiss. The buttons fade in and out, read `ApproveLabel` / `DenyLabel` (defaults "Approve" / "Deny") and are named "Approve {ToolName}" / "Deny {ToolName}" for assistive tech; after a decision focus moves to the head row (best effort — a host that removes the card in its callback does not crash the circuit). Entering `Proposed` with a callback bound opens the body once, so the arguments of the call are on screen; a second click while the pair fades out sends no second decision. New `Declined`: with `Ai` at `AiState.None` the status pill reads "Declined" and the tool name recedes, without a danger alert — denying is a decision, not a failure.
- `DrylToolCallGroup` — Calls awaiting a human. With `Ai` at `AiState.Proposed` the summary reads "N awaiting approval" from the new `PendingCount` and the status pill "Awaiting approval", and the group opens by itself once per entry into `Proposed` (a user who closes it keeps it closed), so nobody approves a call whose arguments they have not seen. From two pending calls on, new `OnApproveAll` / `OnDenyAll` callbacks render "Approve all" / "Deny all" under the head (`ApproveAllLabel` / `DenyAllLabel`); a bulk approval's wave starts at the centre of each card. Focus returns to the head row after a bulk decision, and a second bulk click while the buttons fade out sends nothing.
- `DrylAgentRunner` (Agents 0.22.0) — Tool approval from the framework now works. A tool wrapped in `ApprovalRequiredAIFunction` makes the agent emit a `ToolApprovalRequestContent` instead of running the tool; until now the runner dropped that request and the run ended as if it had finished. `Start` now turns each request into a tool call that waits for a human, rests the run at `AiState.Proposed` instead of `AiState.Generated` while any call is pending, and — once the last pending call has a decision — answers the agent on the same `AgentSession`, streaming the continuation into the same run (text, tool calls, usage). A continuation that asks again returns to `Proposed`. While calls wait, a `DrylAiScope` keyed to the run's `aiKey` is cleared rather than set to `Proposed`: nothing is working, and the components inheriting the scope carry no accept action. Bind `run.State` only to surfaces that do; a card around the whole run is better left at `AiState.None` while the run is `Proposed`. Cancelling the run or disposing it while calls wait declines them and settles the run at `AiState.None` without an error; an approved call whose result never arrived because the run was cancelled or failed gains an `Error`, so it does not stay on "Done". `DrylAgentRun.TextStream` stays open while the run waits, so a `DrylAiStream` bound to it keeps reading as `Streaming`; bind the surface's `Ai` to `AiState.None` while `run.State` is `AiState.Proposed`. `Generate`, `Build`, `StartSequential` and `StartConcurrent` ignore approval requests as before.
- `DrylRunBase` (Agents 0.22.0) — New `PendingApprovals`, `Approve(callId)` and `Deny(callId)`; both methods return `false` for an id that is not pending. A denied call reaches the model as the framework's failed function result.
- `DrylToolInvocation` (Agents 0.22.0) — New `Approval` of the new enum `DrylToolApproval` (`None`, `Pending`, `Approved`, `Declined`). `State` maps a pending call to `AiState.Proposed`, an approved one straight to `AiState.Generated` (so its card plays the accept wave, and stays there while the tool runs) and a declined one to `AiState.None`.
- `DrylAgentRunner.Replay` (Agents 0.22.0) — New overload with a `resume` function that receives the approval responses and returns the continuation, for replays, demos and tests that include approvals.
- `DrylAgentToolCalls` (Agents 0.22.0) — Wires approval in: a pending call's card shows Approve / Deny bound to the run, the group reads "N awaiting approval", opens by itself and offers "Approve all" / "Deny all" from two pending calls on, and a declined card reads "Declined". The group is at `AiState.Proposed` while calls wait and nothing runs. `ActiveOnly` now also shows calls awaiting approval. New `ApproveLabel`, `DenyLabel`, `ApproveAllLabel` and `DenyAllLabel` localise the buttons.

### Fixed
- `DrylAgentRunner` (Agents 0.22.0) — The JSON shown on tool-call cards keeps non-ASCII characters as written: arguments and results read "Müller" instead of "M\u00fcller". Display only; the JSON the runner uses for schemas and structured output is unchanged.

## [3.7.0] — 2026-10-17

### Added
- `AiState.Proposed` — a sixth AI state, and the first that rests: the AI is done and a human now has to accept or dismiss what it produced. The surface shows the aurora edge frozen mid-drift, with no comet, no halo and nothing looping, so a screen full of proposals stays still. It stays until the host changes the state — accept → `AiState.Generated`, dismiss → `AiState.None`; the library never ends it and offers no accept/dismiss API of its own. Set it only where such an action exists. Appended after `Generated`, so the underlying values of the older members are unchanged; an exhaustive `switch` over `AiState` now warns about the new case.
- The accept wave — `AiState.Generated` entered straight from `AiState.Proposed` sends a wave of AI light across the surface from where the human clicked (or from the focused element after `Enter`/`Space`, otherwise from the centre), flares the edge as it lands, then plays the usual completion wash. The surface does not replay the entrance lift, since it is already on screen. Positioned by `dryl.js` at input time; no interop call. Under reduced motion it goes straight to the calm `Generated`.
- `AuraLifecycle.FromProposed` — true while `Generated` was entered directly from `Proposed`; `AiAuraCss.Append` emits `ai-proposed` and `ai-from-proposed`.
- A surface in `AiState.Proposed` carries the visually hidden description "AI suggestion, awaiting your decision", read when a screen reader reaches it and deliberately not a live region.
- `DrylImage` — shows `AiState.Proposed` and the accept wave; an accepted image skips its scale-in reveal (it is already on screen), and the image is not a live region while it is a proposal.
- `DrylNotifications` rows and `DrylTabs` tabs show `AiState.Proposed` (the row's frozen edge, the tab's still gradient ring) with the screen-reader description; they have no aura lifecycle, so no accept wave.
- `DrylToolCall` — the status pill reads "Awaiting approval" under `AiState.Proposed`.
- `DrylSpinner`, `DrylSkeleton`, `DrylProgress` — render `AiState.Proposed` exactly like `AiState.None`: they report work in progress or stand in for content that has not arrived, so nothing on them waits for a decision.
- `DrylAiIndicator` — `State="AiState.Proposed"` reads "Proposed" and rests (no pulse, no shimmer). It is the route for announcing proposals: pass your own text, e.g. "7 suggestions", as `ChildContent`.

### Changed
- `DrylCard` and `DrylMarkdown` now compose the shared aura (`AiAuraCss` + `DrylAuraElements`) instead of writing its markup out by hand. The rendered markup for the existing states is unchanged; they gain `AiState.Proposed` and the accept wave with it.

## [Agents 0.21.1] — 2026-10-16

Agents-only release; the core package stays at 3.6.0.

### Changed
- `DRYL.Components.Agents` (Agents 0.21.1) — Minimum `Microsoft.Agents.AI` raised from 1.24.0 to 1.25.0. No API of this package changes; consumers pinned to 1.24.x need to move up with it.

## [3.6.0] — 2026-10-16

### Added
- `DrylCalendar` — Stage two, the types: the enums `CalendarChangeKind` (`Create` / `Move` / `Resize`) and `CalendarConflictKind` (`Overlap` / `Absence` / `OutsideWorkingHours`), the records `CalendarChangeRequest` (`Kind`, `Original`, `Proposed`, `Conflicts`) and `CalendarConflict` (`Kind`, `PersonId`, `EventId`), `CalendarEvent.ReadOnly`, and the `CalendarLabels` texts `NewEvent`, `EditHint`, `CreateHint`, `Requested`, `Cancelled`, `NotApplied`, `ConflictOverlap`, `ConflictAbsence` and `ConflictOutsideWorkingHours`.
- `DrylCalendar` — Stage two, editing (`Editable`, default `false`): every completed create, move or resize raises `OnEventChangeRequested` once with a `CalendarChangeRequest`; the calendar changes no data. While the handler's task runs, the event is drawn where the change put it and marked busy; afterwards `Events` alone decides — a change the host applied stays, one it did not glides back (a created one exits) and is announced. A change that ends where it started, or leaves the visible range or the time grid, raises nothing. `CalendarEvent.ReadOnly` locks one event. Resize handles show on hover and focus. A faulted handler counts as not applied and its exception reaches the renderer.
- `DrylCalendar` — Conflicts, while `Editable` is set: two timed events of one person overlapping, an event in an absence, an event outside the person's working spans. Every event concerned carries a small `--warning` mark with a tooltip, its accessible name ends with the conflicts, and a request carries those of its proposal. A conflict warns and never blocks.
- `DrylCalendar` — Keyboard editing: with `Editable` set, the time grid and the month view take the grid role with one focusable cell — arrows move it by slot, day and week, `ArrowUp` from the first slot enters the all-day row, `Home` and `End` cross the row. `Enter` on a cell starts a create, `Shift` and arrows size it, `Enter` requests it. An arrow key on a focused event starts a move — by slot, by day, by week in the month view, or to the next person column — and `Shift` and arrows resize its end; a preview shows the change while the event stays focused in its place, `Enter` requests it once, `Escape` or leaving cancels. Every step, the request, a cancel and a refusal are announced through a visually hidden live region, conflicts included; `EditHint` and `CreateHint` describe what can be done.
- `DrylCalendar` — Pointer and touch editing: drag an event to move it — across days in the week, by day in the month view, across person columns to reassign it — pull its edge to resize it, and press or drag on an empty part of the grid to create one. The gesture runs in the browser and is reported once: a preview follows the pointer slot by slot and day by day, lifted with `--shadow-md`, while the event stays faded in its place; the conflict mark follows the preview, on it and on every event it would collide with; the grid scrolls at its edges; `Escape` cancels. A press released inside its slot is a click. On touch an event is grabbed by holding it for `--dur-slow`, so a swipe keeps scrolling. The narrow week view does not change the day, and the narrow month view stays a picker.

## [3.5.1] — 2026-10-16

### Fixed
- `DrylTable` — The chevron of a detail row's expand control keeps its size. It is an SVG inside a flex button, and in a narrow expand column the button squeezed it down to a dot; the SVG is now `flex: none`.

## [3.5.0] — 2026-10-12

### Added
- `DrylCalendar` — New scheduling calendar, stage one (show): day, week and month views of the events the host supplies. `View` and `Date` are two-way bound and also work unbound; `OnRangeChanged` reports the visible range once after the first render and whenever it changes, so the host can load what belongs in it. The toolbar (`ShowToolbar`, `ToolbarContent`) carries previous / today / next, a title and the view switch. The time grid is set by `DayStart`, `DayEnd` and `SlotMinutes` and scrolls inside `Height` under sticky day headers; today is marked and a current-time line follows `Now`, or the server's clock when `Now` is `null`. `FirstDayOfWeek` and `Culture` drive week start and all date and time formatting, `Labels` (`CalendarLabels`) every other text. `Loading` marks the calendar busy without emptying it.
- `DrylCalendar` — Events: `Events` are placed by start and sized by duration in the day and week views, side by side where they overlap; an event crossing midnight is one segment per day, and one lasting a day or longer joins the all-day row, where bars stack in lanes. The month view draws single-day events as lines and all-day or multi-day events as bars that continue across week rows, with a `+n more` control that opens the day. An event shows its title, times, the avatars of its `People` and a recurring mark for a `SeriesId`; `EventTemplate` replaces that content while box, position and colour stay the calendar's. Colour is one of six slots (`CalendarColor`) drawn from the chart palette, as a tint and an edge. Every event is a button; `OnEventClick` fires with the same `CalendarEvent` from every segment.
- `DrylCalendar` — People and availability: a legend of `People` (`ShowLegend`) whose entries are toggles; `HiddenPersonIds` is two-way bound and also works unbound, and hiding a person never recolours the others. An event with at least one shown person stays, an unassigned event always does. `PersonLayout="Columns"` gives every shown person a column beside one time axis in the day view, with a leading column for unassigned events when the day has any; `PersonTemplate` replaces avatar and name in the legend and the column headers. `Availability` draws working hours and absences as muted areas behind the events — per person in their column, and overlaid only where every shown person is unavailable; an absence shows its `Label`, and one covering the whole day is named in the person's all-day row. Availability is information only.
- `DrylCalendar` — Motion, narrow layouts and accessibility: a navigation moves the new grid in from the side the user moved towards and a view change fades it in; an event that joins or leaves `Events`, or whose person is hidden or shown, enters and exits through `DrylPresence`; all of it is off under `prefers-reduced-motion`. Below `CollapseBelow` (default `Breakpoint.Md`, measured on the calendar's own width, `null` to switch off) the week view becomes a strip of its seven days above the one column of `Date`, the month view shows a mark per day with events and lists the selected day's events below the grid, and person columns keep a minimum width and scroll sideways beside a fixed time axis. The tab order runs toolbar, legend, grid; every event's accessible name states its title, day, times, people and whether it recurs. `InitialScrollTime` (default 07:00) is scrolled into view once when the time grid is first shown.
- `DrylCalendar` — Its types: the enums `CalendarView` (`Week` / `Day` / `Month`), `CalendarPersonLayout` (`Overlay` / `Columns`), `CalendarColor` (`Auto`, `Slot1`–`Slot6`, the six chart colours) and `CalendarAvailabilityKind` (`Working` / `Absent`), and the records `CalendarEvent`, `CalendarPerson`, `CalendarAvailability`, `CalendarRange` and `CalendarLabels`. The records use `init` properties and no positional constructor, so later stages can add members without breaking a host.

## [Agents 0.21.0] — 2026-10-12

Agents-only release; the core package stays at 3.4.0.

### Added
- `DrylVoiceOptions` (Agents 0.21.0) — New opt-in `ElevenLabs` transport: set a `DrylElevenLabsOptions` (`ApiKey`, `AgentId`, optional `VoiceId`, `FirstMessage`, `BaseUrl`) and the same `DrylVoiceRun`, `DrylCanvasDock` and orb talk to an ElevenLabs agent instead of an OpenAI model. The server exchanges the key for a WebRTC conversation token; only the token reaches the browser. `Instructions`, `Language` and the voice are sent as session overrides, and earlier turns are appended to the prompt. Every function in `Tools` answers the agent's client tool of the same name on the circuit, with the usual tool trace. Mute, idle timeout and maximum duration work as in the OpenAI transports. `IsConfigured` reads the ElevenLabs key and agent when the transport is set. Realtime and Live are unchanged.
- `DrylVoiceOptions` (Agents 0.21.0) — New `ToElevenLabsOverrides(history)` builds the session overrides; the history is bounded to the most recent 6,000 characters.
- `DrylVoiceRun` (Agents 0.21.0) — New `ConversationId`: the ElevenLabs conversation id, kept after the session ends so the host can fetch its duration and cost.
- `DrylVoiceRun` (Agents 0.21.0) — On the ElevenLabs transport, the agent's lines arrive in `Transcript` without the audio tags an expressive voice performs (`[laughs]`, `[nachdenklich]`). Only brackets holding words count, so a spoken `[49]` stays. A line that was only a tag is dropped. The new static `WithoutAudioTags(text)` does the same for hosts. User lines and the OpenAI transports are unchanged.

### Changed
- `DRYL.Components.Agents` (Agents 0.21.0) — The ElevenLabs transport loads the official `@elevenlabs/client` SDK (MIT) in the browser from a version-pinned jsDelivr URL, and only when `DrylVoiceOptions.ElevenLabs` is set. Point `DrylElevenLabsOptions.ClientScriptUrl` at a copy on your own origin to avoid the CDN. Hosts that do not use the transport load nothing new.
- `DRYL.Components.Agents` (Agents 0.21.0) — Minimum `Microsoft.Agents.AI` raised from 1.23.0 to 1.24.0. No API of this package changes; consumers pinned to 1.23.x need to move up with it.

## [3.4.0] — 2026-10-06

### Added
- `DrylIcon` — Seven new icons in the same line style for playback, screens and audio: `Play`, `Pause`, `Square` (stop), `Monitor`, `AudioLines`, `Ear` and `EarOff` (lucide `play`, `pause`, `square`, `monitor`, `audio-lines`, `ear`, `ear-off`).

## [3.3.1] — 2026-10-02

### Fixed
- `DrylTabs` — The tab strip keeps its height inside a height-constrained `.tabs-root`. Because the strip scrolls sideways (`overflow-x: auto`), its automatic minimum height was 0, so a tall panel squeezed it down to the ink line. The strip is now `flex: none`; only the panel gives way.
- `DrylSegmentedControl` — The selection indicator now lines up with the selected segment in a track narrower than its widest labels. The grid columns were `1fr` (`minmax(auto, 1fr)`), so long labels kept their width and the columns stopped being equal, while the indicator assumes equal columns. Columns are now `minmax(0, 1fr)`; a squeezed label runs into the segment's padding and is clipped only at the segment edge.

## [3.3.0] — 2026-09-27

### Added
- `DrylIcon` — Four new icons in the same line style: `Phone`, `Car`, `Fingerprint` and `Crown`.
- `DrylCopyButton` — New action: copies `Text` to the clipboard through the existing `dryl.clipboard.copy` helper and confirms it. On success the `Copy` glyph crossfades to `Check` (a visible `Label` to `CopiedLabel`) and `OnCopied` fires; a refused copy shows `Alert` and `FailedLabel`. The result is announced through a polite live region, so the button's name stays stable, and the button returns to rest after two seconds. Icon-only by default, named by `AriaLabel` (fallback "Copy") and wrapped in a `DrylTooltip`; `Variant`/`Size` reuse `DrylButton`'s enums, defaulting to `Ghost`/`Small`.
- `DrylAutocomplete` — Entries can be created from the field: with the new `OnCreate` (`Func<string, Task<TItem?>>`) set, a query no item matches exactly ends the list with a create option (plus glyph, `CreateLabel`, default `Create "{query}"`). Enter or Tab without a highlight, and a press outside the field, commit the typed query — the exact match is picked, otherwise the item is created and bound — so typed text is no longer lost. Without `OnCreate` nothing changes.
- `DrylAutocomplete` — New `EmptyText` and `LoadingText` localise the list's status texts. The defaults are the previous English texts.

### Fixed
- `DrylAutocomplete` — The keyboard highlight is now drawn: the highlighted option carries `.is-highlighted`, which was never applied, so arrow navigation moved an invisible cursor.
- `DrylAutocomplete` — Search results from the background filter are applied on the renderer's dispatcher instead of being written from a thread-pool thread.

## [3.2.0] — 2026-09-27

### Added
- `DrylIcon` — New `MicrophoneOff` icon, the crossed-out counterpart of `Microphone`.
- `DrylVoiceRun` (Agents 0.20.0) — The user's microphone can be muted without ending the session: new `IsMuted` and `SetMutedAsync(bool)`. Muting disables the outgoing track, so the connection stays up, the model keeps talking and hears silence, and unmuting needs no renegotiation or new permission prompt. A mute set while the session is still connecting lands on the microphone as soon as it is acquired. Every session starts unmuted, and the end of a session resets it.
- `DrylCanvasDock` (Agents 0.20.0) — The voice takeover has a mute toggle left of the stop button. While muted it shows `MicrophoneOff` and reports `aria-pressed`, the status line reads "Muted" instead of "Listening…" (thinking and speaking still show), and the orb's aura steps back while its core keeps answering the model's voice. New `VoiceMuteLabel`, `VoiceUnmuteLabel` and `VoiceMutedText` localise the toggle and the status line.

## [3.1.0] — 2026-09-23

### Added
- `DrylIcon` — Seven new icons in the same line style: `Map`, `MapPin`, `Route`, `Navigation`, `Paperclip`, `FileText` and `UploadCloud`.
- `DrylFileUpload` — New `Title`, `SubText` and `RemoveLabel` parameters, so the drop zone's headline, its hint line and the remove buttons' accessible names can be localised. The defaults are the previous English texts; an empty `SubText` hides the hint line. New `ShowFileList` (default `true`) lets a host that renders its own list switch the built-in one off.
- `DrylCanvasDock` (Agents 0.19.0) — Every text the dock shows can now be localised: `VoiceStopLabel`, `ShowLogLabel`, `HideLogLabel`, `CollapseLabel` and `ClearContextLabel` for the buttons, and `IdleText`, `WorkingText`, `BuildingText`, `ReadyText`, `VoiceStatusText` and `ErrorText` for the status line. The defaults are the previous English texts.
- `DrylCanvasDock` (Agents 0.19.0) — New `VoiceFirst`: with a `Voice` run set, one press on the collapsed button expands the dock and starts listening; the button then carries `VoiceLabel` and a microphone. New `CollapsedIcon` replaces the collapsed button's glyph.
- `DrylDialogProvider` — Modal islands: an element marked `data-dryl-modal-island` stays reachable by keyboard while a dialog is open. `F6` moves focus from the dialog into the island and back to where it left the dialog; `Tab` stays inside whichever of the two holds focus, so the page behind the dialog remains unreachable. `Escape` keeps belonging to the dialog. Without an open dialog nothing is intercepted.
- `DrylCanvasDock` (Agents 0.19.0) — The dock is a modal island: with a dialog open — a map, a fullscreen canvas — `F6` takes the keyboard to the composer or the voice stop button and back. The dock already stayed above the dialog and usable by pointer, because it lives in the top layer.
- `DrylTimelineItem` — Items can now be steps: `Number` or free `MarkerContent` in the marker, `OnClick` turns the whole row into one native button, `Active` marks the current step (highlighted marker, `aria-current="step"`), plus `Disabled` and `AriaLabel`. Hover and the current step glide. Without the new parameters an item renders as before.
- `DrylCanvas` — New `EmptyTitle`, `FallbackTitle` and `ErrorTitle` parameters for the empty state's headline, the header title of an untitled artifact and the error alert's title. The defaults are the previous English texts.
- `DrylAiCanvas` (Agents 0.19.0) — Every text the AI canvas shows or announces can now be localised: `EmptyText`, `EmptyTitle`, `FallbackTitle` and `ErrorTitle` for the surface, `IdleText`, `WorkingText`, `BuildingText` and `ReadyText` for the status pill, and `BuildingAnnouncement`, `ReadyAnnouncement`, `UpdatedAnnouncement` and `FailedAnnouncement` for the screen-reader announcements. The defaults are the previous English texts.
- `DrylCanvasRun` (Agents 0.19.0) — New `WaitForSurfaceAsync(timeout, ct)` and `OnWidthReported`: a host that opens the canvas only when the assistant starts drawing can wait until the canvas has measured itself, instead of guessing a delay, so the first generation gets the real layout budget.
- `DrylCanvasTools` (Agents 0.19.0) — New `BeforeGenerate` hook, awaited at the start of every `create_artifact`, `update_artifact` and `open_view` call — the place to open the canvas and wait for it, without wrapping the tools.

### Fixed
- `DrylFileUpload` — The drop zone's upload glyph and the icon of PDF rows rendered as empty space, because the names they asked for (`UploadCloud`, `FileText`) were not in the icon set. Both now draw, and a test checks every literal icon name in the library against the set.
- `DrylFileUpload` — The browser's native file button ("Choose files" and the file name) showed inside the drop zone. The rule that hides the input never reached it, because the input is rendered by the `InputFile` child component; it now does, and the whole zone is the click target again.
- `DrylAiCanvas` (Agents 0.19.0) — Unmounting the canvas, or rebinding it to another run, now withdraws its measured width from the run, so the next generation is no longer authored for a panel that is gone.
- `DrylCanvasDock` (Agents 0.19.0) — Setting `Status` no longer hides a failure. A run or voice error now outranks the host's status line, and the error styling follows the error rather than whether `Status` is set. A live voice session still outranks a stale run error.

## [3.0.2] — 2026-09-21

### Fixed
- `DrylPagination` (and `DrylTable`'s footer) — The page-size selector is now a `DrylSelect` instead of a native `<select>`, so it opens the library's frosted panel in both color modes instead of the browser's unstyled dropdown. The "Rows" label no longer gets squeezed into wrapping, and it now names the selector for assistive technology instead of being overridden by a separate `aria-label`.

## [3.0.1] — 2026-09-18

Core 3.0.1 and Agents 0.18.0 collect the unpublished I13 hardening work and
the additive I14 voice feature. The new public Live API raises the Agents
package's unpublished version from 0.17.7 to 0.18.0; Core remains a patch release.

### Added
- `DrylVoiceOptions.Live` (Agents 0.18.0) — Opt into `gpt-live-1` with an independent Responses backend, function tools and optional hosted web search. A server-owned SDP exchange keeps credentials private; the browser handles nested backend events and submits each function result once before continuing.
- `DrylVoiceRun` (Agents 0.18.0) — Preserve overlapping transcript fragments and expose completed backend responses for cited research, cumulative voice usage and the final close reason. Live close drains final events with a bounded wait while stopping microphone capture immediately. Existing Realtime consumers retain their protocol and defaults.

### Changed
- `DRYL.Components.Agents` (Agents 0.18.0) — Minimum `Microsoft.Agents.AI` raised from 1.18.0 to 1.21.0. No API of this package changes; consumers pinned to 1.18.x need to move up with it.

### Fixed
- `DrylInputText`, `DrylTextarea`, `DrylSelect`, `DrylStepper`, `DrylDialog` — Keyboard focus retains a browser outline under forced colors when glow shadows disappear, using existing tokens and preserving ordinary focus styling.
- `DrylBadge` — Success, warning and danger labels use `--fg` for readable small text while their dots, borders and tints retain semantic colors. CSS-derived and rendered checks enforce 4.5:1 on the tested light/dark surfaces.
- `DrylPresence`, `DrylPopover`, `DrylDialogProvider` — Cancelled, missing or reduced-motion exits finish once; callbacks from a cancelled exit cannot remove reopened content. Modal teardown cancels queued focus transfer.
- `DrylAuraElements`, `DrylStepper`, shared motion classes — Reduced motion now overrides the scoped aura variants, pseudo-elements, spinners, stagger/fade/ambient effects and dialog/Stepper entrances while retaining static content and normal-mode animation.
- `DrylCanvas`, `DrylTable` — Reorder and resize gestures belong to one pointer and release capture/listeners on disposal, Escape, pointer cancellation or replacement. Cancelled previews restore the original transforms, markers and exact inline widths without committing a partial edit.
- `DrylVoiceRun` (Agents 0.18.0) — Stop, disposal and cancellation invalidate the complete startup attempt, including delayed microphone, token and interop results. Each attempt owns its browser handle and callbacks; obsolete tools and continuation decisions cannot revive or mutate its replacement. User speech also invalidates an older continuation decision without consuming the new turn's budget. Existing public APIs remain compatible.

## [3.0.0] — 2026-08-22

### Removed
- **The View Transition API is gone from DRYL.** Every morph in the library now runs on FLIP instead. The browser API replaced the **live page** with snapshots for the duration of a transition and swapped back to live rendering at the end — measured as a 1718 × 1248 px snapshot of the whole viewport for a change to one card. That swap is visible everywhere at once: text antialiasing shifts, `backdrop-filter` surfaces recomposite, gradients re-raster. It looked like the entire page flickering every time one element moved, and no amount of CSS could switch it off. FLIP does the opposite: measure where things are, let Blazor render, measure again, and animate the difference on the real elements. The page stays live and only what actually moved is animated — verified side by side in the browser: **0 snapshots and 0 calls to the API** afterwards, against 10 pseudo-elements before.

**Removed API — what to use instead:**

| Removed | Replacement |
|---|---|
| `IDrylViewTransition` | `IDrylMorph` — same `RunAsync(mutate)` shape and the same `SignalRendered()` contract. `BeginNavigation(TimeSpan)` becomes `BeginNavigationAsync(TimeSpan)`. |
| `DrylViewTransitionStyle` | `DrylMorphStyle`, with the same `Glide` and `DepthGlass` values. |
| `DrylCard.ViewTransitionName`, `DrylCard.ViewTransitionStyle` | Wrap the card in `<DrylMorph Name="…" Style="…">`. The card is a surface; being a morph target is the hull's job, and this way any content can be one. |
| `DialogOptions.HandoffStyle` typed as `DrylViewTransitionStyle` | Same property, now typed `DrylMorphStyle`. `AnimateHandoff` is unchanged. |
| `window.dryl.viewTransition` | `window.dryl.morph` (`capture` / `play`). Only relevant if you called the bridge yourself. |
| The `::view-transition-*` block in `dryl.css` | Nothing to replace — the movement is created by the engine, not by stylesheet rules. |

Everything else is a rename you can follow mechanically. If you never touched these names, the only change you will notice is that morphs look better.

### Changed
- `DrylMorph` — marks its target with `data-dryl-morph` instead of rendering a `view-transition-name`, and its `Style` parameter takes `DrylMorphStyle`. The parameters, their defaults and their meaning are otherwise unchanged.
- `DrylTable` — row reordering runs on FLIP, which is the classic technique for exactly this: each row is measured, the list re-renders, and every row that moved travels to its new position. Rows carry `data-dryl-morph` instead of a per-row `view-transition-name`.
- The dialog handoff, `DrylCanvas` and `DrylCanvasWorkspace` all move over to the engine. Their behaviour is unchanged; their movement no longer freezes the page around them.
- `DepthGlass` is rebuilt on FLIP: the surface passes through translucency and blur while it travels and arrives clear, instead of two snapshots merging through a filter.
- **A morph that changes size now really morphs.** An element that grows — a card opening into a detail view, a dialog handing over to the next step — takes the face it had before the change with it: a clone captured at the start rides the same curve to the new box and fades out while the new content settles in, so the two views read as one object growing rather than one panel replacing another. An element that only *moves* is still only moved, so a table row reorder pays for nothing it does not use. The clones live in a top-layer holder (`.dryl-morph-ghosts`), are `aria-hidden`, take no pointer, are never targets themselves, and are removed the moment they have faded; nothing is created at all under `prefers-reduced-motion`.

### Fixed
- **A morph read its own measurements wrong and animated nothing.** `play()` divided by `to.w` where the browser's `DOMRect` calls it `to.width`, so every scale factor came out `NaN` and the resulting transform was invalid — the element jumped to its new size instead of travelling there. Both the `Glide` and the `DepthGlass` tier were affected; `DepthGlass` still showed its blur, which made it look like a plain cross-fade.
- **The counter-scale cancelled the morph it was meant to protect.** The element's first child was scaled by the inverse of the move — and on every real morph target that child *is* the visible surface (the card, the panel, the dialog), so the surface stayed exactly its final size for the whole move while only the invisible hull grew around it. The hand-over above replaces it.
- **A sequential dialog handoff stuttered instead of morphing.** Three separate causes, all in the hand-over: the top-layer holder inherited the UA stylesheet's `width: fit-content` and was therefore 0 x 0, which collapsed the dialog clone sized against it to 2px; the dialog's own enter animation was still holding it at `scale(0.96)` when the engine measured it, so every target came out 4% too small and the morph started too large and shrank into place; and the two faces crossed by fading through each other, which let the ground show through both and dimmed the whole panel for a beat. The holder is now the viewport, targets are measured only after any animation already on them has been wound forward to its finished state — so the morph is the single choreography on the element — and the old face holds until the new one is solid.
- **Nested morph targets moved twice.** A dialog names its header, body and footer as targets of their own as well as the dialog around them; each was animated on top of the movement it was already being carried by. A target inside another target is now left to its parent.



## [2.26.0] — 2026-08-22

### Fixed
- **The collapsed sidebar rail is legible again.** Every icon in a collapsed `DrylDrawer` was being squeezed to **5px wide** instead of 16 — a row of unrecognisable smears rather than icons. Two things were taking the space: the nav rows kept the horizontal padding of their expanded state (24px of it inside a 29px row), and a classic scrollbar claimed another quarter of a 56px rail, pushing what was left off-centre. On a rail the scrollbar is unusable as a control anyway, so it no longer takes space there — wheel, trackpad and keyboard scrolling are untouched — and the rows give up their side padding to the rail that already provides it. Icons are back at their full size, centred, and the labels stay hidden exactly as before. Nothing changes while the sidebar is expanded.

### Added
- `DrylRouteTransition` — **a morph across a real route change.** `DrylMorph` (2.25.0) covers a switch that happens on one route; this covers `/planets` → `/planets/42`, a `NavLink`, and the browser's Back button. Mount it once beside `DrylDialogProvider`, put a `DrylMorph` with the same `Name` on both pages, and the object the user pressed travels with them — no router hook, no timing code. It works by starting the transition in a location-changing handler and then getting out of the way: it **never** calls `PreventNavigation`, never cancels and never restarts a navigation, so the history stack and the Back and Forward buttons behave exactly as they do without it. The old snapshot is taken when the handler runs; the transition is held open until a `DrylMorph` on the destination reports its render. The host also reports the new route's first render itself, so a destination carrying no hull completes immediately rather than waiting — and a destination still loading its data morphs onto its placeholder instead of freezing the page it came from. `Timeout` (one second by default) sits underneath as the second net, for a route that never renders at all: when it elapses the navigation completes without a morph, so the component holds a frame, never your application. `ShouldMorph` takes the target URI and excludes individual navigations (a sign-out, a jump to an unrelated part of the app); left unset, every internal navigation morphs. The component renders no markup.
- `IDrylViewTransition.BeginNavigation(TimeSpan)` — the entry point behind it, for a transition that a *coming navigation* completes rather than one the service mutates itself. It ships as a **default interface implementation that does nothing**, so if you implement `IDrylViewTransition` yourself, your code keeps compiling untouched and navigations simply do not morph until you override it.

## [2.25.0] — 2026-08-22

### Changed
- **View transitions settle before they end.** Every morph the library runs — `DrylMorph`, `DrylCard`'s `ViewTransitionName`, the dialog handoff, `DrylTable`'s row reorder, the canvas — brings its incoming snapshot in on `--dur-med` instead of the browser's default full-length cross-fade. The reason is what the browser actually animates: a view-transition group morphs by scaling `width` and `height`, so both snapshots are bitmaps being stretched for the whole `--dur-slow`, and when the transition ends they are swapped for sharp DOM in a single frame. Ending the fade early means that final stretch of movement shows one settled image, so the swap lands on a picture that has already stopped changing instead of on one still cross-fading — which is what read as a stumble at the very end of a morph. The `DepthGlass` tier already worked this way and is unchanged; this brings the default `Glide` tier in line with it. Nothing about the shape, the duration or the easing of the movement changes.

### Added
- `DrylMorph` — **a transition ID for any content.** Shared-element transitions were available on exactly one component: `DrylCard` took a `ViewTransitionName`, and everything else — a list row, an image, a heading, a plain `div` — had to hand-write the inline `view-transition-name`, with no place to hang the `DepthGlass` tier's transition class or the marker the JS bridge keys on. `DrylMorph` is the generic hull: wrap the same `Name` around the card in an overview and around the heading of the detail view, and the browser morphs position, size and opacity from one to the other instead of cutting between two screens. `Style` picks the tier (`Glide` or `DepthGlass`), `As` chooses the rendered tag so the hull is valid where it sits (`li` in a list, `tr` in a table), and `Active` lets a long overview name only the entry being opened — a duplicate name at snapshot time makes the browser skip the morph silently, so a hundred permanently-named rows is the one shape to avoid. The hull also takes over the half of the timing contract that is easy to forget: it reports every render to `IDrylViewTransition`, so **`SignalRendered()` never has to be written by hand**. Starting the transition stays with you — `IDrylViewTransition.RunAsync(...)` — because the hull cannot see when the rest of your page has finished rendering and will not pretend otherwise. It renders one element and nothing else: no class, no colour, no frost; the morph's duration, easing and merge are the existing `::view-transition-*` rules. Nothing changes for existing code — `DrylCard.ViewTransitionName` behaves exactly as before and now builds its markup through the same shared helper.

## [2.24.3] — 2026-08-20

### Changed
- `DrylAlert` — **a dismiss button with no `OnDismiss` handler now actually dismisses.** `<DrylAlert Dismissible>` on its own rendered a button that was focusable, announced to screen readers, and completely inert: the alert never removed itself and nobody was listening, so pressing it did nothing at all. Which of the two parameters is set now decides who owns the alert's lifetime. With a handler, nothing changes — dismissing is a request and your host answers it by unmounting, exactly as before. With no handler, the alert answers the press itself and fades out through `DrylPresence`, so the control is never a lie. Setting `Dismissible` back to `false` restores a self-dismissed alert without remounting it. The wrapper element that self-dismissal needs is rendered **only** in that configuration, so an alert with a handler and a non-dismissible alert produce exactly the markup they did before.
- `DrylNotifications` — **a controlled inbox no longer writes to the list you gave it.** Clicking an unread row set `Read` on your own `DrylNotification` and *then* raised `OnMarkRead`, which is the opposite of what controlled mode promises: you own the state, the component raises callbacks. A caller holding a snapshot found it changed underneath them, and the callback arrived describing something that had already happened. The component now raises `OnMarkRead` and writes nothing — **if your handler was empty because the component did the work, the row will no longer turn read; set `Read` in the handler.** Service-driven mode is untouched, because there the service genuinely is the state.

### Fixed
- `DrylNotifications` — **the unread state is now announced, not only coloured.** The accent dot carried an `aria-label` on a bare `span`, and a generic element with no role is not reliably named by assistive technology, so a screen-reader user heard a row's title and its time and nothing about it being unread — the one thing the bell exists to convey. The word now sits as visually-hidden text inside the row's own button, so it is part of the row's accessible name, and the dot is marked decorative so the state is announced once rather than twice.
- `DrylSkeleton`, `DrylImage` — **the shimmer now stops when the user has asked for less motion.** The skeleton's own reduced-motion rules calmed its AI states and dropped the stagger between its bars, which read as the component honouring the preference; it did not. The sweep itself lives on the shared `.skel` primitive in `dryl.css` and no reduced-motion rule had ever touched it, so someone who set the preference got a placeholder that was entirely, permanently in motion — on a loading screen, that is most of what is on the page. The sliding strip is no longer painted at all under `prefers-reduced-motion: reduce`, and the blocks rest on `--glass-3`, the bright midpoint the sweep used to pass through, so a still placeholder is as legible as a moving one was at its clearest rather than sitting at the dim end of its own range. `AiState.Streaming` keeps its violet-cyan colour as a static tint on the blocks, so the one thing the moving shimmer was saying — model output is arriving here — survives the loss of the motion that said it. The fix is in the primitive, so `DrylImage`'s loading state is covered by it too, as is any consumer using the `skel` classes through `SkeletonVariant.Custom`. Nothing changes with motion on.
- `DrylProgress` — **the value announced to a screen reader is now the value the bar actually draws.** The fill was clamped into the track and `aria-valuenow` was not, so the two halves of the same component disagreed whenever `Value` fell outside `0..Max`: `Value="120" Max="100"` drew a full bar and reported "120 of 100", and a negative value drew an empty bar and reported the negative number. The half a sighted user cannot check was the wrong one. The fill width, the percentage label and the reported value are now all derived from one clamped number, so a bar cannot show one thing and say another. No API change; a bar whose `Value` was always in range renders and reports exactly as before.

## [2.24.2] — 2026-08-20

### Changed
- `DRYL.Components.Agents` (Agents 0.17.6) — Minimum `Microsoft.Agents.AI` raised from 1.15.0 to 1.18.0. No API of this package changes; consumers pinned to 1.15.x need to move up with it.

### Fixed
- `DrylPopover` — **The portal no longer discards the scroll position of the content it moves.** Re-inserting a node into the DOM resets `scrollTop` and `scrollLeft` on that node and on every scrollable element inside it, and the portal was two bare `appendChild` calls — so it did not move the panel, it moved the panel minus whatever scroll its content was holding, and said nothing about having done so. The visible symptom was in `DrylTimePicker`: a picker bound to `14:30` opened showing `00` / `00`, with the value it actually holds two hundred pixels out of sight in a column the user then had to scroll by hand. It was not that the scroll failed — measured, it ran while the panel was still under its anchor and put the columns exactly where they belonged, and the `appendChild` that followed put them back to zero. Both moves now carry the scroll state across, on open and on close alike, so a popover whose content you scrolled also re-opens where you left it rather than at the top. This is fixed in the primitive, so every panel built on it is covered: any component that scrolls popover content before the panel is portalled had the same defect waiting. No API change.

## [2.24.1] — 2026-08-18

### Changed
- `DrylCanvasDock` (Agents 0.17.5) — The collapsed dock's floating button is now `ButtonVariant.Bold` instead of `ButtonVariant.Primary`. Seen against a real application background rather than the docs site, the quiet variant did not read as an entry point: in dark mode a dark pill with a hairline that reads as a minor icon button, in light mode a white pill with a pale hairline on a near-white page that has to be looked for. Neither of the two things that made the quiet variant defensible holds at rest — the tooltip presupposes the button has been found, and the AI aura only speaks while the AI is working. A floating entry point with nothing competing against it is the hero case `Bold` exists for.

### Fixed
- `DrylButton`'s toggle state is now relative to the variant it sits on, instead of one treatment overwriting every variant's own. `.btn--active` set `border-color` and replaced `box-shadow` wholesale at a specificity every variant rule ties, so it won against all of them: a toggled `ButtonVariant.Primary` gained a flat accent ring inside its gradient hairline and a resting glow the variant deliberately has none of, making switched-on louder than the untoggled action beside it; a toggled `ButtonVariant.Bold` *lost* its accent glow and inset highlight and read quieter than an untoggled one; and a toggled `ButtonVariant.Danger` was ringed and glowed in the accent color, overwriting the one thing that variant signals. The base treatment is unchanged for `ButtonVariant.Secondary` and `ButtonVariant.Ghost`, the two variants it was written for. `ButtonVariant.Primary` now marks its on-state by keeping the accent tint that hover brings, with no ring and no glow, and still moves on hover; `ButtonVariant.Bold` keeps its own glow and adds an inset `--on-accent-line` ring; `ButtonVariant.Danger` uses the same shape as the base treatment drawn from `--danger`. All three are gated behind `:not(:disabled)`, so a disabled button stays stripped of its glow.

## [2.24.0] — 2026-08-17

### Added
- `DrylButton.ButtonVariant.Bold` — the filled accent treatment, for the rare hero call to action that genuinely should shout. It carries exactly what `ButtonVariant.Primary` used to look like: `--accent-grad` across the surface, an `--on-accent` label, the inset highlight and the four-layer accent glow. The member is appended after `Danger`, so every existing member keeps its ordinal value. `DrylSplitButton` types its `Variant` with the same enum and therefore exposes `Bold` without a change of its own.

### Changed
- **`ButtonVariant.Primary` looks different — every primary button in your app changes appearance on this upgrade.** No API changed, so no version number expresses this; it is called out here instead. Primary is now quiet at rest: it stands on `--glass-2` like `ButtonVariant.Secondary`, is told apart from it by a hairline drawn from `--accent-grad`, is labelled in `--fg`, and carries **no glow at all** until it is engaged. On hover the accent washes into the surface as a tint while the glow ignites from nothing, so the button moves visibly toward `Bold` without arriving there. The old behaviour — the whole show already running at rest, leaving hover nothing to offer but more of the same — is what this replaces. To keep the previous look on a given button, ask for `ButtonVariant.Bold`.
- **`DrylSplitButton.Variant` now defaults to `ButtonVariant.Primary`** instead of `ButtonVariant.Secondary`. The old default existed because "a split button is an outlined pair rather than the page's one filled call to action" — an argument that assumed Primary was the filled treatment. Since the fill moved to `Bold`, the argument lapsed and the default follows it. Every `DrylSplitButton` that does not pin its `Variant` changes appearance; pass `ButtonVariant.Secondary` explicitly to keep it.

### Notes
- The Primary hairline is drawn as a masked pseudo-element rather than a `border-color`, because a border cannot carry a gradient and follow the button's corner radius at the same time. It inherits the radius, so `ButtonSize.Small`'s tighter corner is followed without restating it. The component's rendered markup is unchanged — no new element is emitted for any variant.
- While a button is in an AI state, the aura's ring paints over the Primary hairline: both are masked hairlines on the button's own box, and the aura carries the higher stacking order. That is the intended precedence — the edge reports the AI state rather than the variant.


## [2.23.0] — 2026-08-17

### Added
- `DrylSplitButton` — **Documented on the docs site for the first time** (`REL-04`): its own page at `/components/split-button`, its own `ComponentCatalog` entry, and therefore its own row in the sidebar, the Ctrl+K palette and the overview grid. It had none of that — the component existed and shipped, but the only place it appeared was one example on the button group's page, which is also why it was easy to miss that it lacked `Aura` and that its caret announced nothing. The split examples move from that page to the new one; the button group keeps its toggle and clustered examples. Site-side change only, in the separate `DRYL.Website` repository
- `DrylSplitButton` — New `Aura` parameter (`AiAura?`, defaults to `null`), the pin for the AI aura variant that every other AI-aware component already exposes: set `Aura="AiAura.Aurora"` to calm the glow on a split button, or leave it `null` to inherit a surrounding `DrylAiScope` and ultimately `AiAura.Comet`. It arrives because the component now derives from `DrylAiAware` instead of declaring its own `Ai` parameter, which is where `Aura`, the cascading scope and the resolution rules live. **Moving `Ai` to the base class is not a breaking change for consumers**: it keeps its name, its `AiState` type and its `AiState.None` default, it is still a `[Parameter]`, and a Razor call site binds a parameter by name against the component type including everything it inherits — `Ai="AiState.Thinking"` on a `DrylSplitButton` compiles and behaves exactly as before. `DrylButton` has taken its own `Ai` from that same base class all along

### Changed
- `DrylPopover` — **Popovers now animate out as well as in.** Every dropdown in the library opened softly and then vanished inside a single frame: `DrylMenu`, `DrylSelect`, `DrylMultiSelect`, `DrylAutocomplete`, `DrylDatePicker`, `DrylTimePicker`, `DrylCitation` and the agents package's `DrylAiField` all place a `DrylPopover`, so all of them snapped shut. The panel now fades out over `--dur-fast` with `--ease-out` before it is unmounted, reusing the library's existing `presence-out-fade` keyframe rather than adding a popover-specific one. **What changes for you as a consumer, and it is worth reading if you drive a popover from code:** `Open` is still the public state and still flips the moment you close it — `OnClose` and a two-way bound `Open` both fire on the request, not when the animation ends — but the panel's DOM now outlives that flip by the length of the animation. Code that inspects the DOM immediately after a close (a test asserting the panel is gone, a consumer counting rendered children) will find the content still mounted for one `--dur-fast`. Three things bound that window: the exiting panel takes no pointer events, so it cannot swallow a click aimed past a panel you believe is already gone; re-opening during the exit cancels it outright and restarts the entrance, so a fast double-click on a trigger behaves as it always did; and a watchdog closes the popover after 400 ms regardless, so a lost `animationend` — a dropped interop message, a host that runs no JS — can never leave an invisible full-size element parked on the `--z-popover` layer. Under `prefers-reduced-motion: reduce` there is no animation and the popover closes through the same path. No API change: no new parameter, no renamed one, and nothing to opt into or out of. **One rendered-DOM detail changed with it, and it is only relevant if you wrote CSS against the popover's internals:** the "JS has placed this panel" half of the visibility gate moved from the class `is-positioned` to the attribute `data-dryl-positioned`, so `.popover-panel.is-open.is-positioned` becomes `.popover-panel.is-open[data-dryl-positioned]`. It had to move: Blazor rewrites the whole `class` attribute on every render of that element, and the render that starts the exit was silently dropping a class JS had added — which is the same trap you will hit in your own components if you have JS add a class to an element whose `class` Blazor also renders
- `DrylPopover` — **A popover used directly is now operable by keyboard, which it was not.** Three gaps, all of them in the primitive rather than in any component built on it — which is why they survived: every library dropdown (`DrylMenu`, `DrylSelect`, `DrylMultiSelect`, `DrylAutocomplete`, both pickers) covers all three in its own module, and the primitive is the one the library itself never uses bare. **(1) `Escape` now works before focus has entered the panel.** The handler was bound to the panel, so a user who opened a popover from its trigger and pressed `Escape` — the everyday case — got nothing, while `CloseOnEscape="true"` read like a promise that it would. The key is now handled on the anchor as well; the two never overlap, because a portalled panel is not a descendant of its anchor. Unchanged on purpose: `Escape` is still **not** claimed globally, so a popover cannot swallow a key meant for a dialog above it, and `CloseOnEscape="false"` still leaves the key entirely alone wherever focus is. **(2) `Tab` no longer skips past an open `dialog` panel.** A portalled panel is the last child of `<body>`, so tabbing from the trigger used to jump to the end of the page with the panel still open. `Tab` on the trigger now moves into the panel and cycles inside it, with `Escape` as the way out. **This applies only when `PanelRole="dialog"`** — a panel with `menu` or `listbox`, or with no role at all, keeps the page's tab order exactly as before, because those belong to components that answer `Tab` themselves. `Shift`+`Tab` on the trigger still goes back the way you came. **(3) Focus is returned when the popover closes.** It used to land on `<body>`. The popover now remembers what had focus when it opened and hands it back — **but only while focus is still inside the panel at that moment**, so a close caused by clicking elsewhere leaves focus where the click put it, and a consumer that restores focus itself is not overruled. Focus is handed back when the close is *requested*, not when the exit animation ends, so nothing waits on the animation. No API change: no new parameter, and nothing to opt into or out of
- **Release note on the version bump** — Everything under `Fixed` below is a bug fix, and `REL-01` alone would bump this release as a PATCH. It is a MINOR because a public parameter arrives with them: `DrylSplitButton` gains `Aura`, listed under `Added` above. The whole block was written as one unit and nothing is published between its commits, so `<Version>` is bumped once, to `2.23.0`, rather than once per commit or cutting a separate release for each fix. Recorded here because the individual commits do not show it

### Fixed
- `DrylCanvas` — **Registering a canvas data source or action could throw while the application was starting up**, with `System.ArgumentException: An item with the same key has already been added. Key: <YourParamsRecord>` (or `InvalidOperationException: Operations that change non-concurrent collections must have exclusive access`) out of `AddDrylCanvasDataSource`/`AddDrylCanvasAction`, before a single component had rendered. The parameter schema that both extension methods derive from the primary constructor of your params record reads the compiler's nullability metadata through `NullabilityInfoContext`, and the library kept **one static instance** of it for the whole process. That type is documented as not thread safe — its cache is a plain `Dictionary`, and `Create` inserts into it without a lock — so two hosts building at the same moment in one process registered the same params record from two threads and collided on the same cache key. A single application never noticed: one `Program.Main` registers on one thread. It surfaced where hosts are built concurrently — a test suite starting several `WebApplicationFactory` instances in one process, or a server and a WebAssembly host coming up together — and there it looked like a flaky test rather than a library bug, because which caller lost the race depended on the order the hosts happened to start in. Each `Describe` call now uses its own `NullabilityInfoContext`, so nothing is shared between callers; the cache still pays for itself across the parameters of the one record being described, and registration runs once at startup, never in a hot loop. No API change: the extension methods, the derived schema and the required/optional decision for every parameter are exactly what they were
- `DrylDatePicker`, `DrylTimePicker` — **`Escape` did not close either picker's panel, and the calendar's arrow keys, `Home`/`End`, `PageUp`/`PageDown` and `Enter` were dead too.** Both bind their key handler to the panel, and in both the focus stayed in the `<input>`, so the panel never received a key. Same shape as the `DrylMenu` entry below, two different causes: `DrylDatePicker` asked `dryl.datepicker.focusDay` to focus a day cell from `OnAfterRenderAsync`, which found its button and still did nothing, because the panel was `visibility: hidden` until `dryl.popover.open` revealed it (a `focus()` there is silently a no-op); `DrylTimePicker` never tried to focus at all — its JS module had only `attach`, `detach` and `scrollToActive`. Both now use the same pending-focus channel the menu fix introduced, lifted out of `dryl.menu` into one private helper in `dryl.js` rather than copied a third time: the picker asks for the focus it wants, and `dryl.popover.open` applies the request at the moment it reveals the panel. `DrylTimePicker` focuses the panel itself and deliberately not a cell — its columns have no notion of a current cell (no roving `tabindex`, no arrow navigation, and `.is-selected` marks the pending value, not a focus position), so focusing one cell out of sixty would announce it as a place in a list the user cannot navigate. Focus also returns to the panel whenever the input regains it while the panel is open — clicking the field a second time is the everyday way into that state, and it used to leave every panel key dead again. As a second line of defence `Escape` is now handled on the input as well, so the field is never a dead end. **New behaviour that comes with all this:** (1) because focus lives inside the panel, closing it would drop focus on `<body>`, so both pickers hand focus back to their `<input>` — after `Escape`, after picking a day, and after `Done`/`Cancel`. Both inputs open on focus, so the returning `focus()` is paired with a one-shot suppression and does not reopen what you just closed; the next focus opens the panel again as before. On the click-outside path the focus is **not** taken back: the click has decided where focus belongs, whether that is another control or `<body>`, and a picker that has just been dismissed is not the place to overrule it. (2) `Tab` and `Shift`+`Tab` cycle **inside** both panels rather than leaving them — see the entry below. (3) Keyboard users see a focus ring around the whole time panel when it opens — the standard `:focus-visible` ring, on the element that is now focused; opening by mouse shows none. No API change on any component. Note for anyone building on `DrylPopover` directly: `PanelElement` is the popover's own panel node, and a key handler bound to an element *inside* it — as `.time-panel` is — never sees a key pressed on that wrapper, since events bubble up and not down
- `DrylDatePicker` — **One `Enter` (or `Space`) in Range mode selected the start and the end date on the same day**, closing the picker with `13.08.2026 – 13.08.2026` from a single keypress. The focused day is a real `<button>`, so the key both activated it — running `SelectDay` through `@onclick` — and ran the panel handler's own `Enter` case, a second `SelectDay`. The panel's `@onkeydown:preventDefault="@_preventKeyDefault"` latch could not arbitrate it: Blazor applies that flag with the *next* render, so it was off for the first key after opening (the double call went through) and on for the key after an arrow (that `Enter` was swallowed and selected nothing at all — both measured). In single-date mode the double call set the same value twice and stayed invisible, which is why it survived this long. The latch is gone, and the key policy for a focused panel now lives in `dryl.js` (`drylPanelKeys`), the one place that can see which element a key came from — see the entry below. `Enter` and `Space` select the focused day exactly once, in both modes, as the first key after opening and after an arrow
- `DrylDatePicker`, `DrylTimePicker` — **A confirmation key acted on whatever the panel wanted, not on what had focus.** `Enter` or `Space` on a month chevron paged the month **and** ran the calendar's "select the focused day", so browsing to another month committed a date and closed the picker (measured: one `Space` on `Next month` wrote `10.11.2026`). The same shape in `DrylTimePicker`: `Enter` on `Cancel` cancelled and then committed anyway (measured `12:00`). A `.NET` keydown handler bound to the panel cannot tell these cases apart — `KeyboardEventArgs` carries no target — so the key policy moved to `dryl.js`, where the target is visible. `Enter`/`Space` that land on a control which activates itself are stopped at the panel: the control's own click is the whole action, and the panel handler only sees keys pressed on the panel itself. **Three more things come out of that same place, and they change behaviour:** (1) `Tab` and `Shift`+`Tab` now cycle **inside** both panels instead of leaving them. Both are `role="dialog"`; leaving meant the far end of the page (they are portaled to `<body>`) with the panel still open and no key able to reach it. This also gives the month chevrons back their keyboard access — they had none after the previous release, which briefly closed the panel on `Tab` (`UX-01`) — and gives both pickers the same keyboard model. `Escape` remains the way out, on the panel and on the field. (2) The browser default is suppressed for the arrows, `Home`/`End` and paging in **both** panels, and for nothing else. In the calendar those keys are its own navigation and would otherwise move the page as well. In the time panel they do nothing at all — and that is the fix: the columns are descendants of the focused panel, never its scrolling ancestor, so the browser scrolled the *page* instead and dragged it out from under an open dialog (measured `scrollY` 0 → 40 on `ArrowDown` and 0 → 655 on `PageDown`, while both `.time-col` scroll positions stayed at 0). Arrow navigation through the time columns does not exist and is not added here — that would be new behaviour, and it belongs in a spec rather than in a bug fix. (3) `Ctrl`+`F` and every other browser shortcut work again while a day cell has focus. The previous release suppressed **every** keydown default on a day cell, which swallowed them (measured `defaultPrevented=true` for `Control` and for `Ctrl`+`F`; now `false`, while `ArrowDown` stays `true`)
- `DrylMenu` — **Opening a menu left focus on the trigger, so `Escape` did not close it.** This affected **every** `DrylMenu`, not only the one inside `DrylSplitButton` — the split button is simply where it was noticed. The mechanism: the menu asked for focus while its panel was still hidden. `DrylMenu` focuses the first item from `OnAfterRenderAsync`, which Blazor runs before the child `DrylPopover`'s; the panel is only revealed inside `dryl.popover.open` (the two-key `.is-open.is-positioned` gate), and `focus()` on a `visibility: hidden` element is silently a no-op. Focus therefore never entered the panel, and since the key handler is bound to the panel, `Escape`, `ArrowUp`/`ArrowDown`, `Home` and `End` never reached the component either. Keyboard users were left with a menu they could open but not dismiss or traverse without reaching for the mouse, and screen-reader users were never moved into the menu at all, so nothing announced that one had opened (WCAG 2.1.2). `dryl.menu.focusPanel` now records the request when the panel is not yet focusable and `dryl.popover.open` applies it at the moment it reveals the panel; a menu opened by mouse or by keyboard now puts focus on its first item, and `Escape` closes it and returns focus to the trigger. No API change, and no change for other `DrylPopover` consumers — `DrylSelect` and the autocomplete deliberately keep focus on their trigger and never make such a request. (The date and time pickers were in that list when this entry was written; the fix below moves both of them into the panel, and they now make the same request.) Worth a look if you drive your own portaled popover: focusing into a panel that a portal has not yet placed and revealed fails silently in exactly this way
- `DrylSplitButton` — The two segments of one split button could show **two different AI auras**. `Ai` was forwarded to the main button only, while the caret — being a `DrylButton` of its own — resolved a surrounding `DrylAiScope` independently. So setting `Ai` outside any scope lit the main button and left the caret plain, splitting one joined outline in half; and setting `Ai` explicitly *inside* a scope whose state differed gave the main button the explicit state (a thinking ring, say) and the caret the scope's (a streaming one) at the same time. The scope is now resolved **once**, by `DrylSplitButton` itself, and the resolved state and aura variant are handed to both segments, so the two halves can no longer disagree. What a consumer sees change: a split button that sets `Ai` now lights its caret too — the aura reaches the whole control rather than the left-hand segment alone. One detail comes with that, worth knowing before you look: the caret's own glow now spreads over the joined seam onto the main button's trailing edge, because the two segments overlap and the caret's anchor paints last. The seam carries the caret's halo rather than the main button's, which is what makes the pair read as one lit control
- `DrylMenu`, `DrylPopover`, `DrylSplitButton` — **A menu trigger did not announce its menu.** The caret of a `DrylSplitButton` — and the trigger of every plain `DrylMenu` — carried neither `aria-haspopup` nor `aria-expanded`, so a screen-reader user met it as an ordinary button and was never told a menu had opened. Every other trigger of that shape in the library already emitted both (`DrylSelect` and `DrylMultiSelect` with `aria-haspopup="listbox"`, `DrylDatePicker`, `DrylTimePicker` and `DrylNotifications` with `aria-haspopup="dialog"`), and the caret could not: the open state lives privately in `DrylMenu`, and the trigger fragment is written in the *consumer's* render context, so neither a parameter nor a cascading value reaches it. The fix is therefore in the popover: `DrylPopover` hands its `PanelRole` to `dryl.popover.claimTrigger`, which picks the ARIA target inside the trigger — an element that already carries `aria-haspopup` if there is one, otherwise the shallowest `button`, link or tab stop, counting disabled controls in and `tabindex="-1"` nodes out — and writes `aria-haspopup` and `aria-expanded` on it. That happens at the popover's **first render**, because `aria-haspopup` is exactly the announcement a user needs *before* opening anything; opening sets `aria-expanded="true"`, closing puts it back to `false` and leaves `aria-haspopup` standing. **Additive per attribute, and this is exactly what it means for a consumer:** each of the two is written only where it is absent and is then remembered as the script's own, so **an ARIA attribute you write yourself is never overwritten** — but one you leave out on a trigger you hand to `DrylPopover` may be filled in. Both cases are live in this repository: `DrylSelect`, `DrylMultiSelect`, both pickers and `DrylNotifications` write both attributes and are untouched, while the docs site's own theme switcher writes `aria-haspopup="dialog"` and no `aria-expanded` — it keeps its `dialog` and now gains a working `aria-expanded`, which is the point rather than a side effect. Nothing here writes against Blazor's attribute diffing. A `DrylPopover` used directly with no `PanelRole` is left alone entirely: there is no popup type to name, so nothing is claimed. What changes for assistive tech: a split button's caret and a `DrylMenu` trigger announce `aria-haspopup="menu"` from the moment the page is interactive — a caret disabled by `Disabled` included, since it is still the control that opens the menu — and report whether the panel is open across every close path (pointer, `Escape`, choosing an item, clicking outside). No API change on any component, and no new parameter
- `DrylCitation` — The citation chip now announces its source panel: it carries `aria-haspopup="dialog"` from the first render and an `aria-expanded` that follows the panel. The chip is a `DrylPopover` trigger with `PanelRole="dialog"` that wrote no ARIA of its own, so the trigger fix above reaches it — the same gain as the split button's caret, and named here rather than left as an unannounced side effect of that entry. Nothing else about the chip changes: the component's own markup, its accessible name and its panel are untouched
- `DrylSplitButton` — The caret segment now shows a tooltip on hover and on keyboard focus. It is an icon-only button, and `UX-05` requires every button that renders only an icon to be wrapped in a `DrylTooltip` naming its action; the caret had an `aria-label` but no tooltip, so a sighted mouse user got no hint at all what the chevron opened. The bubble's text is the component's existing `MenuAriaLabel` parameter (default `More actions`), so there is no new parameter to set and the two cannot drift apart — set `MenuAriaLabel` and you set both. **The accessible name is unchanged**: the caret keeps the same `aria-label` it had, and the tooltip bubble is a decorative `aria-hidden` portal, so screen readers announce exactly what they announced before. The joined segment look is unchanged too — the caret's rules in `dryl.css` reach it through a descendant selector, so the tooltip's wrapper `span` sits between them harmlessly, and focus still returns to the caret when the menu closes. One small new behaviour comes with it: the tooltip is attached to the wrapper rather than to the button, so a **disabled** caret can now show the bubble too, in browsers that retarget pointer events over a disabled control to its parent. Where a disabled caret previously gave no hint at all, hovering one may now say what it would open

- `DrylButton`, `DrylSplitButton` — **An icon-only button with `Size="ButtonSize.Large"` showed no icon at all.** `dryl.css` resets the label padding for icon-only buttons (`.btn-icon`) and again for the small size (`.btn-sm.btn-icon`), but had no such rule for the large one. `.btn-lg` sets `padding: 0 22px` and, standing later in the file at equal specificity, it beat `.btn-icon`'s `padding: 0` — while `.btn-icon`'s `width: 38px` survived, because `.btn-lg` sets no width. An icon-only large button therefore had 44px of horizontal padding inside a 38px box: the padding won the layout, the button grew to 46px wide, and the icon was squeezed to nothing. Measured on the docs site before the fix: the SVG of a large icon-only button was **0×0**, against 14×14 at small and at medium. `.btn-lg.btn-icon` now mirrors its two neighbours (`width: 46px; padding: 0`), so the large size is square like the other two and its icon measures 14×14. This was never specific to the split button's caret, where it was noticed — it hit **every** icon-only `DrylButton` in `Large`, in library and consumer code alike; inside the library only `DrylDatePicker`'s month chevrons use icon-only buttons and they are `Small`, so nothing else was affected. No API change, and no change to any other size

## [2.22.1] — 2026-08-12

### Fixed
- `DrylAuraElements` — The AI aura layers (`.ai-aura-ring`, `.ai-aura-comet`, `.ai-aura-glow`, `.ai-aura-wash`) now carry `aria-hidden="true"`. `UX-07` requires a purely decorative moving indicator to be hidden from assistive technology and names the AI aura as one of its examples; the gliding indicators `.tab-ink` and `.ws-ink` already complied, the aura did not. Every component that embeds `DrylAuraElements` benefits, since the markup is shared. Nothing usable leaves the accessibility tree: the layers are empty, not focusable, take no pointer events, and the component accepts no `ChildContent`, so no host can place content inside them
- `DrylCard`, `DrylMarkdown`, `DrylImage`, `DrylCommandPalette`, `DrylNotifications` — Same fix applied to their aura layers. These five emit the `.ai-aura*` markup inline instead of embedding `DrylAuraElements`, so the shared fix above did not reach them; they were found by inspecting the rendered page rather than the component source. Their layers are likewise empty and decorative

### Changed
- `DrylCommandPalette`, `DrylAlert` — **User-visible labels are now English.** `REL-02` requires every consumer-facing artefact to be in English; several strings had been left in German. Changed: the palette's AI pill (`Denkt…` → `Thinking…`), its back button tooltip and `aria-label` (`Zurück` → `Back`), its argument-fill confirm button (`Ausführen` → `Run`) and its destructive-command confirmation dialog (`Aktion bestätigen` / `Ausführen` / `Abbrechen` → `Confirm action` / `Run` / `Cancel`); and the alert's dismiss button `aria-label` (`Benachrichtigung schließen` → `Dismiss notification`). **If your app relied on these German labels, they change with this release** — the palette dialog and the alert dismiss button are the visible ones, and the two `aria-label`s change what screen readers announce
- XML doc comments and source comments — `DrylAlert`'s parameter documentation was written entirely in German and shipped that way as IntelliSense; it is now English, as are the German comments in `dryl.css`, `dryl.js`, `DrylTooltip`'s usage block, `DrylToastProvider` and the `AddDrylCanvasAction` code sample. No behaviour change

## [2.22.0] — 2026-08-12

### Added
- `DrylCanvas` — New `Ai` parameter (`AiState`, defaults to `AiState.None`), the opt-in that turns AI styling on, replacing `State` (see Deprecated). An artifact tree renders in full with `AiState.None` — the parameter only adds the build line and the waiting skeletons — so it is a switch, and `AI-03` requires it to be called `Ai`
- `DrylToolCallGroup` — New `Ai` parameter (`AiState`, defaults to `AiState.None`), the opt-in that turns AI styling on, replacing `State` (see Deprecated). Same reasoning as `DrylToolCall` below: a collapsed group still shows its count and its status with `AiState.None`, so the parameter is a switch and `AI-03` requires it to be called `Ai`
- `DrylToolCall` — New `Ai` parameter (`AiState`, defaults to `AiState.None`), the opt-in that turns AI styling on. It replaces `State`, which stays as an obsolete alias so nothing breaks — see Deprecated. `AI-03` requires the opt-in parameter to be called `Ai` wherever it is a switch on a component that would otherwise render as an ordinary one, and a tool-call card is exactly that: it shows the tool name, its status and its arguments whether or not AI styling is on. The reasoning, and why five other AI components keep their own parameter names, is in `ideas/I1 AI parameter naming for AI-native components.md`

### Deprecated
- `DrylCanvas.State` — Renamed to `Ai`, on the same terms as the two below: the alias delegates, still works, warns at the call site, and goes away in `3.0.0`
- `DrylToolCallGroup.State` — Renamed to `Ai`, on the same terms as `DrylToolCall.State` below: the alias delegates, still works, warns at the call site, and goes away in `3.0.0`
- `DrylToolCall.State` — Renamed to `Ai`. Setting `State` still works and still does exactly what it did; it delegates to `Ai` and raises `CS0618` at the call site naming the replacement. The alias is removed in the next planned `3.0.0`. Note that the compiler reports the generated `*_razor.g.cs` path rather than the `.razor` line, so search for the component name in your own markup

### Changed
- **Release note on the version bump** — `2.22.0` was bumped in the first of three commits that each add one of the new `Ai` parameters, rather than once per commit as `REL-01` reads literally. The three were written and pushed as one unit and nothing was published in between, so the released package contains all three parameters; recorded here because the individual commits do not show it
- `AI-03` — The rule now governs the **opt-in** parameter rather than every `AiState` parameter, and its test asks what the parameter is: a switch that turns AI styling on for a component that would otherwise render as an ordinary one, or the component's own content, settle state or broadcast override? A switch is named `Ai` and defaults to `AiState.None`; everything else keeps its own name and default. Five components that the rule previously counted as violations — `DrylAiIndicator`, `DrylAiScope`, `DrylAiStream`, `DrylAiGenerate`, `DrylAiBuild` — are named individually with their reason and are no longer in breach. `Enforced` moves from `grep` to `grep` + `review`, since "is an opt-in" is not greppable. No consumer-facing behaviour changes; this entry is here because the rule decides what the specs record
- **First three component specs** — `specs/E3 AI/` gains `F1 DrylToolCall`, `F2 DrylToolCallGroup` and the split `F3 DrylCanvas/`, plus the category's `_Api.md` parameter contract. Phase C stands at 3 of 127 components covered
- `DrylAgentToolCalls` (Agents 0.17.4) — Sets `Ai` instead of `State` on the `DrylToolCallGroup` it renders and on the `DrylToolCall` cards inside it. Internal call sites only, no API of this package changes; the library does not use its own deprecated alias
- `DrylAiCanvas` (Agents 0.17.4) — Sets `Ai` instead of `State` on the `DrylCanvas` it wraps. Internal call site only; the `State` it sets on its own `DrylAiIndicator` is unchanged, because that parameter is the displayed value and not an opt-in

### Fixed
- `DrylToolCall`, `DrylToolCallGroup`, `DrylExpansion` — The collapsed body of all three kept its content in the tab order. Each animates on a `grid-template-rows` track and therefore leaves its body in the DOM; `aria-hidden` marked it hidden for assistive tech, but neither that nor `overflow: hidden` removes an element from the tab order. A keyboard user tabbing out of the header landed on invisible controls — the copy button of a collapsed code block, or the header of a card inside a collapsed group — and a screen reader had focus on an element its accessibility tree did not contain (WCAG 4.1.2). All three now carry `inert` while collapsed, which is plain HTML and needs no JavaScript. The gap existed in `DrylToolCallGroup` and `DrylExpansion` before this release and was widened in `DrylToolCall` by the disclosure fix below; found by review
- `DrylToolCall` — The collapsible body appeared and vanished with no transition: it sat behind a bare `@if`, which `DESIGN-12` does not allow for a visible surface. It now animates open and closed on the `grid-template-rows` `0fr` → `1fr` disclosure its own neighbour `DrylToolCallGroup` already used, honours `prefers-reduced-motion`, and stays in the DOM while collapsed — which preserves the scroll position of a long code block across a collapse. Found while writing the component's spec

## [2.21.0] — 2026-08-11

The motion vocabulary gains the words it was missing. `DESIGN-10` fixes three durations and three easings, but six one-shot choreographies ran past its 600 ms ceiling and three delays were bare literals — so the rule forbade the value and offered no token, and every author wrote the literal anyway.

### Added
- **Three motion tokens** — `--dur-choreo` (900ms) for multi-step one-shot choreography, deliberately outside the transition scale and carrying a scope comment, as `--ease-viscous` already does; `--delay-short` (200ms) for a beat's offset so two things do not land at once; `--delay-long` (800ms) for a hold before something retires itself. All three are mode-neutral and consumer-overridable like the rest of the token surface — see `harness/theming.md`

### Changed
- **Motion literals replaced by tokens across `dryl.css`** — Eleven call sites and five bare `ease-in-out` keywords. Five choreographies converge on `--dur-choreo` and their timing shifts visibly: the AI table-row flash is 700ms quicker (1600 → 900), the toast shine 400ms quicker, the progress bar 180ms quicker, `ai-comet-retire` 200ms quicker, and `ai-generated-lift` 180ms *slower*. `ai-aura-bloom` was already at 900ms and is unchanged; `.fade-in`, `.stagger` and the toast icon pop shift by under 100ms. The five ambient animations (`drift-a/b/c`, `shimmer`, `skel`) keep their free rhythm and only swap the bare `ease-in-out` keyword for `var(--ease-in-out)` — not the same curve. Consumers who override the motion tokens in their own theme control all of this
- `DrylImage` — Dropped the unreachable `2000ms` fallback in `var(--img-blur-dur, 2000ms)`. The variable is set inline under exactly the condition that adds the class consuming it (`Ai == AiState.Streaming && !Progress.HasValue`), so the fallback could never apply. The public `BlurDuration` parameter keeps its `2000` default and its behaviour

## [2.20.2] — 2026-08-11

### Added
- `DrylVoiceRun` (Agents 0.17.0) — New `ShouldContinue` and `MaxAutoContinuations` parameters: a voice session can now carry on working by itself. A realtime session has no agent loop — the protocol only continues a turn that carried a tool call, so a turn that was *only* speech ended the model's part and nothing ever started another one. An assistant working through a plan would announce "let me go and check", stop talking, and sit there until the user asked whether it was still working. `ShouldContinue` is asked after every tool-less turn and, returning true, sends the model back to work; wire it to whatever knows there is work left (an open task list, a queue). It is null by default, so a plain conversation is unchanged. `MaxAutoContinuations` (6) caps consecutive *fruitless* turns — running a tool or the user speaking resets the budget, so it bounds a model talking to itself without limiting one that is making progress.

### Fixed
- `DrylVoiceRun` (Agents 0.17.1) — A voice session went mute mid-plan whenever the realtime API rate-limited a turn. A refused turn arrives as `response.done` with `status: "failed"`, an empty output and an all-zero usage block: nothing ran, no audio, no tokens, no tool. It was nevertheless counted as a finished turn, so the next continuation was requested immediately — with no wait at all, against a limit measured per minute. Every attempt hit the same refusal, `MaxAutoContinuations` was spent in milliseconds on turns that never happened, and the assistant fell silent with its plan half-done until the user prompted it again. A refused turn is now re-requested after the delay the API itself states ("Please try again in 1.911s"), up to five attempts, and no longer consumes the continuation budget. Failures that will not pass by waiting are reported instead of retried, and the floor returns to the user once the attempts are used up. Interrupting cancels a pending retry.
- `DrylVoiceRun` (Agents 0.17.1) — Every continuation decision can now be traced: set `window.__drylVoiceDebug = true` before starting a session and the data channel reports each turn's outcome and why it did or did not continue. Off by default and free when off. Diagnosing a stalled session previously meant reading a channel that reported nothing at all.
- `DrylVoiceRun` (Agents 0.17.0) — An `error` event on the data channel tore down the whole session, including for complaints a live session survives. The common one is a `response.create` that raced the user starting to speak — recoverable, and indistinguishable from a dead session at the point it was handled, so a working conversation was thrown away for it. Non-fatal errors are now logged and the session continues; a session that really is gone still closes, because the transport reports that separately through `oniceconnectionstatechange`. Tool results and continuation requests additionally carry a turn guard, so neither is sent on top of a response the user's own speech already started.

### Changed
- `DRYL.Components.Agents` (Agents 0.16.1) — Minimum `Microsoft.Agents.AI` raised from 1.13.0 to 1.15.0. No API of this package changes; consumers pinned to 1.13.x need to move up with it.
- `DESIGN-01`, `DESIGN-10`, `CODE-01` — Rule scope corrected after triaging the harness's pre-existing violations. `DESIGN-01` exempts alpha-channel contexts (`mask`, `clip-path`), where a color literal is a stencil rather than a design choice. `DESIGN-10` now governs transitions and one-shot animations only; continuous `infinite` motion (spinners, shimmers, ambient drift) keeps its own rhythm and may use `linear`, while the easing tokens still bind. `CODE-01` applies to public components; internal building blocks under `Internal/` deliberately carry no `Dryl` prefix. No component code changed
- `prototype/` and `samples/` — Removed. The prototype was a proof-of-concept reference the library has long outgrown; `samples/` held no tracked demo pages. Demos live in `DRYL.Website` and are surfaced through its `ComponentCatalog`. Consumers are unaffected — neither directory shipped in either package
- Repository layout — Library projects moved to `code/`, the rules split out of `CLAUDE.md` into `harness/` with stable rule IDs, and `specs/` + `ideas/` added for spec-driven development. Consumers are unaffected: package IDs, assembly names and the `_content/DRYL.Components/…` asset paths are unchanged
- Spec structure — The fifteen spec categories are fixed in `SPEC-02` and scaffolded under `specs/`, and `scripts/check-spec-coverage.mjs` now enforces that every `Dryl*.razor` is claimed by exactly one spec. It reports `x/127 components covered`; the specs themselves are written per category in the phase that follows. Documentation and tooling only — no library code is touched, so no version is bumped
- Component folder layout — Eighteen files moved so that a component's folder matches what it is. `DrylNavGroup`, `DrylNavLink`, `DrylTabs`, `DrylTab`, `DrylStepper` and `DrylStep` left `Components/Layout/` for `Components/Navigation/`, where someone looking for tabs looks first. The five pieces of mount-once plumbing — `DrylThemeProvider`, `DrylToastProvider`, `DrylPresence`, `DrylReconnectModal`, `DrylColorModeToggle` — left `Components/Surfaces/` for a new `Components/Providers/`; they were never surfaces. `DrylDialog` and `DrylDialogProvider` joined `DrylAlertDialog` and `DrylConfirmDialog` in `Dialogs/`, so one feature no longer lives in two folders. **Consumers are unaffected:** every component declares its own `@namespace`, so no `using` changes, no type moves, no renamed parameters — the folder was never part of the public API. The timing is deliberate: the per-component specs land next and record concrete source paths, which would otherwise have to be rewritten afterwards

## [2.20.1] — 2026-07-30

Two bugs breaking the same promise: a surface belongs to the theme, and a panel belongs over the page — not inside the card it was born in.

### Fixed
- `DrylMultiSelect` — The listbox panel was clipped by the surrounding card. It was the last dropdown in the library still sitting on its own `position: absolute` panel, while `DrylSelect` / `DrylAutocomplete` / `DrylDatePicker` / `DrylTimePicker` had long since moved to `DrylPopover`. So any ancestor with `overflow` or `backdrop-filter` clipped it — on the docs site, the `overflow: hidden` example card. It now sits on `DrylPopover`, is portaled to `<body>` and positions itself against the viewport. It inherits the primitive's entrance animation along the way, plus `aria-activedescendant` and `dryl.keynav` (arrow keys no longer scroll the page while you walk the options).
- `DrylPopover` — `Block="true"` stretched the anchor but not the trigger's content. Whatever the consumer puts in `TriggerContent` is a flex item at `flex: 0 1 auto`, so it sat at its intrinsic width: a block dropdown rendered narrower than the column it was placed in. Affected `DrylAutocomplete`, `DrylDatePicker`, `DrylTimePicker` — and would have hit `DrylMultiSelect` on its way over. The rule needs `::deep`, because the trigger's children carry the *consumer's* scope attribute, not the popover's.
- **Theme awareness** — Replaced 46 hardcoded accent and semantic colours across 15 components: they were nailed down as `rgba(124, 92, 255, …)` / `rgba(248, 113, 113, …)` and stayed violet or red while `DrylThemeProvider` recoloured the rest of the surface. Now uniformly `color-mix(in srgb, var(--accent-a|--accent-b|--ai-a|--ai-b|--danger|--success|--warning) N%, transparent)`. Affected: `DrylMultiSelect`, `DrylSelect`, `DrylRating`, `DrylChipInput`, `DrylInputOtp`, `DrylInputPassword`, `DrylSlider`, `DrylValidationSummary`, `DrylSkeleton`, `DrylSpinner`, `DrylNotifications`, `DrylImage`, `DrylTimelineItem`, `DrylStepper`, `DrylCommandPalette`. AI surfaces read `--ai-a` / `--ai-b` rather than the accent tokens — the same values, but the contract the `.ai-aura` primitives use.

## [2.20.0] — 2026-07-29

The assistant gets a voice. A dock that used to be typed into can now be spoken to — same tools, same history, and without a single audio frame touching the server.

### Added
- `DrylVoiceRunner` / `DrylVoiceRun` / `DrylVoiceOptions` (Agents 0.16.0) — **New:** voice sessions over the OpenAI Realtime API. The browser holds a WebRTC connection straight to the model (microphone in, voice out, one data channel for the events); the server only mints the short-lived `ek_…` token and executes every tool call. The API key never leaves the server, and because the whole session is baked into the token, the browser can change neither the instructions nor the model nor the tool list. Configuration is C#-only — `Model`, `Instructions`, `Voice`, `Speed`, `TurnDetection`, `ReasoningEffort`, `TranscriptionModel`, `Language`, `Tools`, `IdleTimeout`, `MaxDuration`, `BaseUrl`, `SafetyIdentifier`. There is deliberately no settings UI.
- `DrylVoiceOrb` (Agents 0.16.0) — **New component:** the visible voice. Built from the existing `.ai-aura` primitives, so without a single new colour or duration; the five `AiState` values carry it like any other AI surface. The volume level stays in the browser and writes a CSS variable directly onto the element — a level travelling through interop would be sixty render passes per second for a decoration.
- `DrylCanvasDock` (Agents 0.16.0) — New `Voice` and `VoiceLabel` parameters. Given a voice run, the head grows a microphone button; while the session is live the dock becomes the voice panel: composer, suggestions and context chip step aside, and the orb, the last spoken line and an end button take their place. Without `Voice` nothing about the dock changes.
- `DrylIcon` — New `Microphone` icon (lucide: mic).

### Fixed
- `DrylCanvasDock` (Agents 0.16.0) — The dock surface was see-through. It inherited a 4% white gradient with `backdrop-filter: none` from `.glass-card` — the treatment for surfaces *in* the flow — but the dock floats over the canvas, and you could read the page straight through it. It now carries `--panel-float` and a real `--glass-fx-float` (rule 2.3). Only noticed once the voice takeover made the surface large and mostly empty.

## [2.19.0] — 2026-07-27

Two things invisible on fast machines and painful on every other one: typed characters vanished back out of input fields, and the library charged GPU work for effects nobody could see.

### Changed
- **Glass surfaces** — Frost is now charged only where it can be seen. A surface that floats over scrolling content (topbar, sidebar, popover, menu, tooltip, toast, dialog) keeps its real `backdrop-filter`; a surface in the flow (`.glass`, `.glass-card`, `.expansion`, `.alert`, `.btn-secondary`) keeps the translucent fill and drops the blur, because the page's own smooth background behind it is what the blur was blurring. Measured on the component overview: 95 frosted surfaces down to 5, GPU draw per frame 2.77 ms → 1.11 ms, with an average pixel difference of 0.84 of 255. Opt back in per app with `--glass-fx-flow`.
- **Opaque surfaces** — Removed the `backdrop-filter` from surfaces whose own background is opaque and which therefore could never show it: the table's bulk bar (on `--bg-2`) and the sticky table header (`--panel-sticky`, 0.92). A wide table charged one wasted backdrop sample per header cell; the tables page went 1.98 ms → 1.17 ms per frame with no visual change at all.
- **Floating panels are glass again** — Dialog, command palette, menu, popover, select, multi-select, autocomplete, date and time panels were opaque or near-opaque (0.95 / 0.97 / fully solid). The frost above them had 3-5% to work with, so they read as solid blocks — the dialog carried no `backdrop-filter` at all. They now sit on genuinely translucent fills (`--panel-grad`, `--panel-grad-strong`, the new `--panel-float`) with a real `--glass-fx-float` behind them. This is the tier that earns its cost: a dialog open over a page measures 0.76 → 0.97 ms per frame, and only while it is open.
- `AiState.Generated` — Now a genuine one-shot: the aura plays its bloom, holds long enough to be read, then takes itself off the surface. It used to be a resting place, so a surface that had been generated into kept a breathing halo alive for the life of the page, and a host had to remember to hand back to `None` to stop it. Hosts no longer need to — setting `Generated` and walking away is the whole contract now.

### Added
- `--glass-fx-flow` — New token controlling the frosting of in-flow surfaces. Defaults to `none`; set it to `blur(var(--glass-blur)) saturate(140%)` to give every card its backdrop blur back.
- `--glass-fx-float` — New token carrying the frosting recipe for floating surfaces (`blur(24px) saturate(160%)`), so every panel that floats over content frosts identically.
- `--panel-float` — New token: the translucent fill for floating flat panels (menu, popover, select, date and time panels).

### Fixed
- **Every live-bound field** — Characters typed while a keystroke was in flight were swallowed. A live-bound field renders as `value` + `oninput`, so the server writes its own copy of the text back on every keystroke; over a real network that copy arrives stale and overwrites what was typed in the meantime, and the next keystroke builds on the damaged text. Measured over a 300 ms round trip, "generiere mir folgende View" arrived as "geneilew". The browser now keeps a short history of the values a field locally held and drops a write that repeats an older one — a late echo of a keystroke already superseded. Programmatic writes (clearing a composer after send, filling a field from a picked suggestion, a server-side correction) are not echoes and still apply. Affects `DrylInputText`, `DrylTextarea`, `DrylInputPassword`, `DrylInputNumber`, `DrylInputMask`, `DrylInputOtp`, `DrylSlider`, `DrylAutocomplete`, `DrylChipInput`, `DrylChatComposer`, `DrylCommandPalette` and `DrylTable`'s search and column filters.
- `DrylInputOtp` — Digits landed in the wrong boxes. Moving the caret to the next box was a server round trip, so every digit typed before the answer came back overwrote the previous one: `123456` arrived as `16`. Caret movement between boxes (advance, backspace walk-back, arrow keys) now happens in the browser.

### Added
- `data-dryl-input` — Opt-in marker for the echo guard above. DRYL's own fields carry it; an app with its own live-bound `<input>` or `<textarea>` can add the attribute to get the same protection.

## [2.18.0] — 2026-07-26

Two gaps that showed up while building a real control centre: a form could not hold long text, and the dock belonged exclusively to itself.

### Added
- `DrylCanvas` — New catalog node type `textarea`: the multi-line sibling of `inputText`, with `rows` (2..20, default 4). A form in an artifact can now hold a Markdown body or a long description instead of squeezing it into a single line.
- `CanvasPrompt.SchemaText` (Agents 0.15.0) — One line for the new `textarea` type, plus the guidance that decides which of the two a generation reaches for.
- `DrylCanvasDock` (Agents 0.15.0) — New `Actions` slot: host controls in the dock head, left of the log toggle. The dock brought stop and reset for nobody, so every host that wanted them had to put them somewhere else on the page — which is exactly the chrome the dock exists to remove.
- `DrylCanvasDock` (Agents 0.15.0) — New `Suggestions` slot above the composer, for ready-made prompt chips. On a workspace page there is no empty state left to carry them.
- `AddDrylCanvasDocumentStore<TStore>` — New optional `ServiceLifetime`. A store that separates documents per user has to read the signed-in user, which a singleton cannot do — so the only lifetime on offer was the one a real host cannot use.

### Fixed
- `DrylCanvasRun` — Started at `Thinking`. Right for an agent run, which starts because someone asked; wrong for a canvas, which is created empty and may never be generated into. A restored document showed an aura claiming to think, and nothing was ever coming to settle it.
- `DrylCanvasDock` — The status line said `Working…` for an idle run that holds a spec. An artifact nobody is working on is `Ready`, whether a generation or a document store put it there.
- `DrylCanvasDock` — A long host `Status` squeezed the AI indicator and the log/collapse buttons out of the head instead of truncating itself: flexbox shrinks every sibling proportionally, and the indicator and the tooltip-wrapped buttons are child-component output, so only a `::deep` rule can reach them.
- `DrylCanvasDock` — The selection chip's type badge wrapped mid-word (`butto/n`) because label and badge shared the row with no flex rules.
- `DrylCanvas` — A `list` or `keyValue` node carrying a data binding was rejected for having no literal entries, although the data prompt offers both as `rows` targets and the source supplies the entries at runtime. `dataGrid` had it right all along.
- `CanvasDataPrompt` — The block never said that `kpi` cannot bind. It is the obvious node for a row of figures, so a model honouring A3 built an empty one with no way out.

## [2.17.1] — 2026-07-26

Sidequest R — **Responsive**. An artifact now knows how wide it really is: the canvas body is a container context, no widget measures against the viewport any more, and the donut fits its slot instead of overflowing it.

### Fixed
- `DrylDonutChart` — The wheel was always as wide as it was tall (`Height`, default 260 px) regardless of its slot, and overflowed both sides of any narrower container (measured: a 220 px wheel in a 200 px slot, 10 px over each edge). It now takes `min(height, available width)` — segments, tooltip anchors and the centre scale with it.
- `DrylCanvas` — The canvas body is a named container context (`canvas`): nodes size themselves against the canvas's width, not the viewport's — the same spec sits in a narrow chat column one moment and full-screen a morph later.
- `DrylCanvas` — No more sideways scrolling: chart tooltips, which are laid out even while hidden, had pushed the body's scroll width past its own width (330 vs 329 at 375 px, 322 vs 318 in a 320 px slot) and offered a scroll to a bubble the canvas clips at its edge anyway. A widget with genuine horizontal needs still scrolls inside itself.

## [2.17.0] — 2026-07-26

Canvas Platform, phase 6 — **Direct Manipulation**. Describing a change is not always the shortest way to make one. Hand the canvas a `CanvasSelection` and its elements become pickable — by click or by keyboard, at the cost of exactly one tab stop for the whole artifact. The selected element carries a toolbar: prompt about it, pin it, duplicate it, remove it, drag it into another slot. A pin is an instruction to the AI author, not a freeze of the widget: the patcher refuses every AI op on a pinned node and hands the model a sentence saying why, while everything the user triggers — a data refresh, an action result, the toolbar itself — still goes through. And because every edit is one ordinary `CanvasOp`, the presence, FLIP and pulse layers animate a user's change exactly like the AI's: one op, one movement.

With this the Agents package has everything it needs for 1.0.

### Added
- **`CanvasSelection`** — The selected node of one canvas surface, shared by the renderer and the prompt dock so the user can point at an element and then talk about it: `Select`, `Clear`, `RequestPrompt`, plus `Id`, `Type`, `Label`, `Locked`, `HasSelection`, `RovingId` and the `OnChange` / `OnPromptRequested` events. Ships with `CanvasNav`, `CanvasNodeCommand` and `CanvasEdit`.
- `DrylCanvas` — New `Selection` parameter. Supplying one **is** the opt-in for direct manipulation; without it not a single attribute of the rendered markup changes. Nodes become clickable and keyboard-reachable (arrow keys walk the tree, `Home`/`End` jump, `Alt`+`↑`/`↓` reorders, `Enter` asks the dock, `Delete` removes, `Escape` deselects), the selected one shows an accent ring and a toolbar, and every selection change is announced through its own `aria-live` region.
- `DrylCanvas` — New `OnEdit` callback (`CanvasEdit`) raised after every completed direct manipulation, carrying a ready-made history label — bump your workspace's `Revision` from it and a user's edit becomes a version exactly like an AI round.
- **`CanvasNode.Locked`** (`"locked": true`) — A node the user pinned. `CanvasPatcher` refuses `setProps`, `remove` and `move` on it, plus `insert`/`move` into or out of it when it is a container, and returns a corrective model-facing reason; its descendants stay editable. The flag travels into a saved document without a schema change.
- `CanvasPatcher.Apply` — New optional `CanvasPatchAuthor` parameter (`User` by default, `Ai` from the AI patch path) — pins bind the AI author only, so a data refresh and an action result the user triggered are never blocked.
- **`CanvasLabel`** — Turns a node into the short, speakable name the toolbar, the dock's chip and every announcement all use for it.
- **`CanvasNodeClone`** — Deep-copies a subtree for "duplicate" with fresh ids and fresh interactive field names, keeping data and action bindings; a copy starts unpinned.
- `DrylChatComposer` — New `FocusAsync()` method.
- `DrylAiCanvas` — New `Selection` and `OnEdit` parameters, forwarded to `DrylCanvas`.
- `DrylCanvasDock` — New `Selection` parameter: a context chip naming the selected element above the input, and one reference line (`id`, type, label) prefixed onto every prompt so "make it a bar chart" patches the right node. "Prompt about this element" opens a collapsed dock and focuses its composer.

### Changed
- `CanvasPrompt` — The generator contract now documents `"locked": true` in both the schema and the update-op block, so the model skips a pinned node instead of being corrected after the fact.

### Fixed
- `DrylCanvas` — A removed node is now dropped from the spec even when the host handles no `OnPurge`; it used to linger forever as an invisible, removing-flagged element.

## [2.16.1] — 2026-07-26

### Fixed
- `DrylChatComposer` — The textarea collapsed to zero height when the composer was attached inside a host that was still hidden (a `DrylCanvasDock` before its popover is shown): the auto-grow measurement read a `scrollHeight` of `0` and pinned that height until the first keystroke. The measurement is now ignored while the element has no layout, and re-run once the host reveals it.

## [2.16.0] — 2026-07-26

Canvas Platform, phase 5 — **Document**. A workspace that only lives in memory is a demo, not an application. A canvas document now serializes the whole workspace — every named view, its artifact, and which one was open — so a dashboard survives a reload, a user switch and a deployment. And because the canvas has no op log (patches mutate in place, a fresh generation replaces the tree), the version history is a snapshot ring per view: undo, redo, and "back to version N", each one morphing through the same view-transition layer a view switch uses. Persistence itself stays yours — DRYL ships the contract and an in-memory implementation and no database code at all.

### Added
- **`CanvasDocument`** — Serializes a whole `CanvasWorkspace` with a schema version: `Capture` (a deep copy that skips views already animating away, and optionally folds live field values into the nodes' `value` props), `Restore`, `ToJson`, `TryFromJson` and `AsTemplate`. Data bindings travel with the document, the numbers do not — a restored document asks the host's registered sources for fresh values. A document written by a newer build is refused with a message that names both schema versions rather than being half-read.
- **`CanvasHistory`** — The per-view snapshot ring behind undo and redo: `Record` (a snapshot identical to the current one is dropped, so a round that changed nothing never fills the ring), `Undo`, `Redo`, `Restore(index)`, `Clear`, plus `Entries`, `Position`, `CanUndo` and `CanRedo`. Recording after an undo truncates the redo branch. Reachable per view as `CanvasView.History`.
- `CanvasWorkspace` — New `Commit`, `Undo`, `Redo`, `RestoreVersion`, `CanUndo` and `CanRedo`, all about the active view; each raises `OnChange` exactly when it actually changed something.
- **`ICanvasDocumentStore`** + `InMemoryCanvasDocumentStore` + `CanvasDocumentInfo` — the persistence contract (`SaveAsync` / `LoadAsync` / `ListAsync` / `DeleteAsync`), task-based so the same interface works over HTTP or `localStorage` on WebAssembly. Register with `AddDrylCanvasDocumentStore()`, or `AddDrylCanvasDocumentStore<TStore>()` for your own — neither ever overwrites an existing registration.
- `DrylCanvasWorkspace` — New `ShowHistory`, `Revision` and `RevisionLabel` parameters: undo, redo and a version-history popover in the view bar. A changed `Revision` commits a version of the active view; every history step runs through `IDrylViewTransition`, so the artifact morphs instead of blinking, and announces itself over `aria-live`. With history on, the bar also shows for a single view — one artifact still deserves an undo.
- `DrylCanvasWorkspace` — New `AutoSave`, `AutoSaveDelayMs`, `DocumentId`, `DocumentIdChanged`, `DocumentTitle` and `OnSaved` parameters: debounced saving against the registered store. A store that throws is swallowed, never surfaced into the circuit — a broken store must not take a running dashboard down.
- `DrylIcon` — New `Undo`, `Redo` and `History` icons.

### Changed
- `DrylCanvasWorkspace` — The view bar no longer scrolls as a whole: the chips scroll inside a new `.ws-chips` element while the tool group stays put, so undo and redo remain reachable at 375 px. Custom CSS that targeted `.ws-bar` for the scrolling row (or `.ws-bar.is-ink-ready`) must move to `.ws-chips`.

## [2.15.0] — 2026-07-26

Canvas Platform, phase 4 — **Catalog**. Nine new node types, and with them the shapes a real line-of-business dashboard used to miss: a sortable, searchable, paged data grid; a form that bundles its fields into one command; a KPI row, lists, key/value pairs, collapsible sections, images, code and an empty state. Every one of them renders through components DRYL already ships — no new component, no new token, no new animation.

### Added
- Canvas catalog — **`dataGrid`**: the interactive big brother of `table`, rendered as a `DrylTable`. `columns` (1–12), optional literal `rows` (max 100), plus `sortable` (default true), `filterable`, `searchable` and `pageSize` (default 10, max 100; paging only appears once there is more than one page). Bind it to a rows source and it takes up to 1000 rows. On a canvas narrower than the grid it scrolls sideways inside its own container rather than squeezing cells to one glyph per line.
- Canvas catalog — **`form`**: a container whose `action` binding sits on the container itself. The interactive nodes inside it become one command with one rendered submit button; `required` field names are checked before the handler is called, and a field that failed shows an inline hint that clears the moment the user edits it. The A4 guarantee is untouched — submitting is still something only a person does.
- Canvas catalog — **`kpi`** (a row of 1–6 compact stats with count-up), **`list`** (up to 50 title/text/icon entries), **`keyValue`** (up to 20 label/value pairs, one or two columns), **`accordion`** (collapsible sections, exactly one child per label, optional `open` index), **`image`** (with required `alt`; `src` must start with `https://`, `/` or `data:image/`), **`code`** and **`emptyState`**.
- `CanvasData` rows sources now fill `dataGrid`, `list` and `keyValue` as well as `table` — one source, four presentations. A `keyValue` needs exactly two columns and says so at the node when it does not get them. Per-type ceilings: table 30, dataGrid 1000, list 50, keyValue 20, each with the existing truncation notice.
- `CanvasCatalog.KnownTypes` — **New property.** The generator's schema is checked against it by a test, so a type can never exist in the catalog without the model being told about it, or vice versa.

### Changed
- An `action` binding may now sit on a `form` as well as on a `button` — the widening phase 2 announced. Anything else is still rejected with a corrective sentence.
- `CanvasPrompt.SchemaText` (Agents 0.13.0) — One line per new type, plus the guidance that decides the expensive cases: `table` for small static tables and `dataGrid` for bound or larger data, one `form` instead of a button per field. A test now caps the schema at 4500 characters; the next type to be added has to negotiate with that limit rather than quietly widen every generation.
- `CanvasPrompt.LayoutBudget` (Agents 0.13.0) — Constrains `dataGrid` columns and `kpi` tiles per width step, the way it already constrained `table` and `stat`.
- Canvas data prompt — The shape map now reads `rows -> table|dataGrid|list|keyValue`, including the keyValue two-column rule.

## [2.14.1] — 2026-07-25

### Fixed
- `DrylCanvasWorkspace` — Opening/closing views in quick succession could kill the circuit: the view bar lives inside a `DrylPresence`, so the gliding-indicator interop could reach an element that had already left the DOM mid-exit, and `ResizeObserver.observe` threw. `dryl.motion.moveIndicator` now ignores anything that is not a live element, and the workspace tolerates the race and re-attaches on the next render.

## [2.14.0] — 2026-07-25

Canvas Platform, phase 3 — **Workspace + Prompt Dock**. A page is no longer one canvas and a chat column next to it: a `DrylCanvasWorkspace` holds named views with exactly one visible, and a `DrylCanvasDock` sits in the corner as a command bar. The AI can open a view for a new subject instead of overwriting the artifact the user is looking at — which is the difference between a tool and a chat toy.

### Added
- `DrylCanvasWorkspace` — **New component.** Named canvas views, exactly one of them large; the view bar carries the same gliding gradient indicator as `DrylTabs`, and switching runs through `IDrylViewTransition`, so the surface morphs instead of snapping. A single view gets no bar at all. Chips close with an exit animation, keyboard is ←/→/Home/End plus `Delete`; the `View` slot decides what renders (typically a `DrylAiCanvas`), otherwise the workspace renders a plain `DrylCanvas`.
- `CanvasWorkspace` / `CanvasView` — **New state types** (`DRYL.Components.Canvas`). `Open` / `Activate` / `Close` / `Remove` / `Clear` plus `OnChange`; a view's id is the slug of its title, so re-opening "Overview" finds the view that already exists rather than adding a second one. Plain observable state a host may pre-fill from code.
- `DrylCanvasDock` — **New component** (`DRYL.Components.Agents`). The prompt dock: a `DrylChatComposer`, one line of live status derived from the run (`Building · 7 elements`, `Ready`, or the error), and the transcript only on demand — the host supplies it through the `Log` slot, so there is no second message model next to `DrylMessage`. Collapses to a single button, corners via the new `DockCorner` enum, full width below 640px. Lives in the browser's top layer (`popover="manual"`), because a `position: fixed` dock would otherwise measure itself against the nearest glass card instead of the viewport.
- `DrylCanvasRun.UseWorkspace(workspace)` — **New method.** From then on `Spec` reads and writes the active view's spec: a generation always fills the view the user is looking at, and switching views resets the interactive form state so a different artifact never inherits the previous one's field values.
- `DrylCanvasTools.Create` / `CreateReplay` — **New optional `workspace` argument.** With it the model also gets `open_view(name, brief)`, which opens (or re-opens) a named view and runs the same create generation into it; the receipt names the view. Without a workspace nothing changes — the tool is not registered and costs no prompt budget.

### Changed
- `create_artifact` — Its description now says explicitly that it replaces whatever is currently shown, and (with a workspace) points at `open_view` for a subject that should stay reachable.

## [2.13.0] — 2026-07-25

Canvas Platform, phase 2 — **Canvas Actions**. A button in an artifact triggers a typed host command instead of a chat message. The AI builds, labels and pre-fills the button; only a human press ever runs the handler — there is no tool and no code path from a model output to a command. That is what makes it safe for an artifact to offer "Release order" at all.

### Added
- `AddDrylCanvasAction(name, description, handler)` — **New DI extension.** Registers a named host command. Same shape as `AddDrylCanvasDataSource`, deliberately: the arguments are declared as a C# record and the model-facing schema is derived from it, an unsupported argument type throws at registration, a duplicate name throws, and tenant and user come from the handler's DI scope (`ctx.Services`) rather than from the spec. A parameterless overload covers commands that take no arguments.
- `CanvasNode.Action` — **New binding**, next to `data`: `"action": { "name": "order.approve", "args": { "orderId": { "$field": "order" } }, "confirm": "Auftrag wirklich freigeben?" }`. An argument is a literal or a reference to an interactive node of the same artifact — the same `$field` syntax a data parameter uses. `confirm` puts a `DrylDialog` in front of the handler. `action` is optional and only valid on a `button`; a button without one behaves exactly as it always has.
- `CanvasActionResult` — **New result type.** `Ok(message)` / `Fail(message)`, plus a fluent `Refresh(sources…)`, `Refresh(source, parameters)`, `Patch(ops…)` and `AskAi(message)`. Success is a toast, failure stays inline at the button, refreshes run through the existing data binder, and patch ops go through the existing patcher and change-pulse. `AskAi` is off by default.
- `ICanvasActionService` — **New scoped service** (`Descriptors` + the infrastructure invoker). Registered by `AddDrylCanvasAction`.
- `CanvasActionRunner` — **New per-canvas runner.** Owns each button's busy/error state, resolves the arguments, gates on the confirmation dialog, invokes the handler inside `try/catch`, and applies the result. A second press while one is running is discarded.
- `DrylCanvas` / `DrylAiCanvas` — **New `OnAction` parameter** reporting every completed action as a `CanvasActionOutcome` (action, node id, success, message). Optional: the canvas is fully functional without it.
- `CanvasInteraction.Message` — **New optional property.** `ToPromptMessage()` returns it verbatim when set, which is how an action's `AskAi(…)` reaches an existing `OnInteraction="i => _chat.Send(i.ToPromptMessage())"` wiring without a single line of host change.
- Canvas catalog — `button` accepts `"kind": "danger"`, and may omit `intent` when it carries an `action`.
- `ICanvasDataService.Invalidate(CanvasInvalidation)` — New overload that republishes a ready-made notice (an action result's refresh list, whose canonical key is already computed).

### Changed
- `CanvasCatalog.Validate(node, context)` now also checks action bindings: the action exists, it sits on a button, its arguments are complete, known and correctly typed, every `$field` resolves within the artifact, and `confirm` is a real question. Findings come back as corrective sentences in the `create_artifact` / `update_artifact` receipt, never as a hard stop.
- `DrylCanvasTools.Create` / `CreateReplay` — (Agents 0.11.0) New optional `ICanvasActionService` argument. When supplied, the registered actions are described to the generator in both prompts, including the line that it may place a button but never trigger one. With nothing registered, neither prompt nor receipt mentions actions and existing chat artifacts are untouched.

### Fixed
- `DrylCanvas` — A node's memoized validation subject dropped its `data` and `action` bindings, so a validity rule that depends on a binding could reject a perfectly good node.

## [2.12.0] — 2026-07-25

Canvas Platform, phase 1 — **Canvas Data Binding**. A canvas node reads its values from a registered host data source instead of from prompt text. Numbers stop hallucinating, stop going stale the second after they were generated, and the token cost decouples from the amount of data. Ships together with the A1 move that puts the whole renderer in this package.

### Added
- `DrylCanvas` — **New component.** Renders a `CanvasSpec` — a titled tree of curated DRYL components — as a live surface: glass card, header (title · `HeaderTools` slot · refresh · expand), body, empty state, error alert, fullscreen through the top layer. Deliberately dumb: a spec goes in, interactions come out, and where the spec came from (code, a database, a saved document, an AI generation) is the host's business. A line-of-business app can now render an artifact without referencing `DRYL.Components.Agents` at all.
- `AddDrylCanvasDataSource(name, description, handler)` — **New DI extension.** Registers a named data source. Its parameters are declared as a C# record and the model-facing schema is derived from that record's primary constructor, so there is one place of truth and IntelliSense in the handler; an unsupported parameter type throws at registration rather than when the model first uses it. A parameterless overload covers sources that take no arguments. Tenant and user come from the handler's DI scope (`ctx.Services`) and never travel through the spec.
- `CanvasData` — **New result shapes.** `Scalar` (→ `stat`, `badge`, `progress`), `Series` (→ `lineChart`, `areaChart`, `barChart`), `Segments` (→ `donutChart`) and `Rows` (→ `table`). The host thinks in data; the binder maps the shape onto whichever node type the artifact happens to use. A `Rows` result beyond the catalog's 30-row ceiling is cut and the node says so.
- `CanvasNode.Data` — **New binding.** `"data": { "source": "sales.byMonth", "params": { "year": 2026, "region": { "$field": "region" } }, "refresh": "interval:30s" }`. A parameter is a literal or a reference to an interactive node of the same artifact — one select at the top, and the dependent nodes follow without an AI turn. `data` is optional; a node without it behaves exactly as it always has.
- `ICanvasDataService` — **New scoped service.** `Descriptors` (what exists), `Invalidate(source)` and `Invalidate(source, parameters)` (the host says something moved). Registered by `AddDrylComponents()`.
- `CanvasDataBinder` — **New per-canvas binder.** Keys bindings by source plus resolved parameters, so three stat nodes on `orders.open` cost one call. Four triggers: first render, a debounced change to a referenced field, one interval timer per canvas (five-second floor), and `Invalidate`. Per key at most one load runs, a newer one cancels the older, and a late straggler is dropped.
- `CanvasPulseTracker` — **New.** The single source of truth for "this node just changed", stamped by both the AI patcher and the data binder, so a data refresh looks exactly like an AI change.
- `CanvasCatalog.Validate(node, context)` — **New additive overload.** Checks a binding's source, result shape, parameters, `$field` targets and `refresh` syntax, and returns one corrective sentence for the model's receipt. The parameterless signature is unchanged.

### Changed
- **The canvas renderer moved into this package** (roadmap A1). `CanvasSpec`, `CanvasNode`, `CanvasJson`, `CanvasCatalog`, `CanvasNodeView`, `CanvasPatch`, `CanvasPatcher`, `CanvasFormState` and `CanvasInteraction` now live in `DRYL.Components` under the namespace **`DRYL.Components.Canvas`** (they were `DRYL.Components.Agents`). **Migration:** add `using DRYL.Components.Canvas;` — or `@using DRYL.Components.Canvas` in `_Imports.razor`. Nothing else changes. See the Agents 0.10.0 note below.
- `CanvasNode.Version` is now public. It is the mutation stamp renderers memoize on; a patcher outside this package needs to bump it.
- `wwwroot/js/dryl-canvas.js` now ships from `_content/DRYL.Components/js/` (was `_content/DRYL.Components.Agents/js/`). Nothing to wire up — the component imports it itself.
- **Refresh is a movement, not a rebuild** (roadmap A8). A bound node's first load shows a `DrylSkeleton`; every later refresh keeps the node's identity and lands as the existing change-pulse, with `DrylStat.CountUp` tweening the number. A refresh that changes nothing renders nothing at all, so a dashboard on a 30-second interval never blinks. A failure after a good value keeps the value and adds a small marker whose tooltip names the source; a failure without one shows a compact inline error at that node only — a broken widget must never blow up the dashboard around it.
- `DrylCanvasRun` — (Agents 0.10.0) New `Pulse` property (`CanvasPulseTracker`) replacing the internal change-stamp table. `DrylAiCanvas` hands it to `DrylCanvas`, so an AI patch and a data refresh stamp the same tracker.
- `DrylCanvasTools.Create` / `CreateReplay` — (Agents 0.10.0) New optional `ICanvasDataService` argument. When supplied, the registered sources are described to the generator in `create_artifact` **and** `update_artifact`, and every produced binding is validated against them; findings come back as corrective sentences in the receipt, never as a hard stop. With no registered sources neither the prompt nor the receipt mentions data at all, so existing chat artifacts are untouched (roadmap A2).
- `DrylAiCanvas` — (Agents 0.10.0) Now wraps `DrylCanvas` and keeps only what is specific to an AI being the author: the run subscription, the aura, the status indicator, the announcements and the artifact-swap morph. Its public parameters are unchanged.

### Removed
- **⚠ Breaking (Agents 0.10.0).** The canvas renderer types listed under *Changed* no longer live in `DRYL.Components.Agents`. They moved to `DRYL.Components` / namespace `DRYL.Components.Canvas`; `[Obsolete]` aliases were deliberately not added. Add `using DRYL.Components.Canvas;` and the code compiles again. `DrylAiCanvas`, `DrylCanvasRun`, `DrylCanvasTools`, `CanvasPrompt` and `CanvasStreamReveal` stay in the Agents package where they were.
- `DrylCanvasRun.ChangeTickOf(id)` — (Agents 0.10.0) removed; use `run.Pulse.TickOf(id)`.

## [2.11.0] — 2026-07-25

### Added
- `DrylStat` — New `CountUp` parameter: the headline value tweens up to its new number instead of snapping — from 0 on first render, from the previous number on every change. The first number in `Value` is animated while any prefix/suffix (currency symbol, unit, `%`) rides along unchanged, and the tween always lands on exactly the string you passed. Off by default; honours reduced motion.
- `DrylIcon` — New `Maximize` and `Minimize` icons (Lucide `maximize-2` / `minimize-2`).
- `dryl.motion.countUp(el, text)` — New shared motion primitive backing `DrylStat.CountUp`. Duration reads `--dur-slow`; the easing mirrors `--ease-out`.
- `dryl.topLayer.show/hide(el)` — New helper that promotes an element to the browser's top layer via the Popover API. `position: fixed` is measured against the nearest transformed/filtered ancestor, so a "fullscreen" overlay built on it quietly fills a card instead of the viewport; the top layer has no containing block at all. Browsers without the Popover API fall back to plain fixed positioning.
- `DrylAiCanvas` — (Agents 0.9.0) New `AllowExpand` parameter (default `true`): the header offers an expand-to-fullscreen button, and the artifact *grows* into the overlay through a view transition rather than jumping. The expanded canvas really covers the viewport (top layer, see above), scrolls its body while the header stays put, and contains overscroll so the page behind stays still. `Escape` collapses it. It is an overlay, not a modal — it neither traps focus nor blocks the page. Set `false` for canvases inside a surface that owns its own layering.
- `DrylCanvasRun` — (Agents 0.9.0) New `NodeCount` property: the number of nodes in the live tree.
- `DrylCanvasRun` — (Agents 0.9.0) New `AvailableWidth` property and `ReportWidth(int)` method: the measured inline width of the surface the artifact renders into. `DrylAiCanvas` keeps it current on its own; a consumer only needs this when hosting the artifact tree outside the canvas.

### Changed
- `DrylAiCanvas` — (Agents 0.9.0) **Change-pulse:** a `setProps` patch now flashes a one-shot accent ring over the node it changed. Every patch op finally has exactly one visual — an insert enters, a move glides, a remove exits, and a content change pulses. Compositor-only (opacity + transform), reduced-motion aware.
- `DrylAiCanvas` — (Agents 0.9.0) **Live build counter:** while an artifact streams, the header status reads "Building · 14 elements" and a thin indeterminate progress line runs under the header, so the artifact visibly grows even between revealed nodes.
- `DrylAiCanvas` — (Agents 0.9.0) Canvas `stat` nodes count up: AI-authored numbers now tween on every `setProps` instead of snapping.
- `DrylAiCanvas` — (Agents 0.9.0) **The artifact generator now knows how much room it has.** The canvas measures its own body width and hands every `create_artifact` / `update_artifact` generation a matching layout budget (grid column ceiling, stat label and table column limits, chart series/label limits). The artifact generator is stateless and never sees the page, so it previously authored a three-column dashboard for a 360px phone column just as readily as for a desktop panel. The width is the canvas element's, not the viewport's — a canvas in a narrow side panel on a wide screen gets the narrow budget — and it is re-read on every tool call, so resizing, rotating or expanding to fullscreen is reflected in the next generation.

### Fixed
- `DrylGrid` — `Columns` never actually stepped down on narrow slots. The step-down rules are container queries, and a container query resolves against the nearest *ancestor* container — the grid carried `.cq` on itself, which can never match. Fixed columns now get a container-query wrapper (the same shape `DrylStack.CollapseBelow` already used), so `Columns="3"` really becomes 2 columns below 768px and 1 below 480px of available width. This was why a canvas artifact's three stats stayed side by side on a phone, one glyph per line.
- `DrylAiCanvas` — (Agents 0.9.0) A second `create_artifact` no longer replaces the artifact with a hard cut: the old tree morphs into the new one through a view transition (the "Depth Glass" mercury merge), giving the replaced artifact the exit animation it previously had no way to play. Browsers without the View Transition API — and users who prefer reduced motion — get the plain, morph-free swap.
- `DrylLineChart` / `DrylBarChart` / `DrylAreaChart` / `DrylDonutChart` — A `ValueFormat` .NET does not recognise (e.g. `"K"`, or an inner `"{value:Q}"`) now falls back to the default number format instead of throwing mid-render and taking the circuit down.

## [2.10.2] — 2026-07-25

### Changed
- Canvas prompt — (Agents 0.8.2) `valueFormat` is now documented as a `{value}` display template with examples, and duplicate node ids in a generated artifact are reported back to the model in the create receipt so it can repair them via `update_artifact`.

### Fixed
- `DrylLineChart` / `DrylBarChart` / `DrylAreaChart` / `DrylDonutChart` — `ValueFormat` now supports `{value}` templates (e.g. `"€{value} Tsd"`, `"{value}%"`, optional inner .NET format `"{value:0.0}"`) in addition to plain .NET format strings; AI-authored templates no longer render the literal `{value}` placeholder into axes and tooltips.
- `DrylDonutChart` — The tooltip/aria-label percentage is always plain-formatted, so a percent-style `ValueFormat` no longer produces duplicated `%` signs.
- `DrylAiCanvas` — (Agents 0.8.2) Nodes that stay invalid after a generation settles now show a compact error placeholder with the catalog's corrective message instead of an endless "waiting…" skeleton (the skeleton remains while streaming).
- `DrylAiCanvas` — (Agents 0.8.2) Cancelling a generation mid-stream settles the run back to idle instead of leaving the canvas stuck in "Building".
- `DrylAiCanvas` — (Agents 0.8.2) A fresh `create_artifact` resets the interactive form state, so a recycled field name no longer shows the previous artifact's user input over the new AI-provided value.
- `DrylAiCanvas` — (Agents 0.8.2) A container revealed as a streaming shell (and the root) now has its props final-synced when the stream completes — e.g. a card title that finished late now lands.

## [2.10.1] — 2026-07-24

### Added
- `DrylAiGenerate<T>` — (Agents 0.8.0) New `ThrottleMs` parameter (default 66 ≈ 15fps): fast token bursts are coalesced to this budget so structured streaming no longer fires one Blazor Server re-render (and full re-parse) per token, bounding circuit/SignalR load; a slow stream still renders every token and the final snapshot always renders. Set `0` to render on every token.
- `PartialJsonReader<T>` — (Agents 0.8.0) New `AppendRaw` / `Snapshot` split so buffering (cheap, per token) is decoupled from repair+deserialize (per render frame); `Snapshot` is memoized to skip re-parsing an unchanged buffer. `Append` still works as before.

### Changed
- `DrylAiCanvas` — (Agents 0.8.1) Canvas nodes memoize catalog validation and props deserialization on a new internal mutation stamp (`CanvasNode.Version`, bumped by patcher/reveal/purge): JSON parsing and validation now run only when a node actually changes, not on every render — during create streaming this removes O(nodes × deltas) re-parses.
- `DrylMarkdown` — Unchanged `Content` no longer re-parses through Markdig on every parent render; the parse runs only when the content actually changes.

### Fixed
- `DrylAiCanvas` — (Agents 0.8.1) A second `create_artifact` whose tree reuses node ids from the previous artifact no longer renders the old artifact's content: the canvas node's parse/validation memo now keys on node instance identity in addition to the `CanvasNode.Version` stamp, so Blazor's component reuse across whole-tree replacements cannot hit a stale memo.
- `PartialJsonReader<T>` — (Agents 0.8.0) An incomplete trailing number no longer flickers its field value → `null` → value mid-stream (e.g. while `12.5` streams as `12` / `12.` / `12.5`): the repair keeps the longest complete numeric prefix instead of dropping the field.
- `DrylAiCanvas` — (Agents 0.8.0) `create_artifact` streaming no longer flickers as the artifact fills in. Instead of replacing the whole spec and re-rendering the half-parsed tree on every token, the canvas now reveals one **complete** node at a time (recursively, leaf level): within each container the still-streaming last child is withheld — a leaf until it finishes, a container as an empty shell that fills — and already-revealed nodes keep their instance (frozen) so settled parts don't re-render or replay their reveal animation. Each finished element fades in on its own, matching the `update_artifact` choreography.

## [2.10.0] — 2026-07-22

### Added
- `DrylToolCallGroup` — New core component that collapses a run of agent tool calls into one quiet, gently-pulsing summary row instead of a heavy stack of cards; while a call runs it live-tickers the active tool name (calm Aurora aura), once settled it reads "N tool calls · Done", and it expands via a grid-rows disclosure to the individual `DrylToolCall` cards. Auto-expands when a tool errors so failures are never hidden.
- `DrylAiCanvas` — (Agents 0.6.0) Interactive chat artifacts: the AI builds and iterates a live, fully interactive composition of DRYL components next to the chat — streaming in node by node, morphing in place on updates (staged patch ops + FLIP glide), with button intents and input values routed back as structured `CanvasInteraction` events via `OnInteraction`
- `DrylCanvasTools` — (Agents) `create_artifact` / `update_artifact` chat-agent tools; each call runs a dedicated structured-streaming sub-generation (raw JSON deltas → progressive `CanvasSpec` snapshots, patch ops applied one per beat) against a consumer-supplied generator agent, plus a `CreateReplay` seam for demos/tests without a live model
- `DrylCanvasRun` — (Agents) Observable canvas handle atop `DrylRunBase`: live `Spec`, completed `Round` count, `ChangedIds` of the latest ops; a failed generation surfaces via `Error` without killing the canvas
- `CanvasInteraction` / `CanvasFormState` — (Agents) A click inside the artifact carries its intent plus a snapshot of every input value; `ToPromptMessage()` turns it into the next chat turn
- Canvas catalog — (Agents) Curated 19-type node vocabulary (stack/grid/card/tabs, markdown, stat, badge, progress, table, timeline, four chart types, four inputs, button, divider) with per-node validate-and-fallback: invalid nodes render as skeleton placeholders and the model gets a corrective tool result

### Changed
- `DrylMessage` — Composite assistant bubbles (tool calls + text + usage) now carry a consistent vertical rhythm between their stacked blocks; single-block text/markdown bubbles are visually unchanged.
- `DrylAgentToolCalls` — (Agents 0.7.0) No longer stacks every tool call as a full card; wraps them in the new `DrylToolCallGroup` so a long agent turn reads as one calm, expandable summary that tickers the running tool.

## [2.9.0] — 2026-07-18

### Added
- `dryl.motion` — New `autoFlip`/`stopAutoFlip` primitive: FLIP position-glide
  for `[data-cid]` children (powers `DrylAiCanvas` move ops); reduced-motion
  aware, transform-only.

## [2.8.3] — 2026-07-16

### Fixed
- `DrylMarkdown` — Leaving AI mode no longer snaps the layout: the glass panel
  (padding + background) that AI mode adds now glides in and out over
  `--dur-slow`, so after the aura's `--out` dissolve the text settles back into
  the bare layout instead of jumping. Honours `prefers-reduced-motion`.

## [2.8.2] — 2026-07-16

### Fixed
- **AI aura performance** — The comet no longer animates the registered
  `--ai-aura-angle` custom property (which repainted the conic gradient and
  re-ran both drop-shadows on the main thread every frame, for every visible
  aura — the main cause of the "laggy" feel on mid-range machines). The comet
  is now a dedicated `.ai-aura-comet` element: a static masked + bloom-filtered
  wrapper whose oversized conic square rotates via a compositor `transform`.
  Same vocabulary, same states, zero per-frame paint. Measured on the docs AI
  page under 8× CPU throttling: main-thread frame time freed almost entirely;
  frame rate up ~50 % overall. Side effect: the specular head's bloom (always
  intended per the design comment) now actually renders past the 1px border —
  previously the mask clipped most of it away.
- `DrylTabs` — The per-tab AI ring uses the same compositor-driven comet
  (new internal `.tab-comet` child) instead of the angle-animated `::before`.
- **Streaming sheen, Aurora drift, `.skel` shimmer** — All remaining
  `background-position` loop animations (paint per frame) replaced with
  oversized gradient strips sliding via `transform`/`translate` on the
  compositor: `.ai-aura-glow::before` (sheen), the Aurora variant's edge field
  (now two counter-phased strips on the ring's pseudos), and the skeleton
  shimmer (now on `.skel::before`; `DrylSkeleton`'s state mutations follow).
- **Retired comets stop costing** — After the Generated afterglow retires the
  comet, it now ends `visibility: hidden` so the compositor stops drawing the
  (invisible) spinning surface for the rest of the surface's life.
- **Page aurora** — `blur(70px) saturate(140%)` moved from the `.aurora`
  container onto the individual orbs, so the GPU re-filters three small
  cached orb layers instead of one oversized container surface every frame
  of the drift.

### Changed
- `--ai-aura-angle` is now legacy: still registered (consumer CSS reading it
  keeps resolving) but no longer animated by the library.

## [2.8.1] — 2026-07-13

### Fixed
- `DrylAutocomplete` — The async-search loading spinner no longer sinks to the
  bottom-right corner of the field. Two-part fix: absolutely-positioned input
  icons now center vertically (`.input-wrapper .input-icon` gains `top: 50%` +
  `translateY(-50%)`), and the spinner's positioning classes moved off the
  `DrylSpinner` root onto a neutral wrapper `<span>` — the spinner's scoped
  `.spinner-wrap` rule (`position: relative`, equal specificity, later-loading
  scoped bundle) was overriding the global `position: absolute`, pushing the
  spinner out of the field regardless of the centering fix.
- `DrylCard` — The 3D `Depth` warp no longer shows hard rectangular seams inside
  the card when the pointer nears a corner. The gloss (`.dg-sheen`) is now
  overscanned past its parallax travel and clipped back to the rounded card, so
  its own edge never slides into view.
- `DrylButton` — AI mode now uses the shared aura vocabulary (`.ai-aura-ring` /
  `-glow` / `-wash` via `DrylAuraElements` + `AuraLifecycle`) like every other
  host, replacing the old bespoke rotating-ring. Buttons now match the redesigned
  AI aura, gain graceful enter/exit and the `Aura` variant, and re-key the
  one-shot Generated wash.
- `DrylSegmentedControl` — The selected-segment glow is now theme-aware. The
  hardcoded violet `rgba(124, 92, 255, …)` halo was replaced with the themed
  `var(--accent-a)`, so it follows `DrylThemeProvider` accents and both color modes.

## [2.8.0] — 2026-07-13

### Added
- `DrylReconnectModal` — Drop-in, on-brand replacement for Blazor Server's default
  reconnect overlay. Renders the framework's `#components-reconnect-modal` element and
  drives all three states (reconnecting / failed / rejected, incl. .NET 9 `retrying` &
  `paused`) with pure CSS keyed on the framework state classes — so it works while the
  circuit is down. Glassy, animated (enter + exit, spring-glide card, live spinner),
  correct in both color modes, honours `prefers-reduced-motion`. Every message is an
  overridable parameter (`ReconnectingText`, `FailedText`, `RejectedText`,
  `RetryButtonText`, `ReloadButtonText`, `AttemptLabel`, `NextAttemptLabel`,
  `SecondsSuffix`) plus `ShowAttemptCounter` for the live `Attempt X / Y` counter.
- `dryl.css` — New `--z-reconnect` layering token (above every other layer) so the
  reconnect overlay always wins.

## [2.7.1] — 2026-07-13

### Fixed
- `DrylMainContent` — The app-shell scroll region no longer parks its vertical
  scrollbar "in the middle of the page" on wide viewports. `.main` was both the
  scroll container **and** width-capped (`max-width`) + centred, so on viewports
  wider than the cap its scrollbar floated inward from the right edge. The scroll
  container now spans the full grid track and the reading-width cap moved to a new
  inner `.main-inner` wrapper, so the scrollbar sits flush at the viewport edge on
  every page. No API change

## [2.7.0] — 2026-07-12

### Changed
- `DrylTable` — Under `Ai=Streaming`/`Generated` on a plain client-side list, a
  streaming insert now wraps its view rebuild in a same-document view transition:
  the surrounding rows **glide** down to make room for the newly-arrived rows
  instead of snapping, while the new rows keep their accent-flash entry. Reuses the
  existing `RowIdSelector` for the per-row morph identity and the shared
  `::view-transition-group` glide vocabulary — no new API. Rapid successive inserts
  coalesce (an in-flight transition is not interrupted). Falls back to the previous
  flash-only entry without the View Transition API, under `prefers-reduced-motion`,
  during prerender, and when `Virtualize`/`GroupBy`/`DataProvider` is set

### Fixed
- `DrylTable` — Row `view-transition-name`s are now scoped per table instance, so two
  morph-enabled tables on the same page (e.g. `AnimateReorder` + AI streaming) no longer
  collide on a shared row id and abort the transition with a duplicate-name error

## [2.6.0] — 2026-07-12

### Added
- `AiAura` enum (`Comet` / `Aurora`) and a shared **`Aura`** parameter on
  AI-aware components and `DrylAiScope`. Selects the aura variant and is
  scope-propagated, so a whole subtree can switch to the calmer **Aurora** for
  dense AI pages. Defaults to `Comet` (bold travelling comet); leaving it unset
  inherits the surrounding scope
- `DrylAuraElements` — shared child markup for an AI aura (comet ring, breathing
  glow, one-shot Generated wash), driven by the new `AuraLifecycle`
- New CSS tokens `--ai-core` (the comet's theme-aware specular head) and
  `--ai-strength` (light-mode aura-presence multiplier)
- `Aura` parameter added across the remaining AI-aware hosts (see Changed) —
  `DrylInputText`, `DrylInputNumber`, `DrylInputPassword`, `DrylInputMask`,
  `DrylInputOtp`, `DrylTextarea`, `DrylSelect`, `DrylMultiSelect`,
  `DrylAutocomplete`, `DrylChipInput`, `DrylDatePicker`, `DrylTimePicker`,
  `DrylSlider`, `DrylRadioGroup`, `DrylRating`, `DrylFileUpload`, `DrylDialog`,
  `DrylChatComposer`, `DrylTable`, `DrylStat`, `DrylImage`, `DrylCodeBlock`,
  `DrylTimelineItem`, `DrylDonutChart`, `DrylLineChart`, `DrylBarChart`,
  `DrylAreaChart`, `DrylExpansion`, `DrylStepper`/`DrylStep`,
  `DrylCommandPalette`, `DrylAlert`, `DrylEmptyState`, `DrylProgress`,
  `DrylSpinner`, `DrylSkeleton`, `DrylNotifications`, `DrylErrorBoundary`

### Changed
- **AI aura, redesigned** — the shared `.ai-aura*` primitive now reads by state
  *character*, not just speed. Comet (default): an even, aspect-independent base
  saum (fixing the patchy long edges wide surfaces used to show) plus a luminous
  travelling comet, with per-state colour weighting (Thinking violet-dominant,
  Streaming cyan) and a directional Streaming sheen. Aurora: a soft flowing edge
  field. `Generated` now rests as a calm afterglow (the comet retires) so a
  surface can hold an "AI was here" trace without dropping to `None`; leaving AI
  mode dissolves the aura over `--dur-slow` instead of snapping. Colour comes
  only from the AI accent tokens; `prefers-reduced-motion` keeps it static.
  Applies to every AI-aware surface
- **`Aura` variant + graceful exit now on every AI-aware host** — completes the
  redesign rollout: each host drives its aura through the shared `AuraLifecycle`
  (so leaving AI mode dissolves instead of snapping) and honours the `Aura`
  variant from an explicit parameter or a surrounding `DrylAiScope`. `DrylRating`
  now renders the full ring/glow (a new `.rating-wrapper.ai-aura` radius traces
  the stars as a pill). Off by default (`Ai="AiState.None"`) — existing call
  sites are unchanged. Special cases kept intentionally: `DrylButton` / `DrylTab`
  keep their compact conic ring and ignore `Aura` (Aurora is meaningless at that
  size); `DrylNotifications` scopes the variant per AI-provenance item (its state
  is fixed per item, so there is no per-item exit); `DrylImage` keeps its bespoke
  per-state treatment while gaining the variant + graceful exit
- `DrylMarkdown` — now inherits the shared AI-aware base, so it resolves `Ai`
  and `Aura` from a surrounding `DrylAiScope` (it previously honoured only an
  explicit `Ai`)

## [2.5.0] — 2026-07-12

### Changed
- Streaming Markdown reveal — the newest-block treatment is now a **hot→cold cooldown** instead of a travelling gradient sweep, bringing the per-word `.stream-token` cooldown to block level. The newest top-level block carries a vertical temperature gradient anchored to its box (`0deg`): its bottom line — at the writing head — glows hot in `--ai-a`, cooling upward through `--ai-b` to settled `--fg`. As the block grows, older lines rise out of the hot zone, so the text visibly "cools with the writing head"; a short one-line block reads warm throughout. The hot zone breathes gently in brightness (`stream-cooldown`, `--dur-slow`/`--ease-in-out`) to stay alive between token bursts. Because the gradient covers the block 1:1 and `background-position` is never animated, the invisibility/caret-drift trap of the old oversized swept image (2.4.1) cannot arise. Colour comes only from the AI accent tokens + `--fg`; `prefers-reduced-motion` keeps it static and readable. Applies to `DrylMarkdown` and Markdown `DrylMessage` bubbles; no API change

## [2.4.3] — 2026-07-12

### Fixed
- `DrylMarkdown` — streaming Markdown no longer crashes the circuit when a token-stream chunk boundary splits a UTF-16 surrogate pair (e.g. mid-emoji). The accumulated text is re-parsed on every chunk, and a lone surrogate at the tail made Markdig's AutoIdentifier (advanced extensions) throw `ArgumentException: String contains invalid Unicode code points` during ICU normalization of heading slugs. `DrylMarkdown` now strips unpaired surrogates before parsing (allocation-free when the text is already well-formed); the next chunk delivers the pair and the character renders normally

## [2.4.2] — 2026-07-12

### Changed
- Plain-text streaming reveal — freshly arrived words now ignite with an Aurora **cooldown glow**: each word lights up in the theme's start accent (`--ai-a`, "hot"), shifts to the end accent (`--ai-b`) as it sharpens, then the glow dies to nothing. Because words mount one after another behind the moving caret, it reads as a short glowing trail cooling in the cursor's wake. Colour comes only from the AI accent tokens, so it follows whatever the active theme derives; timing reuses the existing `--dur-slow` / `--ease-out` reveal (no new motion), and `prefers-reduced-motion` keeps it glowless. Layered onto the existing `.stream-token` blur reveal — no API change

## [2.4.1] — 2026-07-12

### Fixed
- Streaming Markdown sheen — the newest-block reveal no longer makes trailing text vanish during fast streaming. The 260%-wide gradient was `no-repeat`, so as the sheen swept, `background-position` pushed the oversized image off the block and left the trailing text uncovered; with `background-clip:text` + transparent fill those glyphs rendered fully invisible, and the tip caret (anchored after the full text) floated out past the visible edge. The gradient now tiles (`background-repeat: repeat`, seamless since both ends are `--fg`) and the keyframes travel exactly one tile, so text stays fully visible and the caret sits at the true writing head throughout the sweep

## [2.4.0] — 2026-07-12

### Added
- Streaming reveal, reworked — freshly streamed AI text no longer pops in at full opacity; it comes alive, with a small glowing violet→cyan accent dot riding the tip of the stream. Two Blazor-safe reveals share the AI motion vocabulary, both new primitives in `dryl.css` and honouring `prefers-reduced-motion`:
  - **Plain text** (`DrylMessage Text="…"` without `Markdown`) — each freshly arrived word blur-fades to crisp, staggered per word (`.stream-token`, rendered fully server-side; already-shown words never re-animate)
  - **Markdown** (`DrylMarkdown`, and Markdown `DrylMessage` bubbles) — the newest top-level block (the one being written) is filled with the moving AI gradient — a "being written right now" sheen that advances with the writing head as blocks complete; settled blocks relax to normal text
- `DrylMarkdown` — shows the newest-block streaming sheen automatically while `Ai="AiState.Streaming"`; no API change
- `DrylMessage` — plain-text bubbles show the per-word materialize while streaming, Markdown bubbles the block sheen; no API change

### Fixed
- `DrylMessage` — Streaming Markdown bubbles no longer double up the AI aura: `DrylMessage` was forwarding its `Ai` state into the nested `DrylMarkdown`, which independently drew its own ring/glow/glass surface inside the bubble that already hosts the aura, reading as a nested duplicate box. `DrylMarkdown` inside a message bubble now renders plain (`Ai` stays `AiState.None`); only the bubble carries the aura

## [2.3.0] — 2026-07-11

### Added
- `DialogOptions.AnimateHandoff` — Opt-in per dialog call: when a dialog opens while its predecessor is still closing (the sequential "agent handoff" pattern), the swap morphs through the browser's View Transition API (`IDrylViewTransition`) instead of the default CSS cross-fade. `DrylDialog`'s shell, header, body and footer each carry a matching `view-transition-name` so the outer size/position glides while the title/content/buttons cross-fade independently. `DrylDialogProvider` finalizes the outgoing dialog immediately and wraps the swap in one view transition. Off by default; falls back to the existing cross-fade automatically without View Transition support, during prerender, and under `prefers-reduced-motion`
- `DialogOptions.HandoffStyle` — Morph tier for `AnimateHandoff`, defaults to `DrylViewTransitionStyle.DepthGlass`: every named dialog element also gets `view-transition-class="dryl-depth"`, so the mercury-merge + translucency pulse plays on the swap — making the content change read clearly even when two dialogs happen to be nearly the same size. Set to `DrylViewTransitionStyle.Glide` for the cheaper shape-only morph

### Fixed
- `dryl-depth-clarify` (the DepthGlass view-transition tier) — the keyframes only animated `filter`, so the `animation` shorthand on `::view-transition-new(*.dryl-depth)` silently dropped the browser's default cross-fade-in; the new snapshot popped in at full opacity on frame one and instantly occluded the still-fading-out old one, reading as a flicker instead of a merge. Added an `opacity` ramp to the same keyframes — first hit on `DrylDialog`'s handoff morph, but the bug affected every `DepthGlass` shared-element morph (e.g. `DrylCard.ViewTransitionStyle`)

## [2.2.1] — 2026-07-11

### Changed
- `DrylTabs` — Tab content entry is now direction-aware: switching to a tab on the right slides the panel in from the right, switching back slides in from the left (reuses the shared presence keyframes; the previous subtle fade+rise remains for the first render). Honours `prefers-reduced-motion`

## [2.2.0] — 2026-07-11

### Added
- `IDrylViewTransition` / `dryl.viewTransition` — Same-document View Transition bridge: `RunAsync(mutate)` snapshots the DOM, applies the state change once the render is committed, and morphs old → new (FLIP-style position/size/opacity). Direct, morph-free fallback for unsupported browsers, prerender and `prefers-reduced-motion`; registered by `AddDrylComponents()`
- `DrylViewTransitionStyle` — `Glide / DepthGlass` morph tiers. New `--ease-viscous` easing token (view-transition pseudo-elements only) plus the `dryl-depth` "Depth Glass" CSS choreography: mercury merge filter + translucency pulse with crystalline clarity landing on `--dur-med`, before the `--dur-slow` shape settle
- `DrylCard` — New `ViewTransitionName` / `ViewTransitionStyle` parameters mark a card as a shared-element morph endpoint
- `DrylAiField` (`DRYL.Components.Agents` **0.5.0**) — Wrap any existing text-like DRYL input to give it a ✨ AI affordance: empty field → the agent generates the value, selected text → only the selection is transformed (instruction-driven or free mini-prompt). The result streams live into the field through a DOM value bridge (the inner `@bind-Value` keeps working untouched), the shared ai-aura plays via `DrylAiScope`, and the user accepts or rejects (Esc) the suggestion. One line, zero wiring: `<DrylAiField Agent="agent" Instruction="…"><DrylTextarea @bind-Value="…" /></DrylAiField>`

### Changed
- `DrylTable` — New `AnimateReorder` + `RowIdSelector` parameters: row drag-reorder (and click-to-sort) morphs rows to their new position via a view transition instead of snapping. Off by default; requires a client-side list

## [2.1.0] — 2026-07-10

### Added
- `--bar-bg` — Dedicated token for the `DrylAppBar` (flat) surface, themeable independently of the modal scrim (`--backdrop-soft`)

### Changed
- `DrylAppBar` — Flat bar now reads from `--bar-bg` instead of `--backdrop-soft`; the light-mode default is a cleaner, cool frosted-white glass (was a murky dark tint). Dark mode is unchanged

## [2.0.0] — 2026-07-10

### Added
- `DrylColorMode` — `System / Dark / Light`; `IDrylThemeService.SetModeAsync`, `CurrentMode` and the multicast `OnModeChanged` event
- `DrylThemeProvider` — New `Mode` parameter (startup value); persists explicit choices in localStorage (`dryl-color-mode`) and restores them before first paint (prerender-safe inline script, no flash)
- `DrylColorModeToggle` — Animated System / Light / Dark switcher (sun–moon morph, auto badge); reflects mode changes it didn't trigger
- Light color rendition of the full token system ("Aurora Light"): tinted near-white ground, white-glass surfaces, light-validated semantic and chart palettes (contrast-checked ≥ 3:1, scripted)
- New effect tokens for every per-mode optical detail: `--edge-hi(-strong)`, `--sheen-grad(-soft)`, `--shimmer(-strong)`, `--hover-wash`, `--press-wash`, `--line-hover`, `--backdrop(-soft)`, `--scrollbar-thumb(-hover)`, `--on-accent(-line/-hi)`, `--knob`, `--accent-fg`, `--accent-ico`, `--danger-fg`, `--success/warning/danger/info-hi`, `--depth-edge(-strong)`, `--depth-shadow`, `--panel-*`, `--code-bg`, `--code-fg`, `--grain-opacity`, `--aurora-opacity`
- `scripts/check-light-sync.mjs` and `scripts/validate-light-contrast.mjs` — dev-time guards for the light token set

### Changed
- **BREAKING:** the default color mode now follows the operating system (`prefers-color-scheme`). Apps that must stay dark regardless of the OS pin `<DrylThemeProvider Mode="DrylColorMode.Dark" />`
- All remaining hardcoded color literals in `dryl.css` and scoped styles lifted onto semantic tokens; danger alpha washes now derive from the `--danger` seed via `color-mix`
- `DrylTooltip` — The bubble is now a body-level fixed portal driven by one delegated listener in `dryl.js`: it can no longer be clipped by card overflow/backdrop-filter, and it flips to the opposite side when the preferred placement has no viewport room (app-bar tooltips open downward). The `.tt`/`.tt-bottom/left/right` CSS classes are replaced by `.tt-portal`
- App shell — `.main` centers its capped column inside the grid track instead of piling leftover space onto the right edge
- Markdown/chat code fences keep a dark surface in both modes (`--code-bg`/`--code-fg`); `DrylCodeBlock` follows the mode via its token-mapped syntax colors

## [1.5.0] — 2026-07-09

### Added
- `DrylTheme` — New optional `Charts` override (`DrylChartPalette`, `Series1`–`Series6`): themes can pin individual chart series tokens (`--chart-1`…`--chart-6`); unset slots keep the derived/default colors
- `DrylThemes` — Presets now ship curated chart palettes where their accent hue collides with a fixed series anchor: Ember swaps the amber anchor (slot 3) for cyan, Verdant swaps the green anchor (slot 4) for violet, Mono pins the full validated default palette (its slate seeds carry no usable hue)

### Changed
- Charts — `--chart-1` / `--chart-2` now follow the active theme: hue from the accent seeds, lightness/chroma normalized into the dark-validated band via relative color syntax. All six chart tokens are registered `@property` colors, so theme changes glide and engines without relative color syntax fall back to the previous fixed palette
- `DrylThemeProvider` — Runtime theme application now clears all theme-managed variables before applying the new theme, so optional overrides (AI accent, semantics, chart slots) from the previous theme no longer linger after a switch

### Fixed
- `DrylDonutChart` — Hover/focus tooltip is now anchored at the hovered slice's mid-point; previously its percentage anchors were resolved against the full-width wrapper instead of the square donut area, flinging tooltips far off the chart in wide containers and out of it in small ones (the flip-side variant was additionally dead CSS)

## [1.4.0] — 2026-07-09

### Added
- `DrylAiStream` — New `Smooth` parameter: reveals incoming text at a steady, backlog-adaptive pace instead of rendering each chunk as it arrives. Providers that buffer parts of a response (e.g. Ollama withholds a generation while parsing tool-call syntax and then delivers it in one burst) still read as a live stream; genuinely live token streams are not slowed. Off by default

### Changed
- `DrylAgentAttachments` — (Agents) When several display-tool calls arrive in one burst, the attachments now reveal staggered (first immediately, the rest cascading) so each chart/card gets its own entrance instead of all popping in a single frame

## [1.3.0] — 2026-07-09

### Added
- `DrylPresence` — New `Speed` parameter (`PresenceSpeed`: Medium / Fast / Slow) remaps the enter/exit animation onto the fixed duration tokens; default Medium is pixel-identical to before
- `DrylDisplayTools` — (Agents) Factory for six ready-made display `AIFunction` tools (`show_line_chart`, `show_area_chart`, `show_bar_chart`, `show_donut_chart`, `show_stats`, `show_timeline`); tools validate against small typed schemas and return corrective, model-facing errors so the model can retry
- `DrylAgentAttachments` — (Agents) Renders a run's display-tool calls as live DRYL components (charts, KPI stat row, timeline) inline in the chat; each validated attachment glides in via `DrylPresence` (Slow) with the shared Generated reveal

## [1.2.0] — 2026-07-08

### Added
- `DrylIcon` — New `Clock` icon
- `GenerationSnapshot<T>.Raw` — (Agents) Every snapshot now carries the raw accumulated model output (the JSON buffer so far), so UIs can show the live token stream that drives the typed value

## [1.1.0] — 2026-07-07

### Added
- `DrylLineChart` — Multi-series line chart; axes, gridlines, legend, pure-CSS hover tooltips, `Smooth` splines, `ShowMarkers`; AI-Mode
- `DrylBarChart` — Grouped or `Stacked` column chart; ≤ 24px bars, rounded data-ends, surface gaps; AI-Mode
- `DrylAreaChart` — Line chart with same-hue gradient fill to the zero baseline; `Smooth`; AI-Mode
- `DrylDonutChart` — Donut/pie with `InnerRadius`, `CenterContent` slot, per-segment CSS hover; AI-Mode
- `ChartSeries` / `ChartSegment` — Typed data records for the chart family; optional `ColorSlot` pins a series to a palette slot so filters never repaint survivors
- CSS tokens `--chart-1` … `--chart-6` — Categorical series palette, CVD-validated for the dark surface (adjacent ΔE ≥ 12, contrast ≥ 3:1)
- Responsive foundation — `Breakpoint` scale (Sm/Md/Lg/Xl), `.cq` container-query utility, and a global safety layer (media `max-width:100%`, flex `min-width:0`, word-wrap) so DRYL UIs resist horizontal overflow on small screens
- `DrylGrid` — Responsive column grid; auto-fit by default (`MinItemWidth`) or fixed `Columns` with automatic step-down; token-driven `Gap`
- `DrylContainer` — Centers content at a readable max width (`Size`) with responsive side padding so pages are never edge-to-edge on mobile
- `DrylStack` — New `CollapseBelow` (`Breakpoint?`) flips a horizontal stack to vertical below the chosen container width; off by default, no change to existing usage
- `DrylSpacer` — Layout spacer; grows to fill by default or a fixed `Size` from the spacing scale
- `DrylAspectRatio` — Holds a fixed ratio (Square / Video / Photo / Wide / Custom) for media and embeds; never exceeds its slot
- `DrylThemeProvider` — Root provider that applies a customizable color theme; place once in the root layout; renders `:root { <seeds> }` inline `<style>` for no-flash first paint (incl. Blazor Server prerender); subscribes to `IDrylThemeService.OnThemeChanged` for animated runtime switches
- `IDrylThemeService` — Runtime theme switching (`SetThemeAsync` / `SetAccentAsync`) with an animated transition; change glides over `--dur-slow` (instant under `prefers-reduced-motion`)
- `DrylTheme` / `DrylThemes` — Strongly-typed themes and curated presets (Nebula default, Ember, Verdant, Mono); set a few seed hues, DRYL derives the rest via `color-mix()`; `DrylTheme` is a composable record (`Accent`, optional `AiAccent`, optional `Semantic`)
- `--ai-a` / `--ai-b` CSS tokens — Optional separate AI accent seeds; default to the brand accent (`--accent-a` / `--accent-b`) for a unified look; set them to diverge AI surfaces from the UI accent (opt-in)
- `DRYL.Components.Agents` — New companion package integrating the Microsoft Agent Framework (`Microsoft.Agents.AI`). Experimental, independently versioned (0.1.0), decoupled from core. The core stays dependency-free
- `AddDrylAgents()` — DI extension registering `DrylAgentRunner` (scoped); call alongside `AddDrylComponents()`
- `DrylAgentRunner` — Starts agent runs and bridges them to DRYL's AI vocabulary; `Start(...)` returns an observable run, `GenerateStreamingAsync<T>(...)` streams typed structured output, `Replay(...)` drives a run from a pre-built update sequence (recorded runs / demos / tests)
- `DrylAgentRun` — Observable run handle (`State`, `Text`, `ToolCalls`, `TextStream`, `OnChange`); drives `AiState` automatically and feeds `DrylAiScope`
- `DrylToolInvocation` — Captured tool/function call with lifecycle-derived `AiState`; maps 1:1 onto the core `DrylToolCall`
- `DrylAgentToolCalls` — Renders an agent run's tool calls via the core `DrylToolCall` (full trace, or `ActiveOnly`)
- `PartialJsonReader<T>` / `JsonPartialRepair` — Tolerant partial-JSON snapshot engine for structured streaming (hold-last-good on parse failure)
- `DrylAiGenerate<T>` / `GenerationSnapshot<T>` — Streams a typed object from raw JSON tokens and renders progressive partial snapshots; mirrors `DrylAiStream`
- `DrylUiTools` — Factory for four human-in-the-loop `AIFunction` tools (`AskChoice`, `AskMultiChoice`, `RequestPermission`, `AskText`) backed by DRYL dialogs, plus an `All` collection
- `DrylAskChoiceDialog` / `DrylAskMultiChoiceDialog` / `DrylAskTextDialog` — Agent-question dialogs (Agents package) composed from core components; `RequestPermission` reuses the core `DrylConfirmDialog`
- `DrylAgentRunner.StartBuild<T>` — Starts a collaborative, iterative artifact build; framework-owned iteration guidance prompt + auto-injected `update_<T>` merge tool drive the model to refine `T` round-by-round via `DrylArtifactRun<T>`
- `DrylAgentRunner.CreateUpdateTool<T>` — Internal factory that generates the typed `update_<T>` (or custom-named) `AIFunction` tool, embedding `T`'s JSON schema in the description so the model knows the artifact shape
- `DrylArtifactRun<T>` — Observable handle for a collaborative build; live progressively-merged `Artifact` + `Round` counter atop the shared run surface
- `DrylBuildOptions` — `MaxRounds` safety cap (default 12), overridable `Guidance` prompt, custom `UpdateToolName`, and `RevealDuration` (per-round progressive-reveal target, default 1.2 s; `TimeSpan.Zero` = atomic merge)
- `DrylAiBuild<T>` / `ArtifactSnapshot<T>` — Renders the live artifact; each `update_<T>` round materializes progressively (a guided, type-as-you-go reveal) over `DrylBuildOptions.RevealDuration` — the round's new/changed fields type in while earlier fields stay stable, with the `Streaming` aura shown during the reveal (parallel to `DrylAiGenerate<T>`)
- `JsonMerge` — Deep-merge engine for partial artifact patches (objects merge recursively, arrays/scalars replace, null/absent leaves existing)
- `DrylRunBase` — Shared run plumbing (text channel, completion, stable `TextStream`, `OnChange`) extracted from `DrylAgentRun`; base for `DrylAgentRun` and `DrylArtifactRun<T>` (public surface of `DrylAgentRun` unchanged)
- `DrylPresence` — New motion primitive; defers a child's unmount until its exit animation finishes (motion.dev-style AnimatePresence). `Transition`: Fade / Scale / SlideUp / SlideDown / SlideLeft / SlideRight; `Appear`, `OnExited`
- `DrylReveal` — New motion primitive; scroll-triggered staggered entrance via IntersectionObserver. `Transition`: Fade / Rise / ScaleIn; `Stagger`, `Once`, `Threshold`
- `dryl.motion` — New JS module (`onExit`, `moveIndicator`, `observe`) powering the motion primitives; reduced-motion aware
- `--reveal-step` — New motion token (60 ms) controlling `DrylReveal`'s per-child stagger step
- `DrylTabs` — New `AnimateIndicator` parameter (default true) to opt out of the gliding underline
- `DrylDepthGlass` — New experimental glass surface that warps in 3D toward the pointer; perspective tilt + layered content/gloss parallax + travelling specular highlight + hover lift (pure CSS transforms); `Intensity` (Subtle / Medium / Strong), `Interactive`; reduced-motion aware
- `DrylCard` — New `Depth` parameter (`DepthGlassIntensity?`) turns a card into a 3D depth-warp surface (same effect as `DrylDepthGlass`); supersedes `Spotlight` when set
- `DrylCommand` / `DrylCommandArgument` — Declarative command + typed arguments hosted in `DrylCommandPalette`; one `OnRun(CommandContext)` serves click, keyboard and AI. Self-register into `ICommandRegistry`
- `ICommandRegistry` / `CommandRegistry` — Scoped registry (registered by `AddDrylComponents()`) feeding the palette from both declarative `DrylCommand`s and consumer code; de-duplicated by `Id`
- `CommandContext` / `CommandArgType` — Execution payload (typed `GetArgument<T>`, cancellation) and argument input/schema types (`Text` / `Number` / `Boolean` / `Choice`)
- `ICommandResolver` / `CommandResolution` — Narrow, AI-free seam: a resolver turns a natural-language query into one command + filled arguments, surfaced as a confirmable top suggestion (human-in-the-loop, never auto-fired)
- `DrylCommandPalette` — New `Resolver`, `HotKey`, `EmptyText`, `MaxResults` and `ChildContent` parameters; hosts `DrylCommand`s, fuzzy-matches the registry alongside the existing `Items`/`SearchProvider`, fills arguments inline, and wears the shared AI aura while a resolver thinks. Existing `Items`/`SearchProvider`/`Ai` API unchanged
- `DrylAiCommandResolver` — (Agents) `ICommandResolver` that exposes each registered command to an agent as an `AIFunction` and resolves one structured tool call with filled arguments — execution deferred to confirmation; destructive commands gated by `DrylConfirmDialog`
- `DrylAiCommandPalette` — (Agents) Convenience wrapper pre-wired with the DI-registered `ICommandResolver`
- `AddDrylCommandResolver(...)` — (Agents) DI helper registering a `DrylAiCommandResolver` from a consumer-supplied `AIAgent`
- `DrylRunBase.Error` / `DrylRunError` — (Agents) A faulted run now surfaces its terminal error (message, exception type, failing step as `Source`) instead of swallowing it; the run settles at `AiState.None` with `Error` set — the same failed-state convention `DrylToolInvocation` uses — and `OnChange` fires with the error in place
- `DrylAgentError` — (Agents) Danger alert for a run's terminal error with an optional `OnRetry` callback; slides in via `DrylPresence` the moment `Run.Error` is set and renders nothing while the run is healthy
- `DrylRunBase.Usage` / `DrylRunUsage` — (Agents) Token usage (prompt / completion / total) accumulated from every `UsageContent` update on the stream; stays null when a provider never reports numbers
- `DrylAgentUsage` — (Agents) Compact badge row showing a run's token usage; fades in on the first report, culture-invariant compact formatting (`1.2k` / `3.4M`)
- `DrylAgentRunner.StartSequential` / `StartConcurrent` — (Agents) Multi-agent flows bundled into one observable run: a sequential handoff chain feeds each agent the previous answer (the flow's `TextStream` carries the final agent's answer) while a concurrent fan-out runs every agent on the same input; per-step usage aggregates onto the flow, and a failing step settles it with the step name as `Error.Source`
- `DrylMultiAgentRun` / `DrylAgentHandoff` / `DrylAgentStep` / `DrylAgentFlow` — (Agents) Observable multi-agent flow handle atop `DrylRunBase`: named steps, each with its own child `DrylAgentRun` (text, tool calls, usage, error) plus `ActiveIndex` for the running step
- `DrylHandoffTrace` — (Agents) Living timeline of a multi-agent run: one lane per agent speaking the shared AI vocabulary (the active lane wears the ai-aura, status via `DrylAiIndicator`, the connector fills as the baton is handed on), per-lane usage badges and error alerts, and an optional `StepContent` slot for each lane's answer

### Changed
- `DrylDialogProvider` — Sequential dialogs (the AI-agent pattern of "close one, immediately open the next") now hand off smoothly: all service dialogs share one persistent backdrop whose fade is interruption-safe (opacity transition instead of a restarting animation), the outgoing dialog cross-fades out while the incoming one enters after a `--dur-fast` beat — no more double dark/blur pulse between dialogs. Each dialog renders in its own `.dialog-layer` above the shared `.dialog-backdrop`
- `dryl.css` — Accent-derived tokens (`--accent-soft`, `--accent-line`, `--glow-accent`, `--glow-soft`, body ambient glow, AI aura) now derive from seed variables via `color-mix()`; the default theme is visually unchanged
- `DrylTabs` — The active underline now glides between tabs on a spring instead of fading in per-tab (set `AnimateIndicator="false"` for the old behaviour)

### Fixed
- `DrylDialogProvider` — A rapidly closed-and-replaced dialog could get "swallowed": its exit `animationend` was lost (keyed rendering was missing, and the removal listener attached after an async interop roundtrip), leaving an invisible full-screen backdrop that ate every click and leaked the body scroll lock. Entries are now keyed by dialog id, a C#-side watchdog finalizes any exit whose animation event never arrives, and exiting overlays are `pointer-events: none` as defense in depth
- `dryl.js` — Closing a dialog no longer steals focus back from a follow-up dialog that already opened (focus is only restored if it still sits inside the closing dialog)
- `DrylDialog` — Non-fullscreen dialogs are now usable on phones: below 640px they dock to the bottom edge as a full-width sheet (top-rounded, height capped via `dvh`); dialog heights use `dvh` with a `vh` fallback so iOS Safari no longer clips the footer behind its toolbar; the footer wraps its actions instead of overflowing and respects the safe-area inset (fullscreen too)
- `DrylAspectRatio` — Fixed the ratio box collapsing to its child's content height inside a `DrylGrid`/flex row (the default `align-items: stretch` silently overrode `aspect-ratio`). The box now opts out of stretch (`align-self: start`) and any direct child fills it edge to edge
- `DrylPopover` / `DrylMenu` — Dropdown panels are now capped to the viewport width (`calc(100vw - …)`) so they can't push off the right edge of a phone screen (`DrylDialog` and `DrylToast` were already constrained)
- `DrylStepper` — A horizontal stepper now scrolls its step track on a narrow slot (each step keeps a readable min width) instead of crushing every label to an ellipsis
- `DrylTabs` — Tabs keep their size while the strip scrolls on a narrow slot (no longer squeezed)
- `DrylDescriptionList` — Multi-column lists collapse to a single column on a narrow slot (container-query driven) so values no longer squeeze on phones
- `DrylPagination` — The numbered page buttons collapse on a narrow slot, leaving first/prev/next/last and the result summary, so the bar no longer overflows on phones
- `DrylAppBar` — The top bar no longer overflows on phones: it tightens its padding and the fixed-width search shrinks to fit instead of clipping off the right edge
- `DrylCard` — Card content now wraps instead of clipping on narrow screens (rows inside a card wrap; children may shrink via the responsive safety layer)
- `DrylLayout` — The app shell now pins the sidebar and top bar in place and scrolls only the main content area. Previously the whole document scrolled, so on pages taller than the viewport the `DrylDrawer` sidebar and `DrylAppBar` scrolled away with the content instead of staying fixed
- `DrylThemeProvider` — Custom themes now also recolor element glows, focus rings, the aurora background, selection states and the dialog glow (previously only buttons/borders followed the theme)
- `DrylDialog` — Dialogs now animate out (scale + fade) on close instead of disappearing instantly; honours `prefers-reduced-motion`

## [1.0.0] — 2026-06-24

First stable release. The public API is now frozen: after 1.0.0, any rename of a
public parameter, event, enum or slot on an existing component — the surface
defined by `CONVENTIONS.md` — is a breaking change (MAJOR bump). 1.0.0 ships the
content of `1.0.0-rc.1` unchanged: the API-freeze event-name audit (board #39),
the JS-interop render-mode audit (#40) and the first wave of behavioural test
coverage for the complex/stateful surfaces (#41). A browsable per-component API
reference (#42) is published alongside it on the docs site.

### Added
- `DrylButton` — New `Class` parameter that merges extra CSS class(es) onto the button's own classes. This is also the fix for a class-clobber bug (see Fixed); a consumer's `class="..."` now binds to `Class` and is merged instead of overriding the button's identity classes. Establishes the library-wide convention (see `CONVENTIONS.md` §2) being rolled out to the remaining components
- **NuGet packaging** — `DRYL.Components` is now a publishable NuGet package with full metadata (id, description, tags, MIT license expression, project/repository URLs, icon, package README and release notes), a symbol package (`.snupkg`), XML documentation and SourceLink-enabled deterministic builds
- **Multi-target framework support** — the library now targets **net8.0, net9.0 and net10.0** (was net10.0 only), with the `Microsoft.AspNetCore.Components.Web` reference pinned per target framework
- `IDrylAiActivityService` / `DrylAiActivityService` — New scoped service (registered by `AddDrylComponents()`) that coordinates `AiState` across components keyed by operation, turning the shared AI vocabulary from a per-component visual into real orchestration. `Begin(key)` returns a disposable `IDrylAiOperation` handle (`Thinking()` / `Streaming()` / `Generated()`; `Dispose()` settles the key back to `None`); `GetState` / `Set` / `Clear` / `OnChanged` round it out. `StreamAsync(key, tokens, onToken, ct)` drives an `IAsyncEnumerable<string>` end-to-end (Thinking → Streaming on first token → Generated on completion) and always settles in a `finally`. Zero external dependency — you bring the token stream (e.g. from `Microsoft.Extensions.AI`); DRYL maps it to the existing `.ai-aura*` primitives. No new `AiState` values, colours, or `dryl.css` changes
- `IDrylAiOperation` — Disposable handle for an in-flight AI operation returned by `IDrylAiActivityService.Begin`
- `DrylAiScope` — New Intelligence component: wrap a region in `<DrylAiScope Key="...">` and every AI-aware component inside it inherits that operation's `AiState` automatically — a button, card and input light up in lockstep while the model works. Tracks `IDrylAiActivityService` by `Key`, or takes an explicit `State` override that needs no service. A component's own `Ai` parameter always wins over the scope
- `DrylAiStream` — New Intelligence component: binds an `IAsyncEnumerable<string>` token stream straight to the UI via a `RenderFragment<AiStreamContext>` (exposing `Text` + `State`), driving `AiState` automatically and settling to `SettleTo` (default `None`) after the `Generated` reveal. Optional `Key` pushes state to `IDrylAiActivityService` so a surrounding `DrylAiScope` reacts; `OnCompleted` fires with the full text. Cancels and restarts cleanly when `Source` changes (CancellationTokenSource disposed on teardown)
- `AiScope` — New cascaded context (Key + State) supplied by `DrylAiScope`, with a static `Resolve(explicitAi, scope)` that defines the one resolution rule (explicit `Ai` wins, otherwise inherit the scope) shared by every consumer
- `AiStreamContext` — New render context for `DrylAiStream`'s child content (`Text`, `State`)
- `DrylAiAware` — New base class (`@inherits DrylAiAware`) giving non-`InputBase` components the opt-in `Ai` parameter plus a cascaded `EffectiveAi` that resolves against a surrounding `DrylAiScope`
- `DrylImage` — New Data component: an intelligent, responsive image surface. Smart defaults remove the usual boilerplate — `loading="lazy"` + `decoding="async"`, an automatic `aspect-ratio` (from `Width`+`Height` or the `Ratio` enum: `Square`/`Video`/`Portrait`/`Wide`) that kills layout shift, `object-fit` cover, a shimmer skeleton while loading (reuses `DrylSkeleton`) and a stylised icon + alt fallback on error. Parameters: `Src`/`Alt` (required), `Width`/`Height`, `Fit` (`Cover`/`Contain`/`Fill`/`None`/`ScaleDown`), `Position` (`Center`/`Top`/`Bottom`/`Left`/`Right`), `Rounded` (`None`/`Sm`/`Md`/`Lg`/`Full`), `Ratio`, `Lazy`, `FallbackSrc`, `FallbackIcon`, `ShowSkeleton`, `Border`, `Shadow`. AI-native: with `Ai` set the **image area itself** reacts — `Active` washes a faint accent over it, `Thinking` drifts a violet→cyan cloud, `Streaming` sharpens from blur (drive it with `@bind`-style `Progress` 0–100 or let it run on a timer via `BlurDuration`), `Generated` reveals with a scale-in — all built only on the shared `.ai-aura*` primitives, no new colours/states/animations. `aria-live="polite"` announces state changes. Scoped CSS only
- `ImageFit` / `ImagePosition` / `ImageRounded` / `ImageRatio` enums — for `DrylImage`
- `DrylList` / `DrylListItem` — New Layout components: a token-driven replacement for ad-hoc `<ul>`/`<ol>` markup. `DrylList` chooses `Ordered` (ol vs ul), a marker `Variant` (`Default` DRYL dot / `Disc` / `Decimal` / `None` / `Dash`), a `Density` (`Compact`/`Default`/`Comfortable`) mapped to the spacing scale, and optional hairline `Dividers` between rows. `DrylListItem` takes an `Icon` (in place of the marker), `Start` / `End` slots (avatar/checkbox · badge/action), `Selected` (accent line + glass tint) and `Disabled` states, and becomes a keyboard-focusable button when given an `OnClick`. Nest a `DrylList` inside an item's content for indented sub-lists with a connector rail. Not AI-aware (a structural primitive, per CLAUDE.md §2.10)
- `ListVariant` / `ListDensity` enums — for `DrylList`
- `dryl.css` — New `.list` / `.list-item` primitives (markers via CSS counters for correct Decimal numbering across nested lists, density custom props, hairline dividers, selected / interactive / disabled states)
- `DrylIcon` — Two new icons: `Image` (lucide: image) and `ImageOff` (lucide: image-off, default `DrylImage` error fallback)
- `DrylAppBar` — New `Elevation` parameter (`Flat` default / `Raised`; Raised lifts the bar with `var(--shadow-md)` + a denser glass tint) and three optional layout slots `Start` / `Center` / `End` that switch the bar from a single flex row to a balanced three-region layout (Start and End flex equally so Center stays optically centred). New `ShowSidebarToggle` renders a desktop-visible button that collapses / expands the sidebar via the shared layout context. Fully backwards-compatible — plain `ChildContent` and the existing mobile hamburger are unchanged
- `DrylDrawer` — Upgraded to a full sidebar. New `Mode` (`SidebarMode`): `Auto` (default, the historical desktop-column / mobile-overlay behaviour), `Static` (always an in-flow column), `Collapsible` (desktop icon-rail collapse via `@bind-Collapsed`), `Pinnable` (collapse state persisted to `localStorage` via `PersistStateKey`) and `Flyout` (always an overlay; closes on `Esc` / backdrop and traps focus, reusing `dryl.modal`). The collapse is a desktop affordance — every non-`Static` mode still becomes the hamburger overlay (backdrop + focus, full labels) below 1024px. New `@bind-Collapsed`, `Width` / `CollapsedWidth` (CSS-length overrides) and pinned `Header` / `Content` / `Footer` slots (a scrolling nav area between a fixed header and footer). Backwards-compatible — `@bind-Open` + plain `ChildContent` keep working
- `SidebarMode` enum — `Auto` / `Static` / `Collapsible` / `Pinnable` / `Flyout` for `DrylDrawer.Mode`
- `AppBarElevation` enum — `Flat` / `Raised` for `DrylAppBar.Elevation`
- `DrylLayout` — New `SidebarWidth` / `SidebarCollapsedWidth` parameters (override the `--sidebar-w` / `--sidebar-collapsed-w` grid-column widths per layout) and app-shell-wide collapse coordination: it reflects the registered drawer's collapsed state onto the grid (`.is-sidebar-collapsed`) so the body reflows in step with the sidebar's icon-rail animation
- `DrylLayoutContext` — New `SidebarCollapsed`, `CanCollapseSidebar` and `ToggleSidebarAsync()` so a `DrylAppBar` button (or any consumer) can collapse the sidebar without wiring state by hand
- `dryl.css` — New app-chrome dimension tokens `--appbar-h` (60px), `--sidebar-w` (260px) and `--sidebar-collapsed-w` (56px), now consumed by `.topbar` / `.app-shell` / `.sidebar`. New `.topbar.is-raised` + `.topbar-start` / `-center` / `-end` slot primitives, `.app-shell.is-sidebar-collapsed`, and sidebar primitives `.sidebar--static` / `--flyout`, `.sidebar.is-collapsed` (icon rail), `.sidebar-header` / `-content` / `-footer`, `.sidebar-backdrop--flyout` and `.sidebar-toggle`
- `DrylNotifications` — New Feedback component: a bell trigger with an unread-count badge plus a popover inbox panel (built on `DrylPopover`) listing notifications with a leading icon chip, title, message, relative "x ago" time, unread dot, per-item dismiss, "Mark all read" and "Clear all". Empty state via `DrylEmptyState`. Works **service-driven** (bind to the new `IDrylNotificationService` — push entries from background jobs / AI completions and the badge updates live) or **controlled** (pass `Items` + `OnMarkRead` / `OnMarkAllRead` / `OnRemove` / `OnClear`). AI-aware per entry: a `DrylNotification` with `Ai != None` carries the shared `.ai-aura` (ideal for "Your report was generated" / "Agent task finished"). Scoped CSS only. Accessible bell (`aria-haspopup` / `aria-expanded` / live unread count) and `role="dialog"` panel
- `IDrylNotificationService` / `DrylNotificationService` — New scoped service (registered by `AddDrylComponents()`): `Add` / `MarkRead` / `MarkAllRead` / `Remove` / `Clear`, `Notifications`, `UnreadCount`, `OnChanged`
- `DrylNotification` — New model: `Id`, `Title`, `Message`, `Icon`, `Timestamp`, `Read`, `Ai`
- `DrylIcon` — Two new icons: `BellOff` (lucide: bell-off, notifications empty state) and `CheckCheck` (lucide: check-check, mark-all-read)
- `DrylTable` — Resizable, reorderable & pinned columns: new `ResizableColumns` adds a drag handle to each header's right edge (pointer-driven, widths reported back to .NET and persisted); `ReorderableColumns` lets users drag a header onto another — or focus it and press `Alt`+`Arrow Left`/`Right` — to reorder, with focus following the moved column. New `DrylColumn.Pinned` (`ColumnPin.Start`/`End`) freezes a column to an edge during horizontal scroll (sticky, opaque backing, edge rule), and per-column `Resizable` / `Reorderable` opt-outs (pinned columns never reorder). Reordering is confined to a pin group. Widths and order persist via `PersistStateKey`. New `dryl.table` helpers (`initColumnResize` / `disposeColumnResize` / `layoutPinned` / `focusHeader`) — no npm
- `ColumnPin` enum — `None` / `Start` / `End` for `DrylColumn.Pinned`
- `DrylColumn<TItem>` — New `Pinned`, `Resizable` and `Reorderable` parameters
- `dryl.css` — New `.tbl-pin` (+ `-start` / `-end`), `.tbl-col-resize`, `.tbl-resizing` and `.tbl-th--col-dragging` / `--col-drop-target` primitives for frozen columns, resize grips and column drag/drop
- `DrylTable` — Inline editing: new `Editable` (bool) plus a per-column `EditTemplate` (`RenderFragment<TItem>`) turn rows into inline editors that reuse the existing DRYL inputs. `EditMode` (`Row` default / `Cell`) chooses whether the whole row or a single cell edits; double-clicking a row/cell or pressing the pencil affordance starts editing, **Enter** commits and **Escape** cancels (handled on the row). Commits raise `OnRowCommitted` (`EventCallback<RowEditEventArgs<TItem>>`); `OnRowCancelled` carries the original row. An optional `CloneRow` (`Func<TItem,TItem>`) edits an isolated working copy so cancel reverts cleanly. Editable cells get the first editor auto-focused via a tiny `dryl.table.focusFirstEditor` helper (no npm); commit/cancel/pencil buttons carry `aria-label`s. Client-only — ignored (with a console warning) under `DataProvider`
- `TableEditMode` enum — `Row` / `Cell` granularity for `DrylTable` inline editing
- `RowEditEventArgs<TItem>` — New record (`Item` original / `EditedItem` working copy) carrying a committed `DrylTable` inline edit
- `DrylColumn<TItem>` — New `EditTemplate` parameter supplying the inline editor for a column
- `dryl.css` — New `.tbl-row--editing`, `.tbl-td-editing` and `.tbl-edit-btn` (+ `--commit` / `--cancel`) primitives for the inline-editing row, editor cell and commit/cancel/pencil affordances
- `dryl.js` — `dryl.table` gains `focusFirstEditor` (focuses + selects the first control in the editing row)
- `DrylSegmentedControl<TValue>` / `DrylSegment<TValue>` — New Inputs components: a compact iOS-style segmented switcher for exclusive view / mode selection in toolbars and headers (List / Board / Calendar, Day / Week / Month). A glass track holds equal-width segments (CSS grid, so widths stay equal even when the track shrink-wraps) with a single accent indicator that glides between them on `--ease-spring` — pure CSS, no JS. Lightweight `@bind-Value` (generic `TValue`, not an `EditForm` input) and carries no panel, unlike `DrylTabs`. `Size` (`Small`/`Medium`/`Large`), `Block`, per-segment `Icon` / `Label` / custom `ChildContent` / `Disabled`. Accessible `role="radiogroup"` + `role="radio"` with roving tabindex, Arrow/Home/End keyboard navigation (skips disabled), programmatic focus move, and a `:focus-visible` accent ring. Not AI-aware (a neutral mode switch, per CLAUDE.md §2.10). Scoped CSS only — no `dryl.css` changes
- `SegmentedSize` enum — `Small` / `Medium` / `Large` for `DrylSegmentedControl`
- `DrylTypo` — New Layout component: a strongly-typed typography primitive. `Variant` (`H1`/`H2`/`H3`/`H4`/`Lead`/`Body`/`Caption`/`Eyebrow`) drives the look while `As` independently chooses the rendered HTML tag, so an H2-styled heading can be a semantic `<h1>`. `Color` maps to the `--fg*` tokens, plus `Align` and a `Gradient` flag (reuses the shared `.gradient-text` primitive). Not AI-aware. New scoped `.typo-*` classes mirror the dryl.css type scale so the look rides a class, independent of the tag
- `DrylStack` — New Layout component: a flex layout primitive replacing ad-hoc `.row`/`.col`/`.between` markup. `Direction` (`Vertical`/`Horizontal`), token-driven `Gap` (`None`…`Xxl` → `--sp-*`), `Align`, `Justify` and `Wrap`. Token-only inline styling, no CSS. Not AI-aware
- `DrylDivider` — New Layout component: a thin separating rule. `Orientation` (`Horizontal`/`Vertical`, reusing the global `.divider`/`.divider-v` primitives) plus an optional centred label via `ChildContent` for the "— or —" pattern; `role="separator"`. Not AI-aware. New scoped `.divider-labelled*` classes for the labelled variant
- `dryl.css` — New `--z-popover: 150` layering token (between `--z-modal` and `--z-toast`) so portaled `DrylPopover` panels render above page content and modals, but below toasts
- `dryl.js` — New `dryl.popover` namespace (`open` / `close`): portals a popover panel to `<body>`, positions it with `position: fixed` against the viewport (placement, flip/clamp, reposition on scroll/resize) and handles click-outside accounting for the portaled panel. Replaces `DrylPopover`'s use of `dryl.menu.attach`
- `DrylButtonGroup` — New Actions component: visually joins related `DrylButton`s into one segmented control (flattened inner corners, merged 1px borders, outer radius preserved across sizes). Works as a clustered toolbar or, with each button's `Pressed`, an exclusive toggle group (reuses the shared `btn--active` surface — no new toggle state invented). `AriaLabel`, `Block`; `role="group"`
- `DrylSplitButton` — New Actions component: a primary action joined to a caret that opens a `DrylMenu` of secondary variants (the "Save ▾ / Save & new / Save & close" pattern), composed from `DrylButton` + `DrylMenu`. `Variant` / `Size` (shared by both segments), `LeadingIcon`, `OnClick`, `MenuItems` slot, `MenuPlacement`, `MenuLabel`, `MenuAriaLabel`, `Block`, AI-aware (`Ai` on the main button); the caret is a labelled icon button
- `dryl.css` — New `.btn-group` / `.btn-group--block` and `.split-btn` / `.split-btn--block` primitives that connect adjacent buttons into a segmented outline
- `DrylErrorBoundary` — New Feedback component: a glass error-fallback surface around Blazor's built-in `ErrorBoundary`. When the protected content throws during render/lifecycle, the default unstyled markup is replaced by a danger `DrylAlert` with `Title`, `Description`, an optional dev-only collapsible stack-trace toggle (`ShowDetails`) and a retry button that recovers the boundary (`ShowRetry` / `RetryText` / `OnRetry`). AI-aware via `Ai` (the fallback carries the shared aura — ideal for failed AI blocks); `FallbackContent` fully overrides the surface and receives the caught `Exception`; public `Recover()` for programmatic recovery
- `DrylIcon` — New `Refresh` icon (lucide: rotate-ccw) for the error-boundary retry action
- `DrylTable` — New `Reorderable` (bool, default `false`) and `OnRowReordered` (`EventCallback<RowReorderEventArgs>`) enable manual row reordering via a leading grip-handle column. Drag a handle to move a row, or focus it and press `Alt`+`Arrow Up`/`Arrow Down` for a keyboard-accessible move (focus follows the moved row). The table updates its displayed order immediately and raises `OnRowReordered` so consumers can persist the new order. Requires a plain client list — ignored (with a console warning) under `Virtualize`, `GroupBy` or `DataProvider`, and the handle is disabled while a sort is active. No npm — native HTML5 drag events plus a tiny `dryl.table.focusGrip` helper
- `RowReorderEventArgs` — New record (`OldIndex` / `NewIndex`, view-relative) carrying a `DrylTable` row move
- `DrylIcon` — New `GripVertical` icon (lucide: grip-vertical) for the table reorder handle
- `dryl.css` — New `.tbl-col-grip` / `.tbl-grip` primitives and `.tbl-row--dragging` / `.tbl-row--drop-target` row states for the reorder handle and drag affordance
- `dryl.js` — New `dryl.table` namespace (`focusGrip`) restores focus to the reorder handle after a keyboard row-move
- `DrylToolCall` — New AI component: visualises a single agent tool / function call — tool name, a live status pill (`DrylAiIndicator`) and a collapsible body holding arguments / result as JSON (`DrylCodeBlock`). Status uses the shared `AiState` vocabulary (`Thinking`=running, `Streaming`, `Generated`=done); `Error` shows a danger `DrylAlert`. Stack inside a `DrylTimeline` for a full agent trace
- `DrylCitation` — New Data component: inline source-attribution chip (`[n]`) that reveals title / URL / snippet in a `DrylPopover`; for verifiable RAG answers. `Index`, `Title`, `Url`, `Snippet`; accessible `<button>` trigger
- `DrylCitationList` / `DrylCitationListItem` — New Data components: the numbered source list that complements the inline chips (`<ol>` semantics, external links)
- `DrylMarkdown` — New Surfaces component: renders Markdown (CommonMark + GFM via Markdig) into the DRYL glass aesthetic. Fenced code blocks are delegated to `DrylCodeBlock`; all other content is rendered with **raw HTML disabled** so model-authored markup is escaped rather than executed. Re-renders as tokens arrive (streaming). `Content`, `Ai`. New global `.md` / `.md-content` CSS primitives
- `Markdig` — New (and only) external runtime dependency, added to power `DrylMarkdown`. Documented exception to CLAUDE.md rule 2.8; see `THIRD_PARTY_NOTICES.md` (BSD-2-Clause)
- `DrylCodeBlock` — New Data component: glass code surface with a language label and copy-to-clipboard button (`Code`, `Language`, `ShowLineNumbers`, `Ai`). Code is rendered text-only (HTML-encoded). Consumed by `DrylMarkdown` for fenced code blocks. AI-aware (Streaming glow)
- `dryl.js` — New `dryl.clipboard` namespace (`copy`): writes text to the clipboard via the async Clipboard API with an `execCommand` fallback; returns success so callers can show copied/failed feedback
- `DrylIcon` — Three new icons: `Link` (lucide: link), `Quote` (lucide: quote), `Wrench` (lucide: wrench) for the new AI components
- `dryl.js` — New `dryl.keynav` namespace (`attach` / `detach`): suppresses default page-scroll for navigation keys on a host element. `dryl.tree` is now a backwards-compatible alias of it; `DrylSelect` reuses it for its combobox trigger
- `DrylScrollArea` — New Layout component: a container-scoped scrollable region with the DRYL thin accent scrollbar (`MaxHeight`, `MaxWidth`, `Horizontal`). Pure CSS, no JS — for sidebars, log viewers, code blocks and long lists
- `DrylKbd` — New Data component for keyboard-shortcut display: renders semantic `<kbd>` chips; single key via content (`<DrylKbd>⌘K</DrylKbd>`) or a chord via `Keys` (`Keys="@(new[]{"Ctrl","K"})"`) joined by `Separator`. Token-based styling, no JS
- `DrylTable` — New `ShowExport` (bool, default `false`) and `ExportFileName` (string, default `"export.csv"`) parameters add a CSV export button to the toolbar. The export honours the active search, filters and sort, includes only the visible columns, and (in client mode) covers the full filtered result set across all pages. No npm — download is produced via a Blob URL (`dryl.download`); a UTF-8 BOM and `InvariantCulture` number formatting keep it Excel- and locale-safe
- `dryl.js` — New `dryl.download` namespace (`text` / `csv`) triggers a client-side file download via a transient Blob URL
- `dryl.css` — New `.tbl-toolbar-action` / `.tbl-toolbar-action--auto` primitives position toolbar action buttons (e.g. CSV export)
- `DrylEmptyState` — Now AI-aware: new `Ai` parameter (`AiState`, default `None`) drives the shared aura (ring / glow / Generated wash); in AI mode the placeholder gains a glass surface so the ring frames it. Demo page extended with Thinking / Streaming / Generated examples
- `DrylButton` — New `Pressed` parameter (`bool?`, default `null`) for toggle buttons (mute / bold / filter on-off): emits `aria-pressed` and highlights the button via the new `.btn--active` surface while pressed
- `dryl.css` — New `.btn--active` primitive (accent border + glow) for pressed/toggled buttons
- `DrylPopover` — Anchored floating-panel primitive; `@bind-Open`; `TriggerContent` / `PanelContent` slots; `Placement` (BottomStart / BottomEnd / TopStart / TopEnd); `MatchTriggerWidth`; `Block`; `CloseOnClickOutside` / `CloseOnEscape`; optional glass `Surface`; exposes `PanelElement` / `AnchorElement` for panel-scoped interop
- `DrylEmptyState` — "No data" placeholder; `Icon`, `Title`, `Description`, `ActionContent` slot; `Size` (Small / Medium)
- `DrylDescriptionList` — Semantic `<dl>` key/value view; `Layout` (Stacked / Inline); `Columns`
- `DrylDescriptionItem` — Single term/value pair; `Term`, `Icon`, value content
- `DrylFormField` — Generic `<TValue>` label + required marker + hint + inline validation wrapper for any input; `For` expression binds validation messages within an `EditForm`
- `DrylValidationSummary` — Glass-styled summary of all `EditContext` validation errors; subscribes to validation-state changes
- `PopoverPlacement` enum — `BottomStart` / `BottomEnd` / `TopStart` / `TopEnd` for `DrylPopover`
- `EmptyStateSize` enum — `Small` / `Medium` for `DrylEmptyState`
- `DescriptionLayout` enum — `Stacked` / `Inline` for `DrylDescriptionList`
- `DrylSparkline` — Tiny inline-SVG trend chart (zero JS); `Line` / `Area` / `Bar`; `Width` / `Height`; `ShowLastDot`; accent-gradient stroke/fill; all coordinates formatted with `InvariantCulture`
- `DrylStat` — KPI / metric card on a glass surface; `Label`, `Value`, `Icon`, `Delta` + `Direction` (Up / Down / Neutral) chip; `Sparkline` slot; AI-aware
- `DrylTimeline` — Vertical event sequence; draws the connecting rail for child `DrylTimelineItem`s; `role="list"`
- `DrylTimelineItem` — Single event; variant-tinted marker (Default / Accent / Success / Warning / Danger), `Title`, `Timestamp`, `Icon`, body; AI-aware marker (agent step traces)
- `DrylTreeView` — Hierarchical tree; declarative `DrylTreeNode` children; `@bind-SelectedValue`; roving-tabindex focus; full WAI-ARIA tree keyboard nav (arrows expand/collapse/move, Home/End, Enter/Space); `role="tree"`
- `DrylTreeNode` — Tree node; `Text`, `Icon`, `Value`, `@bind-Expanded`, `Disabled`; chevron toggle; nests further nodes
- `SparklineKind` enum — `Line` / `Area` / `Bar` for `DrylSparkline`
- `DeltaDirection` enum — `None` / `Up` / `Down` / `Neutral` for `DrylStat`
- `TimelineVariant` enum — `Default` / `Accent` / `Success` / `Warning` / `Danger` for `DrylTimelineItem`
- `dryl.js` — New `dryl.tree` namespace: `attach` / `detach` prevent default page-scroll for tree navigation keys (Tab left untouched)
- `DrylAvatar` — User / entity face; image with initials/icon/generic fallback; `Size` (Small / Medium / Large); `Shape` (Circle / Square); presence `Status` dot (Online / Busy / Away / Offline); initials derived from `Name`
- `DrylAvatarGroup` — Overlapping avatar stack; cascades `Size` to children; `Max` collapses overflow into a `+N` tile
- `DrylBreadcrumbs` — Hierarchical navigation trail; child `DrylBreadcrumbItem` registration; custom `Separator`; `MaxItems` collapses the middle into an ellipsis; `<nav>/<ol>` semantics, last crumb `aria-current="page"`
- `DrylBreadcrumbItem` — Single crumb; `Href` (link) or plain text; optional leading `Icon`
- `DrylProgress` — Linear progress bar; determinate or `Indeterminate` sweep; `Variant` (Accent / Success / Warning / Danger); `Size` (Small / Medium / Large); `ShowLabel` percentage; `role="progressbar"` ARIA; AI-aware
- `DrylChat` — Conversation surface; scrollable message log + pinned `Footer` composer slot; `Height`; `AutoScroll` via `dryl.chat.scrollToEnd`; `role="log"` + `aria-live="polite"`; AI-aware
- `DrylMessage` — Chat bubble; `Role` (User / Assistant / System) drives alignment & styling; `Author`, `Timestamp`, avatar slot, `Typing` dots; AI-aware
- `DrylChatComposer` — Chat input; `@bind-Value`; `OnSend`; Enter sends, Shift+Enter newline, auto-grow textarea via `dryl.chat.attachComposer`; AI-aware
- `AvatarSize` / `AvatarShape` / `AvatarStatus` enums for `DrylAvatar`
- `ProgressVariant` / `ProgressSize` enums for `DrylProgress`
- `MessageRole` enum — `User` / `Assistant` / `System` for `DrylMessage`
- `dryl.js` — New `dryl.chat` namespace: `scrollToEnd`, `attachComposer` (Enter-to-send + auto-grow), `detachComposer`, `resize`
- `DrylChipInput` — Free-text tag field; chips created on Enter / comma; Backspace removes last chip; `@bind-Tags` (`IReadOnlyList<string>`); `MaxTags`; AI-aware
- `DrylRating` — Star rating input inheriting `InputBase<int?>`; configurable `MaxStars`; hover preview; `AllowClear`; `ReadOnly`; keyboard navigation (arrows, Home, End); EditForm / DataAnnotations validation; AI-aware
- `DrylInputOtp` — Fixed-box OTP/2FA code entry inheriting `InputBase<string>`; configurable `Digits` (default 6); auto-focus advance; paste-to-fill via `dryl.otp` JS helper; AI-aware
- `DrylTimePicker` — Time-only picker inheriting `InputBase<TimeOnly?>`; scrollable hour/minute panel; `Min`/`Max`; `MinuteStep` (1, 5, 10, 15, 30…); Escape/Enter keyboard support; AI-aware
- `DrylInputMask` — Masked input inheriting `InputBase<string>`; predefined `MaskType` (Phone / Iban / PostalCode / CreditCard) or `CustomPattern` (`#` = digit, `A` = letter); formatting enforced via `dryl.inputmask` JS helper (input + paste); `LeadingIcon` slot; AI-aware
- `MaskType` enum — `Phone` / `Iban` / `PostalCode` / `CreditCard` / `Custom` for `DrylInputMask`
- `dryl.js` — Three new namespaces: `dryl.otp` (focusNext, focusPrev, attach/paste), `dryl.timepicker` (click-outside attach/detach, scrollToActive), `dryl.inputmask` (format-on-input attach/detach, paste)
- `DrylIcon` — Sechs neue Icons: `Circle` (lucide: circle), `Command` (lucide: command), `Hash` (lucide: hash), `List` (lucide: list), `Sliders` (lucide: sliders-horizontal), `Upload` (lucide: upload); werden in der Demo-Navigationsleiste verwendet

### Changed
- **BREAKING (API freeze)** `DrylExpansion` — Renamed `IsOpen` / `IsOpenChanged` → `Open` / `OpenChanged` to follow the no-`Is` boolean convention (`CONVENTIONS.md` §2/§3). Update `@bind-IsOpen` → `@bind-Open`. Resolves the last of the board #39 event-name deviations
- **BREAKING (API freeze)** `DrylPagination` — Renamed the page/size events to the bindable `<Property>Changed` form (`CONVENTIONS.md` §3): `OnPageChanged` → `CurrentPageChanged` and `OnPageSizeChanged` → `PageSizeChanged`. Both pair with their property for `@bind-CurrentPage` / `@bind-PageSize`
- **BREAKING (API freeze)** `DrylTable` — Normalised pagination to match `PageSize`/`PageSizeChanged`: the current page is now the two-way bindable `Page` / `PageChanged` (replaces the notification-style `OnPageChanged`). Use `@bind-Page` to control or observe the page; `PageSize`/`PageSizeChanged` are unchanged
- `DrylButton`, `DrylCard`, `DrylMessage`, `DrylChat`, `DrylInputText`, `DrylTextarea`, `DrylAutocomplete`, `DrylSelect` — These AI-aware components now inherit their `AiState` from a surrounding `DrylAiScope` when no explicit `Ai` is set, so a single operation can light them up together. An explicit `Ai` still wins, and with no scope present behaviour is unchanged. The four non-`InputBase` ones (`DrylButton`, `DrylCard`, `DrylMessage`, `DrylChat`) now derive from the new `DrylAiAware` base class. **No public API change**
- `DrylCodeBlock` — Now syntax-highlights code server-side via a tiny dependency-free C# tokenizer (no JS, no npm — CLAUDE.md rules 2.1 / 2.8). Token colors map only onto existing DRYL tokens (keyword→`--accent-a`, type→`--accent-b`, string→`--success`, number→`--warning`, comment→`--fg-faint`, punctuation→`--fg-muted`). Languages: `csharp`, `javascript`/`typescript`, `json`, `html`/`xml`, `css`, `bash`, `sql`, `python` (with common aliases); unknown languages fall back to plain text. Every token is HTML-encoded before wrapping, so model-authored code stays injection-safe. New `Highlight` parameter (bool, default `true`) opts out to verbatim plain text. Highlighting also flows automatically through `DrylMarkdown` fenced code blocks. **No breaking change**
- `DrylMessage` — New optional `Text` (string) and `Markdown` (bool) parameters: when `Text` is set it takes precedence over `ChildContent`, and with `Markdown="true"` it is rendered through `DrylMarkdown` (formatted Markdown + code blocks) — ideal for streaming LLM output. Defaults keep existing `ChildContent` usages unchanged. **No breaking change**
- `DrylButton` — Tactile "Sheen & Spring" interaction polish: a soft light reflection sweeps across the surface on hover (all variants except Ghost), the press now drops-and-shrinks with a spring-back release (`--ease-spring`), and icons animate on hover (trailing slides forward, leading pops, icon-only scales). Leading/trailing icons gain marker classes `btn-ico-lead` / `btn-ico-trail`. All token-driven; honours `prefers-reduced-motion`. **No public API change**
- `DrylMenu`, `DrylSelect`, `DrylAutocomplete`, `DrylTimePicker`, `DrylDatePicker` — Refactored onto the shared `DrylPopover` primitive for anchoring, positioning and click-outside dismissal; the duplicated panel-positioning CSS (`position:absolute; top:calc(100% + var(--sp-1)); …`) and per-component `dryl.menu.attach` boilerplate were removed. **No public API change** — parameters, keyboard navigation, ARIA and visuals are unchanged
- `dryl.js` — `dryl.menu.focusTrigger` now also matches a trigger inside `.popover-trigger` (used by the refactored dropdowns)
- `DrylSelect` — Replaced native `<select>` element with a fully custom dropdown; API changed from `ChildContent` (`<option>` elements) to `Items` (`IEnumerable<SelectItem>`); panel and option styling now matches `DrylAutocomplete` (glass background, accent scrollbar, selected-item dot); `Placeholder` parameter added; click-outside detection via `dryl.menu.attach`; keyboard navigation (ArrowDown/Up, Enter, Space, Escape, Tab)
- `DrylNavGroup` — New `Collapsible` parameter (bool, default `false`) enables accordion-style sub-menus with CSS grid animate-in/out; `DefaultExpanded` (bool, default `true`) sets initial state; `Href` parameter makes the header a `NavLink` while a separate chevron button controls collapse; `Icon` parameter adds a leading icon to the collapsible header
- `DrylNavLink` — New `Sub` parameter (bool, default `false`) renders the item indented (`.nav-item--sub`) for use inside collapsible `DrylNavGroup` children
- `dryl.css` — New primitives for collapsible nav: `.nav-scroll` (scrollable sidebar middle area), `.nav-section-toggle`, `.nav-section-header`, `.nav-section-link`, `.nav-section-chevron-btn`, `.nav-section-chevron`, `.nav-children`, `.nav-children-inner`, `.nav-item--sub`

### Fixed
- `DrylFileUpload`, `DrylMultiSelect` — `DisposeAsync` no longer throws a `JSDisconnectedException` when the Blazor Server circuit is already gone at teardown. Both guarded the prerender case (`_jsReady`) but called `dryl.*.detach` without catching a disconnected circuit; the detach is now wrapped in `try { … } catch (JSDisconnectedException) catch (JSException)` like the other interop components. Closes the render-mode audit (board #40): all 20 JS-interop components are now verified prerender-safe (no JS before first interactive render) with a guarded, disconnect-tolerant `DisposeAsync`
- Surfaces (`DrylCard`, `DrylChat`, `DrylDialog`, `DrylMarkdown`, `DrylMessage`, `DrylPopover`, `DrylToast`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter. With this, **all 61 components that accept pass-through attributes now merge a consumer `class` instead of clobbering their identity classes** — the library-wide convention (`CONVENTIONS.md` §2) is complete
- Navigation (`DrylBreadcrumbs`, `DrylMenu`, `DrylMenuItem`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter (`DrylMenu` forwards it to its `DrylPopover`)
- Layout (`DrylDivider`, `DrylExpansion`, `DrylList`, `DrylListItem`, `DrylScrollArea`, `DrylStack`, `DrylTypo`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter (`DrylListItem` additionally now splats its `AdditionalAttributes`, previously captured but never rendered)
- Inputs (`DrylChipInput`, `DrylFormField`, `DrylValidationSummary`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter applied to its field root
- Feedback components (`DrylAlert`, `DrylEmptyState`, `DrylErrorBoundary`, `DrylNotifications`, `DrylProgress`, `DrylSkeleton`, `DrylSpinner`, `DrylTooltip`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter (`DrylErrorBoundary` forwards it to its fallback `DrylAlert`)
- Data components (`DrylAvatar`, `DrylAvatarGroup`, `DrylBadge`, `DrylCitation`, `DrylCitationList`, `DrylCitationListItem`, `DrylCodeBlock`, `DrylDescriptionList`, `DrylImage`, `DrylKbd`, `DrylPagination`, `DrylSparkline`, `DrylStat`, `DrylTable`, `DrylTableKpi`, `DrylTimeline`, `DrylTimelineItem`, `DrylTreeView`) — Same consumer-`class` clobber fix: each now exposes a merged `Class` parameter so a consumer's `class="..."` is folded into the component's own classes instead of overriding them. (`DrylTableKpi` additionally now splats its `AdditionalAttributes`, which were previously captured but never rendered)
- `DrylAiIndicator`, `DrylToolCall` — Same consumer-`class` clobber fix: both now expose a merged `Class` parameter
- `DrylButtonGroup`, `DrylSplitButton` — Same consumer-`class` clobber fix as `DrylButton`: both now expose a merged `Class` parameter so a consumer's `class="..."` is folded into the group/split-button classes instead of overriding them
- `DrylButton` — A consumer-supplied `class="..."` no longer wipes the button's own classes. Passing a class through the `@attributes` splat overrode the explicit `class="btn btn-primary …"` (Blazor's splat clobbers a same-element `class`, it does not merge), so `<DrylButton class="mt-4">` rendered `class="mt-4"` and lost all button styling. A new merged `Class` parameter now captures it (Blazor matches `class`→`Class` case-insensitively) and folds it in. The same convention is being rolled out to the other components that expose `AdditionalAttributes` without a `Class` parameter
- `DrylTable` — Persisted column widths are now formatted with `InvariantCulture`. A resized column wider than 999px previously rendered an invalid CSS width (e.g. `1.200px`) under group-separator locales such as German, collapsing the column; widths now always use a `.`-free integer pixel value
- `DrylButton` — A disabled button is now visually distinct from an enabled one. There was no `.btn:disabled` rule at all, so a disabled primary kept its full accent gradient and glow and read as active (WCAG 1.4.1 — state not conveyed). Disabled buttons are now dimmed (`opacity: 0.45`), desaturated, stripped of the accent glow, flattened (no lift) and show a `not-allowed` cursor, across all variants
- `DrylFileUpload` — AI mode (`Ai != None`) no longer draws a square-cornered ring/glow around the rounded drop zone. The wrapper had no radius, so the `.ai-aura-ring`/`.ai-aura-glow` `border-radius:inherit` resolved to `0`; the wrapper now carries `border-radius: var(--r-lg)` (matching `.file-drop`) via a stable `.file-upload-wrapper` class, so the rotating ring traces the rounded corners — mirroring the existing input/textarea/radio-group wrapper rules
- `DrylTable` — Global search bar no longer renders the magnifier icon floating outside a left-padded box (icon, gap, then placeholder text starting far inside). The `.input-icon` absolute-positioning rule was scoped to `.input-wrapper` only, so in the table toolbar's `.tbl-search` host the icon stayed inline while `.has-leading-icon` still reserved 38px of padding. `.tbl-search` now shares the same icon positioning, so the search reads as one cohesive field
- Inputs (`DrylInputText`, `DrylTextarea`, `DrylSelect`, `DrylChipInput`, `DrylInputOtp` and every component using the shared `.input`/`.textarea`/`.select` primitives) — Focused fields no longer snap their corners from `var(--r-md)` (14px) to a near-square 4px. The global `:focus-visible` rule was clobbering each component's `border-radius` with a forced `4px` (same specificity, declared later in the cascade); that declaration is removed and the outline now follows the element's own radius. The focus glow also gains a flush `0 0 0 1px var(--accent-line)` ring that fuses with the border into one crisp accent edge instead of a thin line with a detached halo
- `DrylPopover` — Panel is no longer clipped by an ancestor's `overflow: hidden` or `backdrop-filter` (e.g. a `DrylCard`/glass surface). It now portals to `<body>` and positions itself with `position: fixed` against the viewport (placement maths, viewport flip/clamp, reposition on scroll/resize in `dryl.popover`), so e.g. a `DrylCitation` chip inside a card opens fully visible above the prose. Fixes the same clipping for every consumer (`DrylMenu`, `DrylSelect`, `DrylAutocomplete`, `DrylDatePicker`, `DrylTimePicker`) and lets a popover opened inside a `DrylDialog` render above the modal. The panel wrapper is now always present (content still gated by open state) so Blazor never removes a portaled node — avoiding a Blazor-Server crash on consumer-driven close. **No public API change**
- `DrylMarkdown` — AI mode (`Ai != None`) no longer draws a sharp-cornered rectangle hugging the text. The `.md` host had no radius/surface, so the rotating ring's `border-radius:inherit` resolved to `0`; it now gets `background: var(--glass-1)`, `border-radius: var(--r-lg)` and padding so the ring frames a proper glass panel, mirroring `DrylRating` / `DrylEmptyState`
- `DrylTable` — CSV export in server mode (`DataProvider`) now exports the **full filtered result set** across all pages instead of only the currently loaded page. The export issues a dedicated `DataProvider` call carrying the active search / sort / filters with `Skip=0` / `Take=int.MaxValue`; client mode is unchanged
- `DrylSelect` — Navigation keys (Arrow Up/Down, Home/End) no longer scroll the page behind the combobox while moving the option highlight. The trigger now attaches the shared `dryl.keynav` helper (preventDefault for nav keys only; Tab / Enter / Escape stay live so focus can leave the control). Mirrors the `DrylTreeView` behaviour
- `DrylPagination` — Active page button now carries `aria-current="page"` so screen readers can identify the current page (previously only `aria-label="Page N"`, indistinguishable from the others)
- `DrylEmptyState` — Root element is now a labelled `role="region"` (`aria-label` derived from `Title`, falling back to "Empty") so assistive tech can identify and navigate to the empty state
- `DrylSelect` — `ArrowUp` now opens the dropdown when the combobox is focused but closed (highlighting the selected option, or the last option if none), matching `ArrowDown` and the ARIA combobox pattern; previously `ArrowUp` did nothing while closed
- `DrylStepper` — Step headers are now real `<button>` elements: keyboard-focusable and activatable with Enter/Space (previously plain `<div @onclick>`, unreachable by keyboard — WCAG 2.1.1). Active header carries `aria-current="step"` and a visually-hidden `aria-live="polite"` region announces the active step
- `DrylCard` — Spotlight `mousemove` listener is now removed on dispose (`dryl.spotlight.untrack`); previously the handle was always `null` so the listener leaked on every navigation away from a page using a card
- `DrylInputNumber` — No longer emits spurious `min`/`max`/`step="0"` attributes for non-nullable value types (e.g. `TValue="int"`), which made the browser reject any positive value ("Value must be 0") and the stepper increment by 0. The native constraints are now emitted only when `Min`/`Max`/`Step` are explicitly set
- `DrylFormField` — No longer renders its own validation message (the wrapped DRYL input already shows one), so errors no longer appear twice; its hint is hidden while the field is invalid
- `DrylTimePicker` — Time panel rendered outside the `.ai-aura` (`isolation:isolate`) wrapper so `backdrop-filter` blurs the page correctly instead of the parent's AI glow effects
- `DrylInputOtp` — AI aura now wraps each digit box individually (rotating gradient ring per box, box border hidden in AI mode) instead of spanning the entire group
- `DrylRating` — AI mode wrapper gets `background: var(--glass-1)` so the gradient ring frames a proper glass surface instead of floating around bare stars
- All `InputBase<T>`-derived components (`DrylInputText`, `DrylInputPassword`, `DrylTextarea`, `DrylInputNumber`, `DrylRating`, `DrylTimePicker`, `DrylInputOtp`, `DrylInputMask`, `DrylSlider`, `DrylToggle`, `DrylCheckbox`, `DrylRadioGroup`, `DrylSelect`, `DrylAutocomplete`) — overrode `SetParametersAsync` to supply a fallback `ValueExpression` when the component is used with one-way `Value="..."` or no value outside an `EditForm`; previously threw `InvalidOperationException: requires a value for the 'ValueExpression' parameter`
- `DrylIcon` — Added missing `ChevronUp` icon (lucide: chevron-up); was silently rendering an empty SVG when used in `DrylInputNumber`'s stepper
- `DrylInputNumber` — Stepper buttons are now flush with the input: wrapper uses `align-items: stretch` via `.has-stepper`, input squares off its right edge (`border-radius: var(--r-md) 0 0 var(--r-md); border-right: none`), stepper closes the shape with right-side radius; separator border syncs to input hover/focus state; buttons gain `:active` (glass-3 + accent-a) and `:focus-visible` ring; removed erroneous `has-trailing-icon` padding from the stepper mode
- `DrylDatePicker` — Empty calendar cells (leading/trailing padding days) no longer show a hover highlight; hover selector now excludes `.date-cell--empty`
- `DrylDrawer` — Sidebar navigation area is now scrollable when content overflows the viewport height; brand and Project footer remain pinned outside the scroll region

### Added
- `DrylInputPassword` — Password input with show/hide eye toggle; inherits `InputBase<string>`; EditForm / DataAnnotations validation; AI-aware
- `DrylInputNumber<TValue>` — Generic numeric input for `int`, `long`, `float`, `double`, `decimal` and nullable variants; optional `Min` / `Max` / `Step`; optional ± stepper buttons (`ShowStepper`); `inputmode="decimal"` for mobile keyboards; AI-aware; native spinners hidden in favour of custom stepper
- `DrylRadioGroup<TValue>` — Radio button group inheriting `InputBase<TValue>`; `Orientation` (`Vertical` / `Horizontal`); cascades `RadioGroupContext<TValue>` to children; EditForm validation; AI-aware (ring wraps the group)
- `DrylRadio<TValue>` — Single radio option inside `DrylRadioGroup`; receives group context via `[CascadingParameter]`; individual `Disabled` override; accessible `<label>` + visually-hidden `<input type="radio">` pattern
- `DrylMultiSelect` — Multi-selection dropdown; chip display for selected items with `MaxVisibleChips` overflow count; `@bind-SelectedValues` (`IReadOnlyList<string>`); same JS click-outside / keyboard pattern as `DrylSelect`; panel stays open on selection; AI-aware
- `DrylSlider` — Range slider inheriting `InputBase<double>`; `Min` / `Max` / `Step`; accent gradient fill tracks thumb via CSS custom property `--pct` (no JS); `ShowValue` label; AI-aware
- `DrylFileUpload` — Drag-and-drop / click-to-browse file picker built on Blazor `InputFile`; `Multiple` / `Accept` / `MaxFileSizeBytes`; drag-active glow via `dryl.fileupload.attach` JS helper; removable file list; `FilesChanged` event callback; AI-aware
- `RadioGroupOrientation` enum — `Vertical` / `Horizontal` for `DrylRadioGroup`
- `RadioGroupContext<TValue>` — Internal cascading context record used by `DrylRadioGroup` / `DrylRadio`
- `dryl.js` — `window.dryl.fileupload`: `attach` / `detach` for drag-enter/leave/over/drop event management with counter-based tracking to avoid false "drag leave" on child elements
- `dryl.css` — New primitives: `.radio-group` / `.radio-group--vertical` / `.radio-group--horizontal` / `.radio` / `.radio-input` / `.radio-control` / `.radio-label` / `.radio--disabled`; `.chip` / `.chip-text` / `.chip-remove` / `.chip-overflow` / `.multiselect-chips`; `.num-stepper` / `.num-step-btn`; `.file-drop` / `.file-drop--active` / `.file-drop--disabled` / `.file-drop-icon` / `.file-drop-title` / `.file-drop-sub` / `.file-list` / `.file-item` / `.file-item-icon` / `.file-item-name` / `.file-item-size` / `.file-item-remove`; `.slider-wrap` / `.slider-header` / `.slider-value`; native number spinner suppression (`input[type=number]::-webkit-inner-spin-button`)
- `DrylCommandPalette` — Full-screen command launcher overlay; accepts static `Items` or async `SearchProvider` (250 ms debounce); Ctrl+K / Cmd+K global hotkey; category grouping with `CommandItem.Category` (named categories alpha-sorted, ungrouped last); keyboard navigation (Arrow Up/Down, Enter, Escape); three item types: `Navigate` (router), `Action` (callback, closes palette), `AiIntent` (callback, keeps palette open); AI result panel via `Ai` parameter and `AiContent` slot; `@bind-Open` two-way binding; ARIA combobox + listbox pattern with `aria-activedescendant`, `aria-live` AI panel
- `CommandItem` / `CommandItemType` — Model classes for command palette entries (`Label`, `Description`, `Icon`, `Category`, `Type`, `Href`, `Action`, `AiAction`)
- `dryl.js` — `window.dryl.commandpalette`: `attachGlobal` / `detachGlobal` for per-instance Ctrl+K document listener (WeakMap-keyed, no leaks), `focusInput`, `scrollItemIntoView`
- `DrylAutocomplete<TItem>` — Generic combobox; `ItemsProvider` for server-side async search, `SearchFunc` for client-side filtering, `ItemTemplate` for custom option rendering, `DisplayText` converter; ARIA combobox pattern; AI-aware (`Ai` parameter signals model pre-filling the value)
- `DrylDatePicker` — Calendar panel bound to `DateOnly?`; keyboard-navigable ARIA grid (Arrow keys, PageUp/Down, Home/End, Enter/Escape); `Min` / `Max` constraints; optional date range mode via `Range` + `@bind-RangeStart` / `@bind-RangeEnd`; AI-aware
- `DrylStepper` — Multi-step wizard container (mirrors `DrylTabs` cascading pattern); variants: Horizontal / Vertical; `@bind-ActiveStep` two-way binding; compound with `DrylStep`
- `DrylStep` — Single step declaration inside `DrylStepper`; states: Pending / Active / Completed / Error; optional `Description`, `Icon` override; AI-aware (`Ai` parameter wraps the step header in the shared ai-aura ring vocabulary)
- `dryl.js` — `window.dryl.autocomplete.scrollOptionIntoView` and `window.dryl.datepicker.focusDay` helpers
- `StepperOrientation` enum — `Horizontal` / `Vertical` for `DrylStepper`
- `StepState` enum — `Pending` / `Active` / `Completed` / `Error` for `DrylStep`

### Changed
- `DrylSelect` — Now AI-aware: added `Ai` parameter (`AiState`, default `AiState.None`); native `<select>` is wrapped in `.input-wrapper` with the shared ai-aura ring, glow, and wash primitives

- `DrylSkeleton` — AI-native content placeholder; variants: Line / Text / Avatar / Card / Image / Custom; sizes: Small / Medium / Large; `Lines` and `Width` parameters; `AiState.Streaming` shifts shimmer to violet-cyan gradient to signal AI writing into placeholder blocks; `AiState.Generated` fades blocks out to reveal real content
- `DrylIcon` — new `Blocks` icon (Lucide `layout-template`) for navigation / skeleton-related UI
- `DrylMenu` + `DrylMenuItem` — Dropdown action menu anchored to any trigger; `MenuPlacement` (BottomStart / BottomEnd / TopStart / TopEnd), `Block` mode; `DrylMenuItem` supports icons, keyboard-shortcut hints, `Danger` variant, separators and section headers; fully keyboard-navigable (Arrow keys, Home/End, ESC, Tab)
- `dryl.css` — Menu primitives: `.menu-anchor`, `.menu-panel` (+ `--end`, `--top` placement modifiers), `.menu-item` (+ `--danger`), `.menu-item-shortcut`, `.menu-separator`, `.menu-header`
- `dryl.js` — `window.dryl.menu` — click-outside detection via capture-phase `pointerdown`, `focusPanel`, `navigate`, `focusTrigger`
- `DrylSpinner` — New loading indicator; variants: Ring / Dots / Pulse; sizes: Small / Medium / Large; AI-aware (`Ai` parameter drives shared AI vocabulary — spinning rate responds to Thinking/Streaming states)
- `DrylTable` — `GroupBy` parameter clusters rows under collapsible mono-styled group headers with a per-group count badge
- `DrylTable` — `DetailTemplate` slot adds a leading expand-chevron column; clicking it toggles a glass detail panel under each row
- `DrylTable` — `RowActions` slot appends a trailing per-row actions column whose clicks don't propagate to the row click handler
- `DrylTable` — `BulkActions` slot renders a floating glass action bar above the toolbar while any row is selected, with a count chip and clear-selection close
- `DrylTable` — `Virtualize` + `VirtualizeItemSize` parameters render only visible rows via `Microsoft.AspNetCore.Components.Web.Virtualization.Virtualize`; suppresses pagination, ignores grouping with a console warning
- `DrylTable` — `Height` parameter constrains the scrollable body (required for `Virtualize`)
- `DrylTable` — `StickyHeader` parameter (default `true`) keeps the header anchored to the top while the body scrolls
- `DrylTable` — `AllowColumnVisibility` parameter exposes a Settings-icon toolbar menu that toggles individual columns on and off
- `DrylTable` — `PersistStateKey` parameter persists sort, filters, page, page-size and column visibility in `localStorage` across reloads
- `DrylColumn` — `Hidden` parameter sets a column's initial visibility for the visibility menu
- `dryl.css` — Phase 3/4 primitives: `.tbl-group-header`, `.tbl-group-toggle`, `.tbl-group-chevron`, `.tbl-group-count`, `.tbl-col-expand`, `.tbl-expand-btn`, `.tbl-row-detail`, `.tbl-row-detail-inner`, `.tbl-col-actions`, `.tbl-row-actions`, `.tbl-bulk-bar` (+ `-info` / `-count` / `-label` / `-actions` / `-close`), `.tbl-wrap--scroll`, `.tbl-no-sticky`, `.tbl-col-menu-wrap`, `.tbl-col-menu-trigger`, `.tbl-col-menu` (+ `-header` / `-title` / `-close` / `-body` / `-option`)
- `dryl.js` — `window.dryl.storage` helper (`get` / `set` / `remove`) wrapping `localStorage` with graceful failure

### Changed
- `DrylTable` — Now implements `IAsyncDisposable` and uses `IJSRuntime` for the new state-persistence path

### Deprecated
<!-- Features that still work but will be removed in a future MAJOR go here -->

### Removed
<!-- Removed features go here -->

### Fixed
<!-- Bug fixes go here -->

---

## [0.1.0] — 2026-05-27

First documented state of the library. All components are in early-development status.

### Added

#### Design System
- `dryl.css` — Complete token system: colors, spacing, radii, shadows, transitions, typography
- AI-mode primitives: `.ai-aura`, `.ai-aura-ring`, `.ai-aura-glow`, `.ai-aura-wash`, `.ai-indicator`
- `AiState` enum — Shared AI state (`None / Active / Thinking / Streaming / Generated`)
- `DESIGN_TOKENS.md` — Full token reference
- `COMPONENT_PATTERNS.md` — Component anatomy and folder conventions
- `CLAUDE.md` — Contribution rules for AI agents and human contributors

#### Actions
- `DrylButton` — Primary interaction surface; variants: Primary / Secondary / Ghost / Danger; sizes: Small / Medium / Large; states: Loading, Disabled; leading and trailing icon slots; AI-Mode

#### Surfaces
- `DrylCard` — Glass surface with optional cursor spotlight; AI-Mode with rotating gradient border
- `DrylDialog` — Service-driven glass dialog; focus trap; sizes: Small / Medium / Large / FullScreen; AI-Mode (Human in the Middle)
- `DrylDialogProvider` — Root provider; placed once in `App.razor`
- `DrylToast` — Service-driven toast stack; variants: Info / Success / Warning / Danger / Ai; 6 positions; auto-dismiss with progress bar; hover-pause; AI-Mode

#### Intelligence (AI)
- `DrylAiIndicator` — Pulsing status pill; label and pulse speed adapt to `AiState`

#### Data
- `DrylBadge` — Inline status label; variants: Neutral / Accent / Success / Warning / Danger; optional dot
- `DrylIcon` — Lucide-based icon set; used by Button, Badge and others
- `DrylTable<TItem>` — Declarative data grid; global search, sort (multi-sort via Shift-click), column filters (Text / Select), pagination, row selection, KPI summary bar; optional `DataProvider` for server-side loading; AI-Mode
- `DrylColumn<TItem>` — Declarative column for `DrylTable`; `Sortable`, `Searchable`, `Filterable`; custom `CellTemplate` / `HeaderTemplate`; alignment; width
- `DrylTableKpi` — KPI summary bar for `DrylTable`
- `DrylPagination` — Standalone page navigator; First / Prev / numbers (smart-ellipsis) / Next / Last; page-size selector; "Showing X–Y of Z"

#### Inputs
- `DrylInputText` — Form-bound text input; leading and trailing icon slots; AI-Mode
- `DrylTextarea` — Auto-resizable textarea; AI-Mode
- `DrylCheckbox` — Accessible checkbox with label
- `DrylSelect` — Styled select bound to `EditForm`
- `DrylToggle` — On/off toggle switch

#### Layout
- `DrylLayout` — Root shell; CSS grid with sidebar and topbar slots; cascades layout context
- `DrylAppBar` — Sticky top bar; optional responsive drawer-toggle hamburger
- `DrylDrawer` — Sidebar; always-visible column on desktop, overlay on mobile (`@bind-Open`)
- `DrylMainContent` — Main content slot inside `DrylLayout`; handles scroll and padding
- `DrylNavGroup` — Labelled group of nav links inside `DrylDrawer`
- `DrylNavLink` — Single nav row with icon and active highlighting; supports external links
- `DrylExpansion` — Collapsible glass panel; stacked panels share borders and detach on open; AI-Mode
- `DrylTab` / `DrylTabs` — Tab bar with glass panel content

#### Feedback
- `DrylAlert` — Feedback banner; variants: Info / Success / Warning / Danger / Ai; optional title; dismissible; AI-Mode
- `DrylTooltip` — CSS-only hover tooltip; 4 placements: Top / Bottom / Left / Right

#### Services & Extensions
- `IDrylDialogService` / `DrylDialogService` — Service-driven dialog control; `ShowAsync<T>`, `ShowConfirmAsync`, `ShowAlertAsync`
- `IDrylToastService` / `DrylToastService` — Service-driven toast control
- `AddDrylComponents()` — `IServiceCollection` extension method

#### Data Models
- `SortDescriptor`, `FilterDescriptor`, `DataRequest`, `DataResult<TItem>` — Models for `DrylTable` DataProvider
- `ColumnAlign`, `ColumnFilterType` — Enums for `DrylColumn`
- `DialogOptions`, `DialogParameters`, `DialogResult`, `DialogSize` — Models for `DrylDialog`
- `ToastOptions`, `ToastParameters`, `ToastVariant`, `ToastPosition` — Models for `DrylToast`
- `InputState` — Shared state enum for input components

---

[Unreleased]: https://github.com/Zimpi/DRYL.Components/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/Zimpi/DRYL.Components/compare/v1.5.0...v2.0.0
[1.1.0]: https://github.com/Zimpi/DRYL.Components/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Zimpi/DRYL.Components/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/Zimpi/DRYL.Components/releases/tag/v0.1.0
