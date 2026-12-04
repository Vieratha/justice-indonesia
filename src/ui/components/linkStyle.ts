// Shared text-link style for in-game screens.
export const LINK_CLASS = 'font-medium text-brass-dark underline decoration-brass/50 underline-offset-2 hover:decoration-brass-dark'

/** Selectable list item (evidence, witness, stage). */
export const CHOICE_CLASS = (active: boolean) => `w-full rounded border px-3 py-2 text-left text-sm transition-colors ${active ? 'border-brass-dark border-l-4 bg-beige-dark text-ink' : 'border-line bg-paper text-ink hover:bg-beige/60'}`
