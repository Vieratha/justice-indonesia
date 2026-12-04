# JUSTICE: INDONESIA

Indonesian legal career simulation game (web) with two playable professions: Jaksa (prosecutor) and Advokat (lawyer). Design: [docs/GDD.md](docs/GDD.md).

Stack: React + TypeScript + Vite + Tailwind CSS. Saves to LocalStorage for now.

```
npm install
npm run dev     # http://localhost:5173
npm run build   # type-check + production build
npm run lint
```

Code layout: `src/state/` game state and save/load, `src/App.tsx` screens.
