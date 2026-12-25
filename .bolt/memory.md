# Project memory

## Product intent & audience

- E-commerce storefront (Vite + React) selling consumer products, targeting Pakistani customers.
- Payment methods offered: Cash on Delivery, EasyPaisa, JazzCash.
- User communicates in Roman Urdu/Hindi; responses should match that style.

## Brand personality & voice

- Not yet established; standard e-commerce tone inferred.

## Visual design & UX direction

- Layout must be mobile-first friendly; user explicitly cares about mobile framing/spacing.
- Product cards: "Add to Cart" always visible on mobile (touch devices have no hover); hover-reveal kept on desktop.
- Section spacing on home page reduced on small screens for compact scrolling.
- Product page: image thumbnails and tabs are horizontally swipeable (overflow-x) on mobile; Add to Cart / Buy Now buttons wrap properly on small screens.
- Footer payment row wraps gracefully on narrow screens.
- Responsive patterns to prefer: touch-visible CTAs, swipeable rows instead of clipped overflow, reduced vertical padding on mobile.

## Decisions, constraints & rationale

- Hover-only interactions are avoided on mobile since they are inaccessible on touch.
- Build verified after layout changes (build passes).

## Open questions & assumptions

- Whether other pages also need mobile layout adjustments (user was invited to point them out).
- Exact brand colors/typography not yet captured.