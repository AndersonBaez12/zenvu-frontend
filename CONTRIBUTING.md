# Guia de contribucion

## Flujo
1. `git switch develop && git pull`
2. Crear rama corta desde `develop`.
3. Verificar en local: `npm run lint && npm run typecheck && npm test`.
4. Commit, push y Pull Request hacia `develop` usando la plantilla.
5. Revision (1 aprobacion) + CI `verificar` en verde -> Squash and merge -> borrar la rama.

Nadie hace commits directos en `main` ni en `develop`. `main` solo recibe versiones publicadas (PR de `develop` a `main`).

## Revision de un Pull Request
La persona que revisa comprueba que:
- El cambio corresponde a una actividad del plan.
- Cumple los estandares de codigo y el check `verificar` esta en verde.
- No contiene secretos ni datos personales reales.

## Ramas
| Prefijo | Uso | Ejemplo |
|---|---|---|
| `feature/<id>-<nombre>` | funcionalidad nueva | `feature/rf03-catalogo` |
| `fix/<nombre>` | correccion de errores | `fix/total-carrito` |
| `ci/<nombre>` | integracion continua | `ci/configurar-flujo` |
| `docs/<nombre>` | documentacion | `docs/readme` |

## Commits (Conventional Commits 1.0.0)
`tipo(alcance): descripcion en infinitivo`

Tipos: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `ci`, `chore`.
Ejemplo: `feat(carrito): agregar resumen de compra`.

## Estandares de codigo
- TypeScript estricto; `camelCase` en variables y funciones, `PascalCase` en componentes, archivos de pantalla segun la convencion existente en `src/`.
- 2 espacios (ver `.editorconfig`).
- ESLint sin advertencias (`--max-warnings 0`).

## Versiones
SemVer `MAYOR.MENOR.PARCHE`; cada version lleva etiqueta `vX.Y.Z`, release y entrada en `CHANGELOG.md`.

## Seguridad
Sin secretos ni datos personales reales (Ley 1581 de 2012). Use `.env` local, nunca versionado.
