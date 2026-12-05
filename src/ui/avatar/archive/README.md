# Archived avatar renderer

`VectorAvatar.tsx` is the hand-authored vector avatar from Tahap 2 (commits fab2ce9 and 499585d), archived when the
illustrated renderer (`../Avatar.tsx`) became the only one. Nothing in the app imports it; it stays in `src` so it is
still type-checked and can be compared against or revived. Do not delete it.

The raster fixtures once rendered from it for the pipeline test were never committed and are not kept; they can be
regenerated from this component.
