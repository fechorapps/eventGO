# Bloques modulares y templates de invitación — Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Activar, apagar y reordenar secciones por evento, y elegir entre la invitación clásica y cuatro templates de Primera Comunión.

**Architecture:** `src/app/e/[slug]/page.tsx` se parte en un componente por bloque, ordenados por un documento de diseño guardado en una sola columna `Event.design` (JSON, nullable). Los templates son código: comparten el marcado de los bloques y cada uno aporta su portada, su CSS, sus fuentes y sus ornamentos.

**Tech Stack:** Next 16.2.10 (App Router), React 19, Prisma 7, PostgreSQL 16, `node:test` vía `tsx`. Sin dependencias nuevas.

**Spec:** este documento (sección "Decisiones"), derivado de una propuesta previa de "Studio" modular recortada tras revisarla contra el repo.

**Prioridad:** las Tasks 1-6 bastan para publicar la primera invitación con template; la Task 7 puede esperar.

## Decisiones

- Una sola fuente de verdad: `Event.design`. No hay `enabledModules`, ni `templateId`, ni tabla `InvitationTemplate`.
- `design = null` significa invitación clásica, la de hoy.
- Bloques: `hero`, `photos`, `locations`, `itinerary` (incluye vestimenta), `family`, `gifts`, `rsvp`. El pie es fijo.
- `hero` siempre va primero y no se puede apagar. `rsvp` se puede apagar, con advertencia en el admin.
- Reordenar con botones subir/bajar (accesible y sin `@dnd-kit/sortable`).
- Un bloque que no exista en un diseño guardado se agrega al final **apagado**: un módulo nuevo no debe aparecer solo en invitaciones ya enviadas.
- Con un template distinto de `clasico` manda la paleta del template y el selector de temas no aplica.
- Fuera de alcance: mini-canvas, editor `/admin/studio`, paquetes, multi-tenant, exportador de mockups (plan aparte), y rediseñar el formulario RSVP.

## Global Constraints

- Leer la guía correspondiente en `node_modules/next/dist/docs/` antes de escribir código Next (AGENTS.md).
- Sin dependencias nuevas en `package.json`.
- La página pública no carga nada del editor del admin.
- `parseDesignDocument` SIEMPRE devuelve un documento válido: una invitación nunca se rompe por un JSON malo.
- Color de acento de cada template con contraste ≥ 4.5:1 sobre su fondo.
- Textos visibles en español de México.
- No versionar `mockups/` ni usar datos reales en fixtures o tests.
- Migraciones solo contra la base local (`localhost:5448`). El despliegue (tag `v*.*.*`) corre `prisma migrate deploy` en producción y requiere autorización explícita.
- Según `docs/model-routing-eventgo.md`, la migración (Task 4) se revisa con el modelo más capaz.

## Review Focus

1. Evento con `design = null`: se ve igual que hoy (Task 2).
2. Guardar con un `design` inválido no debe borrar fotos, itinerario ni mesas de regalos (Task 4).
3. Un PUT sin la llave `design` (pestaña vieja abierta) conserva el diseño guardado (Task 4).
4. `rsvp` apagado cuando ya hay enlaces `?f=` enviados: el admin lo advierte (Task 5).
5. Portada sin foto o con un nombre muy largo en fuente caligráfica: sin hueco roto ni desborde a 360 px (Task 6).

---

## Fase 1 — Bloques

### Task 1: Documento de diseño y runner de pruebas

**Files:**
- Create: `src/lib/invitation/design.ts`
- Create: `tests/design.test.ts`
- Modify: `package.json` (script `test`), `.github/workflows/ci.yml` (paso `pnpm test` antes del build)

**Interfaces — Produces:**

```ts
export type BlockType = 'hero' | 'photos' | 'locations' | 'itinerary' | 'family' | 'gifts' | 'rsvp';
export type TemplateId = 'clasico' | 'cirio-de-dia' | 'estampita-florida' | 'arco-dorado' | 'aro-eucalipto';
export interface BlockSetting { type: BlockType; enabled: boolean }
export interface DesignDocument { schemaVersion: 1; template: TemplateId; blocks: BlockSetting[] }

export const DEFAULT_DESIGN: DesignDocument; // 'clasico', los 7 bloques encendidos, en el orden de BlockType
export function parseDesignDocument(value: unknown): DesignDocument;
export function isDefaultDesign(doc: DesignDocument): boolean;
export function moveBlock(doc: DesignDocument, type: BlockType, delta: -1 | 1): DesignDocument;
export function toggleBlock(doc: DesignDocument, type: BlockType): DesignDocument;
export class InvalidDesignError extends Error {}
export function designFromRequest(value: unknown): DesignDocument | null | undefined;
```

