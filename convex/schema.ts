import { defineSchema } from "convex/server";

/**
 * What this product stores.
 *
 * Empty, and deliberately. A kernel that shipped a `users` table would ship a
 * decision no app made — and identity in particular is already held by the
 * Better Auth component, which owns its tables inside its own space and is
 * absent from this schema by construction.
 *
 * Three things are worth knowing before the first table lands here.
 *
 * **This file is read at runtime, by the board.** `src/components/schema/model.ts`
 * imports it as an object and walks every validator, so `/schema` draws whatever
 * is written below without anybody drawing anything. Add a table and it appears;
 * rename a field and the node renames itself. A diagram maintained beside a
 * schema is a second copy, and a second copy is a lie at the first divergence.
 * Give each table a sentence in `src/config/schema-board.ts` and it is captioned.
 *
 * **Every field carries the argument for its shape**, in a comment beside it,
 * and optional is a decision rather than a default. A field that is optional
 * because rows already exist and a field that is optional because absence means
 * something are two different facts, and only one of them is temporary.
 *
 * **An index is declared where it is used from, not where it might be.** Convex
 * will not scan a table you forgot to index, it will just be slow, and the day
 * you notice is the day the table is large.
 *
 *   export default defineSchema({
 *     things: defineTable({
 *       name: v.string(),
 *       ownerId: v.string(), // a Better Auth subject: a string, not a v.id()
 *     }).index("by_owner", ["ownerId"]),
 *   });
 *
 * `/kernel-schema` writes this file from the glossary in `CONTEXT.md`.
 */
export default defineSchema({});
