---
name: fast-list
description: Make a slow Angular list screen fast by bringing it in line with the product-list pattern (OnPush, a single vm$ stream, CDK virtual scroll, trackBy, row values computed once). Use when a list or table screen is slow, lags, freezes, or scrolls badly with many rows — e.g. "this list is slow", "the screen lags with many rows", "speed up the client list", "invoices page is janky".
---

# fast-list

Reference implementation: `src/app/ng-components/product/product-list/` (`.ts`, `.html`, `.scss`).
Work on **one list component per run**: the one the user named. Do not extract shared components or touch other lists.

## Steps

1. **Read both sides.** Read all three files of the target list and of product-list. List every difference you find for steps 2–7 before editing anything.

2. **Change detection.** If the component lacks `changeDetection: ChangeDetectionStrategy.OnPush`, add it.

3. **Injection.** Replace constructor injection with `private x = inject(X)` fields, as in product-list.

4. **One view-model stream.** Replace `ngOnInit` + `subscribe` + mutable fields (`items`, `loading`, …) with a single `readonly vm$` built from the service Observables (`combineLatest` for several sources). Remove `OnInit`, the `loading` flag and the now-unused fields. In the template, use `@if (vm$ | async; as vm) { … } @else { loading text }`.

5. **Compute row values once, not per change detection.** Find every method call or pipe-on-a-method in the row template (e.g. `getClientName(id)`, `totals.total(x)`, `getStatus(x)`). Move them into the `map` that builds `vm$`, producing a row view-model interface declared in the component file:
   - Lookups by id: build a `Map<number, T>` once, then use `map.get(id)`. Never `array.find` per row.
   - A value used twice (e.g. status depends on total): compute it once per row and reuse it.
   - Delete the component methods that become unused.

6. **Virtual scroll + trackBy.** Import `ScrollingModule`. Replace the `<table>` with product-list's structure: a header `div.row.header` and a `cdk-virtual-scroll-viewport itemSize="40"` containing `div.row` elements rendered with `*cdkVirtualFor="let r of vm.rows; trackBy: trackById"`. Add `trackById = (_: number, r: { id: number }) => r.id;`. Keep accessibility: `role="table"` on a wrapper, `role="row"` on each row, `role="columnheader"` / `role="cell"` on the cells.

7. **Styles.** Replace the `.table` rules with product-list's `.viewport`, `.row`, `.header`, `.num` rules. Set `grid-template-columns` to fit this list's columns. Rows are fixed at 40px, so give text cells `overflow: hidden; text-overflow: ellipsis; white-space: nowrap;`. Keep the file small.

8. **Leave the rest alone.** Do not add search, change wording, or migrate unrelated syntax. Note other differences from product-list (missing search box, hardcoded strings, etc.) in the final report as follow-ups.

9. **Build and verify.**
   - Run `npx ng build`. It must finish with no errors and no new budget warnings. Fix anything it reports and rebuild.
   - Tell the user how to check it in the browser (`npm start`, open the list's route):
     - Data shows after loading; scrolling to the bottom reaches the last record, and values (names, totals, status) match the old screen.
     - In DevTools Elements, the viewport holds only about 15–25 `.row` elements, not thousands.
     - Scrolling is smooth, and typing or clicking elsewhere on the page no longer lags.
   - Report: what changed (by step), the build result, and the follow-ups from step 8.