- [ ] **Step 1:** `git switch -c feat/invitation-blocks`, `pnpm install --frozen-lockfile`, `pnpm exec prisma generate`. Agregar `"test": "tsx --test tests/*.test.ts*"` (CI usa Node 20; el glob lo expande el shell).
- [ ] **Step 2: Pruebas que fallan** en `tests/design.test.ts`:

```ts
test('basura devuelve el default', () => {
  for (const v of [null, undefined, 'x', 7, [], {}, { schemaVersion: 2, blocks: [] }])
    assert.deepEqual(parseDesignDocument(v), DEFAULT_DESIGN);
});
test('hero primero y encendido; descarta desconocidos y duplicados; faltantes al final apagados', () => {
  const d = parseDesignDocument({ schemaVersion: 1, template: 'nope', blocks: [
    { type: 'rsvp', enabled: true }, { type: 'hero', enabled: false },
    { type: 'rsvp', enabled: false }, { type: 'zzz', enabled: true } ] });
  assert.equal(d.template, 'clasico');
  assert.deepEqual(d.blocks.slice(0, 2), [{ type: 'hero', enabled: true }, { type: 'rsvp', enabled: true }]);
  assert.equal(d.blocks.length, 7);
  assert.ok(d.blocks.slice(2).every((b) => !b.enabled));
});
test('hero no se mueve ni se apaga; nada pasa por encima de él', () => {
  assert.deepEqual(toggleBlock(DEFAULT_DESIGN, 'hero'), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'hero', 1), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'photos', -1), DEFAULT_DESIGN);
  assert.deepEqual(moveBlock(DEFAULT_DESIGN, 'rsvp', 1), DEFAULT_DESIGN);
});
test('designFromRequest distingue ausente, null e inválido', () => {
  assert.equal(designFromRequest(undefined), undefined);
  assert.equal(designFromRequest(null), null);
  assert.throws(() => designFromRequest('x'), InvalidDesignError);
  assert.throws(() => designFromRequest({ schemaVersion: 2 }), InvalidDesignError);
});
```

- [ ] **Step 3:** `pnpm test` → FAIL (módulo inexistente).
- [ ] **Step 4:** Implementar `design.ts` (funciones puras, sin mutar la entrada).
- [ ] **Step 5:** `pnpm test` → PASS. Commit `feat(invitation): design document model`.

### Task 2: Partir la página en bloques

**Files:**
- Create: `src/lib/invitation/types.ts`, `src/lib/invitation/visibility.ts`
- Create: `src/components/invitation/blocks/{Hero,Photos,Locations,Itinerary,Family,Gifts,Rsvp}Block.tsx`
- Create: `src/components/invitation/InvitationBlocks.tsx`
- Modify: `src/app/e/[slug]/page.tsx` (líneas 152-233 y 256-696), `src/components/InvitationNav.tsx`
- Test: `tests/visibility.test.ts`, `tests/blocks.test.tsx`, `tests/fixtures/invitation.ts`

**Interfaces — Consumes:** `BlockType`, `DesignDocument`, `DEFAULT_DESIGN` (Task 1).

**Produces:**

```ts
// types.ts
export type InvitationEvent = Prisma.EventGetPayload<{ include: { itinerary: true; photos: true; giftRegistries: true } }>;
export interface InvitationData {
  event: InvitationEvent;
  preloadedRsvp: React.ComponentProps<typeof RsvpForm>['preloadedRsvp'];
  photoLikesByUrl: Record<string, number>;
}
export interface BlockProps { data: InvitationData }
// visibility.ts
export function visibleBlocks(doc: DesignDocument, data: InvitationData): BlockType[];
export function navItems(blocks: BlockType[]): { id: string; label: string; className?: string }[];
// InvitationBlocks.tsx
export default function InvitationBlocks(props: { data: InvitationData; blocks: BlockType[] }): React.JSX.Element;
```

Reglas de contenido (encendido **y** con contenido): `photos` requiere fotos o `heroBackgroundUrl`; `itinerary` requiere ítems o `dressCode`; `family` requiere papás o padrinos; los demás siempre. Esto corrige la tarjeta vacía que hoy produce `page.tsx:469`.

