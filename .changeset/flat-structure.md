---
"react-graft": patch
---

The source files are reorganised: `index.ts` and `hooks.ts` sit at the package root and `src` is flat, one file per role (`graft.tsx`, `dialog.hook.ts`, `dialog.type.ts`). Nothing changes in the API: `react-graft` and `react-graft/hooks` are imported as before.
