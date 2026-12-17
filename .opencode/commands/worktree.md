---
description: Crea un git worktree local a partir de un contexto
---

Crea un git worktree en este repositorio.

Contexto del usuario: $ARGUMENTS

1. A partir del contexto, deriva un nombre corto para el worktree en kebab-case (minúsculas, sin espacios ni acentos; solo `a-z`, `0-9` y `-`).
2. Ejecuta únicamente este comando, desde el directorio actual (sin `cd`, sin pasos extra):

git worktree add .worktrees/<nombre>

Sustituye `<nombre>` por el nombre derivado. No hagas nada más. Si los argumentos son muy largos, simplifícalo a un nombre significativo