`navItems`: `locations`→`ceremony`/"Ubicación", `itinerary`/"Itinerario", `family`/"Familia", `gifts`/"Regalos", `rsvp`/"Confirmar" (clase `nav-btn-rsvp`), en el orden recibido. `hero` y `photos` no salen en el menú. `InvitationNav` pasa a recibir `items`, inicia activo en `items[0]` y no se renderiza si está vacío.

- [ ] **Step 1: Línea base visual.** `docker compose up -d db`, `pnpm exec prisma migrate deploy`, `pnpm db:seed` **solo si la base está vacía** (`prisma/seed.ts` borra todos los eventos, confirmaciones, invitados y mesas antes de sembrar), `pnpm dev`. Guardar en el scratchpad un screenshot a 390 px de un evento sembrado.
- [ ] **Step 2: Pruebas que fallan.** El fixture `makeInvitation(overrides?: Partial<InvitationEvent>): InvitationData` usa datos ficticios ("Ana Prueba").

```ts
test('sin itinerario, vestimenta, familia ni fotos esos bloques no salen', () => {
  const data = makeInvitation({ itinerary: [], dressCode: null, parents: null, godparents: null, photos: [], heroBackgroundUrl: null });
  assert.deepEqual(visibleBlocks(DEFAULT_DESIGN, data), ['hero', 'locations', 'gifts', 'rsvp']);
});
test('el menú sigue el orden de los bloques', () => {
  assert.deepEqual(navItems(['hero', 'gifts', 'locations']).map((i) => i.id), ['gifts', 'ceremony']);
});
test('el render respeta orden y exclusión', () => {
  const html = renderToStaticMarkup(<InvitationBlocks data={makeInvitation()} blocks={['hero', 'gifts', 'locations']} />);
  assert.ok(html.indexOf('id="gifts"') < html.indexOf('id="ceremony"'));
  assert.ok(!html.includes('id="rsvp"'));
});
```

- [ ] **Step 3:** `pnpm test` → FAIL.
- [ ] **Step 4:** Mover cada sección a su bloque **sin cambiar marcado ni clases**. Los helpers (`parseNames`, `formatClabe`, `getGoogleMapsEmbedUrl`) se mudan al bloque que los usa; `parseNames` va a `visibility.ts` porque lo usan dos archivos. `page.tsx` conserva consulta, metadata, tema, decoraciones y pie, y llama `visibleBlocks(parseDesignDocument(null), data)`.
- [ ] **Step 5:** `pnpm test`, `pnpm build` → PASS. Repetir el screenshot y comparar con la línea base: sin diferencias salvo la tarjeta vacía. Commit `refactor(invitation): split public page into blocks`.

### Task 3: Paridad con lo prometido al cliente

**Files:**
- Create: `src/lib/invitation/format.ts`, `src/components/invitation/CopyButton.tsx`
- Modify: `HeroBlock.tsx`, `LocationsBlock.tsx`, `GiftsBlock.tsx`, `RsvpBlock.tsx`, `src/components/RsvpForm.tsx` (placeholder de comentarios, y fecha si formatea alguna)
- Test: `tests/format.test.ts`, `tests/blocks.test.tsx`

**Interfaces — Produces:**

```ts
export const EVENT_TIME_ZONE = 'America/Mexico_City';
export function formatEventDate(date: Date): string; // es-MX, weekday/day/month/year
export function formatEventTime(date: Date): string; // es-MX, HH:mm
export function eventHour(date: Date): number;       // hora local del evento, 0-23
export default function CopyButton(props: { value: string; label: string }): React.JSX.Element; // client
```

Contexto: hoy `page.tsx:153-163` formatea sin zona horaria y no hay `TZ` en `Dockerfile` ni en compose, así que en un contenedor UTC las 12:00 de Morelia se mostrarían como 18:00. Confirmarlo en producción antes de asumirlo. Además `churchTime` y `hallTime` se capturan pero nunca se muestran.

- [ ] **Step 1: Pruebas que fallan** (correr con `TZ=UTC pnpm test`):

```ts
test('la hora es la de México aunque el servidor esté en UTC', () => {
  const d = new Date('2027-01-23T18:00:00Z');
  assert.match(formatEventTime(d), /12:00/);
  assert.equal(eventHour(d), 12);
  assert.match(formatEventDate(d), /sábado.*23.*enero.*2027/);
});
test('muestra horas de ceremonia y recepción y permite copiar el código', () => {
  const data = makeInvitation({ churchTime: '12:00', hallTime: '14:00', locationsAreSame: false });
  const html = renderToStaticMarkup(<InvitationBlocks data={data} blocks={['locations', 'gifts']} />);
  assert.ok(html.includes('12:00') && html.includes('14:00') && html.includes('Copiar el número'));
});
```

