/**
 * The product's own components, documented.
 *
 * Empty, and it is meant to start that way. The kernel has no components of its
 * own beyond the shadcn kit, and inventing one here would put a component in
 * every app that no app asked for.
 *
 * Each block is a `<Name>Doc` export built out of the primitives in
 * `src/components/design/demo.tsx`, and registered in
 * `src/config/design-catalog.tsx`. The shape, from any of the sibling files:
 *
 *   export function ThingDoc() {
 *     return (
 *       <Doc id="thing" name="Thing" usage={<>What it is for, here.</>}>
 *         <Demo title="What this preview settles">
 *           <Narrow>
 *             <Thing />
 *           </Narrow>
 *         </Demo>
 *       </Doc>
 *     );
 *   }
 *
 * Two rules hold this page together and they apply here too. **No lines**: what
 * separates scaffolding from product is a register, monospace, and never a
 * frame. **No code blocks under previews**: a source listing next to a live
 * component is a second copy to maintain, and a lie at the first divergence.
 *
 * `usage` states what the component is for in THIS product, or says plainly
 * that nothing calls it yet. A component nothing calls is worth documenting —
 * "nothing calls it" is a fact about the product, and it is the one fact a
 * catalog is uniquely placed to state.
 */

export {};
