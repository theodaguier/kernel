import type { Entry } from "#/components/design/entry.ts";

/**
 * The product's own components, in the documentation.
 *
 * The other three groups — Technical, Foundations, Components — are the same in
 * every app built on this kernel and live in `src/routes/design.tsx`. This one
 * is not, and it starts empty, which is the honest state of an app that has not
 * written a component of its own yet. The sidebar drops the group rather than
 * printing a zero beside it.
 *
 * Its label is the app's name, so it is called whatever `src/app.config.ts` says
 * the app is called.
 *
 * The order here is curated, not alphabetical. Components is alphabetical
 * because a shadcn component is looked up by its name; these are few enough to
 * be read in the order they matter, which is usually the order the product uses
 * them in.
 *
 * To add one: write `<Name>Doc` in `src/components/design/sections/product.tsx`,
 * then add its row here.
 */
export const PRODUCT: Entry[] = [];