- [ ] **Step 2:** Verificar FAIL, implementar, verificar PASS. Las horas se muestran tal como se capturaron, bajo el nombre del lugar, y se omiten si están vacías. El placeholder queda: "Puedes dejar un mensaje o alguna nota de alimentación."
- [ ] **Step 3:** `pnpm build` → PASS. Commit `fix(invitation): event timezone, venue times and copy registry code`.

### Task 4: Persistir el diseño

**Files:**
- Create: `prisma/migrations/20261208000000_add_event_design/migration.sql`
- Modify: `prisma/schema.prisma` (en `Event`: `design Json?`), `src/app/api/admin/events/route.ts` (POST y PUT), `src/types/admin.ts` (`design?: unknown`), `src/app/e/[slug]/page.tsx`

**Interfaces — Consumes:** `designFromRequest`, `InvalidDesignError`, `parseDesignDocument`.

- [ ] **Step 1:** Migración: `ALTER TABLE "events" ADD COLUMN "design" JSONB;`. Verificar que `DATABASE_URL` apunta a `localhost:5448`, luego `pnpm exec prisma migrate deploy && pnpm exec prisma generate`.
- [ ] **Step 2:** En POST y PUT llamar `designFromRequest(body.design)` **antes** de cualquier escritura. En PUT esto va antes de los tres `deleteMany`. `InvalidDesignError` → 400 `{ error: 'Diseño inválido' }`. `undefined` → no tocar; `null` → `Prisma.DbNull`; objeto → guardar.
- [ ] **Step 3:** La página usa `parseDesignDocument(event.design)`.
- [ ] **Step 4: Verificar contra el servidor local** con `curl` y cookie de admin, sobre un evento sembrado con fotos:
  - PUT con `"design":"x"` → 400 y el GET sigue devolviendo las mismas fotos, itinerario y mesas.
  - PUT con un diseño que apaga `gifts` → 200 y la página ya no tiene `id="gifts"`.
  - PUT sin `design` → el GET conserva ese diseño.
  - PUT con `"design":null` → vuelve la clásica.
- [ ] **Step 5:** `pnpm test && pnpm build` → PASS. Commit `feat(invitation): persist event design`.

### Task 5: Editor de secciones en el admin

**Files:**
- Create: `src/components/admin/DesignEditor.tsx`
- Modify: `src/components/admin/EventForm.tsx` (estado, `applyEventToForm`, `applyCreateDefaults`, payload en ~559, paso 1 "Apariencia" en ~772)

**Interfaces — Consumes:** `DesignDocument`, `DEFAULT_DESIGN`, `parseDesignDocument`, `isDefaultDesign`, `moveBlock`, `toggleBlock`.

**Produces:** `DesignEditor(props: { value: DesignDocument; onChange: (next: DesignDocument) => void })`.

Etiquetas: Portada, Fotos, Ubicaciones, Itinerario y vestimenta, Familia, Mesa de regalos, Confirmación. La portada muestra "Siempre visible", sin controles. Cada botón de subir/bajar lleva `aria-label` con el nombre de la sección. Con `rsvp` apagado se muestra: "Tus invitados no podrán confirmar asistencia, aunque ya tengan su enlace."

El payload envía `design: isDefaultDesign(formDesign) ? null : formDesign`.

- [ ] **Step 1:** Implementar componente y cableado.
- [ ] **Step 2: Verificar en navegador** (skill `qa`): apagar Mesa de regalos, subir Confirmación, guardar, recargar el editor (se conserva), abrir la invitación (orden y menú coinciden), apagar RSVP (aparece la advertencia), usar todo con teclado.
- [ ] **Step 3:** `pnpm test && pnpm build && pnpm lint` (sin errores nuevos). Commit `feat(admin): toggle and reorder invitation sections`.

## Fase 2 — Templates

### Task 6: Base de templates + el que elija el cliente

Esperar la elección de la familia y hacer primero ese.

**Files:**
- Create: `src/lib/invitation/templates.ts`
- Create: `src/components/invitation/heroes/index.ts` y la portada elegida
- Create: `src/app/e/[slug]/template-fonts.ts`, `src/app/e/[slug]/templates/<id>.css`
- Create: `public/templates/<id>/` con sus ornamentos
- Modify: `page.tsx`, `InvitationBlocks.tsx` (prop `template`), `DesignEditor.tsx` (selector de template)
- Test: `tests/templates.test.tsx`

