/** True only in the browse-only GitHub Pages build (scripts/export-pages.mjs). */
export const isStatic = process.env.NEXT_PUBLIC_STATIC === "1";
export const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
