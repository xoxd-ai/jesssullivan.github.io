# @blog/recipe-core

Recipe math for the blog's baking posts. It is pure TypeScript with no runtime
dependencies, no DOM and no network.

- `src/units.ts`: US spoons and cups, grams, ounces, millilitres, Fahrenheit to Celsius.
- `src/density.ts`: grams per measure. Each row cites its source and the chart line it came from.
  Stand-in rows, such as margarine on the butter row, carry a note.
- `src/format.ts`: cook-readable output. "¾ cup", "1⅓ tbsp", "a pinch", "4.7 g".
  A scaled amount uses a cup fraction only for ¼, ⅓, ½, ⅔ and ¾ cup. An eighth-cup amount
  reads in tablespoons, so 6 tbsp reads "6 tbsp" and not "⅜ cup".
  `formatEighths` and `formatLegacyGrams` keep the first RecipeScaler output byte for byte.
- `src/scale.ts`: `scaleRecipe(recipe, factor)` with warnings for leavening, bake time and pans.
  The by-weight helpers (`scaleGrams`, `gramsToOz`, `batchTotalGrams`, `formatAmount`) are
  carried over unchanged from tinyland-goo `src/lib/scale.ts`, with its 5 tests.
- `src/bakers.ts`: bakers' percentages, total flour at 100.
- `src/schema.ts`: `defineRecipe()`, which checks a recipe when its module loads.

Grams from the density table are approximate, and the UI marks them so.
Grams typed into a recipe win over the table.

## Adding a density row

Add one row to `src/density.ts` with the chart's own measure and grams, the source URL and
the chart line. Do not convert the chart's numbers by hand. Run the tests.

## Running

```sh
npm run -w @blog/recipe-core test
npm run -w @blog/recipe-core typecheck
```

Bazel runs the tests in `//:vitest_unit_tests` and the typecheck in `//:workspace_package_checks`.

tinyland-goo still keeps its own copy of the by-weight helpers. Sharing one copy across
repositories needs a Bazel registry module, which is a separate release.