**Interfaces — Produces:**

```ts
export interface TemplatePalette { ink: string; paper: string; soft: string; accent: string; line: string }
export const TEMPLATES: Record<TemplateId, { name: string; palette: TemplatePalette | null }>; // clasico: null
export const HEROES: Record<TemplateId, React.ComponentType<BlockProps>>; // sin portada propia → HeroBlock
```

| Template | Fuentes (título / texto) | ink | paper | soft | accent | line | Ornamentos |
|---|---|---|---|---|---|---|---|
| `cirio-de-dia` | Bodoni Moda / Jost | `#2F2A22` | `#FFFDF8` | `#F4EFE2` | `#6E5120` | `#C9A864` | `cirio.webp`, `guirnalda.webp` |
| `estampita-florida` | Italianno / Libre Caslon Text | `#3F3026` | `#FFFDF8` | `#FBEFEC` | `#8A3B4A` | `#C9A054` | `rosas.png`, orilla de puntilla (SVG) |
| `arco-dorado` | Great Vibes / Lora | `#43331C` | `#FDF9F0` | `#F7EED9` | `#80591A` | `#C29A45` | arco y mariposas (SVG) |
| `aro-eucalipto` | Alex Brush / EB Garamond | `#35382F` | `#FFFDF8` | `#F1F3EA` | `#4F6347` | `#B8923F` | `aro.png` |

Referencia visual y arte: las propuestas aprobadas con el cliente (material local, no versionado), en el orden de la tabla. No copiar al repo fotos de personas.

Mecánica: el contenedor raíz lleva `data-template="<id>"`; la paleta se aplica sobre las mismas variables que hoy define `themeStyle` (`page.tsx:225-233`), y el CSS del template va acotado a ese atributo. Fuentes con `next/font/google` y `preload: false`. Fuentes y CSS se importan solo desde `app/`, para que las pruebas no los carguen. La portada usa `heroBackgroundUrl`, si no la primera foto, si no solo el ornamento. En fondos claros las acuarelas usan `mix-blend-mode: multiply`; Bodoni necesita `font-variation-settings: 'opsz' 18`.

- [ ] **Step 1: Pruebas que fallan:**

```ts
test('cada acento contrasta al menos 4.5:1 con su fondo', () => {
  for (const t of Object.values(TEMPLATES))
    if (t.palette) assert.ok(contrast(t.palette.accent, t.palette.paper) >= 4.5, t.name);
});
test('la portada sin foto no deja una imagen rota', () => {
  const data = makeInvitation({ photos: [], heroBackgroundUrl: null });
  const Hero = HEROES['<id elegido>'];
  const html = renderToStaticMarkup(<Hero data={data} />);
  assert.ok(!html.includes('src=""'));
  assert.ok(html.includes(data.event.celebrantName));
});
```

`contrast(a, b)` es la fórmula WCAG de `scripts/check-theme-contrast.mjs`, definida en el test.

- [ ] **Step 2:** Verificar FAIL, implementar, verificar PASS.
- [ ] **Step 3: Revisión visual** a 360, 390 y 1280 px contra los PNG de referencia, con un nombre de 40 caracteres y sin foto. Sin desborde horizontal; los invitados ven el mismo menú y formulario que en la clásica.
- [ ] **Step 4:** Confirmar que `clasico` no cambió contra la línea base de la Task 2.
- [ ] **Step 5:** `pnpm test && pnpm build` → PASS. Commit `feat(invitation): add <id> template`.

### Task 7: Los tres templates restantes

**Files:** por cada uno, su portada, CSS, fuentes y ornamentos como en la Task 6; agregarlo a `HEROES`.

- [ ] **Step 1:** Template 2 — Steps 1-5 de la Task 6 con su fila de la tabla. Commit propio.
- [ ] **Step 2:** Template 3 — igual.
- [ ] **Step 3:** Template 4 — igual.

## Después de este plan

- Exportador "Opción N de 4" desde el admin (plan propio).
- El formulario real difiere del mostrado en los PDF: hoy exige el enlace de familia (`?f=`), lista invitados con platillo y pregunta quién invita; no tiene "Sí / No" ni contador −/+. Decidir si se ajusta el producto o se avisa al cliente.
