# Theme Contract (for whoever codes a theme)

The owner-facing design workflow is `docs/THEME_GUIDE.md`. This document is the technical contract a
theme's **code** must follow. The platform enforces most of it automatically.

## 1. Folder

```
themes/<key>/v<N>/
├─ manifest.ts        what the theme supports (defineTheme)
├─ Theme.tsx          'use client' default export: (props: ThemeProps) => JSX
├─ theme.module.css   styles: CSS Modules only
├─ print/Card.tsx     printable card, front (required when the manifest has print.card)
├─ print/CardBack.tsx printable card, back (optional; without it the platform prints a simple back)
├─ print/Keepsake.tsx keepsake PDF (required when the manifest has print.keepsake)
└─ assets/            optimized WebP/SVG/MP4… imported by relative path
```

- **Adding a theme means adding this folder and nothing else.** The registry is generated automatically
  on `dev`, `build`, `test` and `lint`.
- `themes/<key>/thumbnail.webp` (optional, beside the version folders so it never touches a frozen one): the design's own
  storefront thumbnail, **900 × 1320** (the designs list's arch card, 3 : 4.4), made from its first screen with sample
  names (the opened invitation, or the closed cover when that shows the design better), with the important parts clear
  of the arch's rounded top. It is never used on its own: in Admin → the design, «Use as the cover» (or «Use the designs'
  thumbnails» on the designs list) stores it as the cover, centred and audited; the owner can upload their own again.
- New versions go in a new folder (`v2`). A version that has ever been **activated is frozen**. Its
  manifest can't change (seeding reports a conflict), and existing invitations keep using it.

## 2. Manifest (`defineTheme`)

- `key` and `version` must match the folder.
- `sections`: where it belongs (the first is its main occasion; a design whose wording fits several lists them all and reads `props.occasion`). `fields` and `features`: what the complete theme renders.
- **`validStates`**: example package combinations the designer drew (previewed and tested). The complete
  theme must be one of them. Admin builds packages from **any** combination of the theme's `features`
  and `fields` (dependencies checked), so the theme must render correctly with any subset.
- `optionalFields`: fields of the design the customer may leave empty (besides the Field Library's optional ones),
  e.g. a birthday's venue. Every other field the package includes is required; the design must look right without them.
- `print` companions are required when `print_card` / `keepsake_pdf` are listed, and the registry
  generator fails if the declared `print/Card.tsx` / `print/Keepsake.tsx` file is missing.
- `internal: true` marks a demo theme that can never be sold outside development.
- `title`, `wording[].label` and `print.shapes[].label` may also carry `ckb` / `bdn`, only with Kurdish the owner
  approved in `docs/translations/KURDISH_REVIEW.md`; without it the Kurdish pages show the Arabic. The title's
  Kurdish becomes the design's Kurdish name when it is first registered (the owner can change it in Admin).
- `wording`: lines of the design's own text the customer may change on the order form (never Quran or du'a),
  each `{ key, label: {ar, en, ckb?, bdn?}, ar, versions?: {en?, ckb?, bdn?}, defaultIn?, maxLength }`. The Arabic is the
  default, except in the languages listed in `defaultIn` (their version is); a version is offered as a choice
  for orders in that language; or the customer writes their own. The theme prints `props.wording[key]` (always filled). Kurdish versions need the owner's approval.
  A line may add `options` (fixed alternatives offered after the Arabic, e.g. «ثاني / ثالث») and `custom: false`
  (no own text: only the offered choices).
- `pageTexts` (owner, 2026-11-13): a design that is **not an invitation** (e.g. #27 Memory Museum) gives the platform's
  words around it in `{ar, en, ckb?, bdn?}`: `open` (the Open button, given to the theme as `labels.openInvitation`, so
  the theme keeps drawing that label), `share` (the text under the shared link), `endedTitle` / `endedBody` (the page once
  the link has ended). Each is optional; Kurdish needs the owner's approval like the rest. Any design may also give a
  `notice` (owner, 2026-11-25): a short note for its customers shown on its order form and receipt (e.g. Golden Stitch:
  the couple's film takes about ten minutes after payment).
- `switches`: yes/no questions for the customer on the order form, each `{ key, label: {ar, en}, default }`
  (e.g. "show the father's name on the stickers"). The theme reads `props.switches[key]` (always filled).
- Every design has an online invitation, newborn designs included (owner, 2026-10-28): a newborn invitation shows
  the baby's name, the date of birth (`birthDate`) and the design's wording, with music and the guest form, and no
  venue, time, map or countdown. `onlineInvitation: false` marks a **files-only** design (story, card, stickers,
  bottle label), only when the owner asks for one. It has no online invitation: no `/i/` page (404), no link or QR on the receipt or card,
  and the storefront shows it as a picture, not in a phone frame. `Theme.tsx` is then only the preview.

## 3. What the theme receives: `ThemeProps`

Defined in `src/theme-sdk/types.ts`. The data is already validated, filtered to the package, and localized.

| Prop | Meaning |
|---|---|
| `mode` | `sample` / `preview` / `live` |
| `locale`, `dir`, `lang` | Invitation language (independent of the website language) |
| `fields` | Only the fields the package includes. Absent means don't render it. A birthday's place (`venue_name`, `venue_map_url`) is the customer's choice (off unless they tick "add the place"): a design with a place must look right without it, leaving out its whole place box, not only the text. |
| `features` | Only the features the package includes. Use `hasFeature(props, 'map')`. |
| `labels` | Every UI string a theme may show, including `and` (the word between two names). **Never hard-code text**, not even "&". |
| `event.startsAt` / `event.date` / `event.time` | Countdown target (Baghdad time) and localized date/time parts |
| `mapUrl` | A safe map link or null |
| `music` | `{ src }` or null |
| `guestbook` | Guest messages to show **under the invitation**, newest first (`{ guestName, message }[]`, possibly empty) when the customer made them public; `null` when they stay private (keepsake only) or the package has no messages. Render nothing when null; show `labels.guestbookEmpty` when empty. Samples are filled in previews. |
| `attendance` | How many people are coming / not coming (each reply counts for the people it was sent for) (`{ attending, notAttending }`) when the customer chose to show it; `null` otherwise. `GuestFormSlot` already draws it above the form in the theme's own font and colours (`labels.attendanceTitle`, `attendingCount`, `notAttendingCount`); a theme that draws its own passes `summary={false}` to `GuestFormSlot`. |
| `signatures` | The customer's drawn signatures (`{ src }[]`, dark ink on transparent) for packages with `signature`, when they chose to include them: **one, or two** side by side (the customer chooses, e.g. both of the couple). Empty otherwise. Place them where your design has its signature spot with `<Signature signatures={props.signatures} className={…} />` (renders nothing when empty; one or two images side by side; on a dark design invert them with CSS). Leave room for two. Samples show one example signature. On the online invitation `<Signature>` draws each signature again as the customer drew it (stroke by stroke, 1–3 s) when it comes into view, then shows the picture; reduced motion and print show it finished. Always use `<Signature>` (never an `<img>` of `src`) so this works, and keep `className` to size/colour (it styles the drawing too). Only list `signature` in the manifest when the design has that spot. |
| `colors` | The theme's colour slots (manifest `colors.slots`) with the customer's chosen colour set or the defaults. The platform also sets them as CSS variables `--bahja-color-<key>` around the theme (and around print companions), so CSS writes `var(--bahja-color-accent, #c9a45c)`. Required for `color_choice`; the owner makes the colour sets in Admin. |
| `occasion` | Which occasion this invitation is for, as a section key (`wedding`, `engagement`, …). The owner can sell one design in several occasions (Admin → Themes → "Also sold in"); list every occasion your wording supports in the manifest `sections` and pick the wording from `occasion` (e.g. "حفل الخطوبة" / "حفل الزفاف"), falling back to your main occasion's wording for anything else. A design for one occasion can ignore it. Print companions get it too (`occasion` in their props). |
| `eventWording` | Weddings and engagements (owner, 2026-11-26): what the customer holds it as instead, a Nishani, a henna night or their own words, as ready phrases in the invitation's language (`name`, `ofThe`, `invitedTo`, `ours`, `onOccasion`, `invitation`, `details`, `keepsake`, and `latin` for artwork lettered in English); null for the section's own event. Every line of your design that names the wedding or engagement uses these phrases when it is set (invitation, print companions, keepsake). Every wedding and engagement design must read it (owner, 2026-12-02): a design whose wording never names the wedding shows `onOccasion` in one quiet line above the names, and its version goes in `EVENT_WORDING_SINCE`. Type `EventWords` from `@/theme-sdk`. |
| `wording` | The design's changeable lines (manifest `wording`) by key: the customer's choice, or the Arabic default. Every declared key is present. Also given to print companions and newborn extras. A line in another script than the invitation (Arabic on an English order) should get its own `lang`/`dir`. |
| `switches` | The design's yes/no choices (manifest `switches`) by key: the customer's answer, or the default. Every declared key is present. Also given to print companions and newborn extras. |
| `photoPlaces` | How many photo places this invitation has: the design's `photos.max`, or fewer when its package sells fewer (Admin → package "Photos in this package"). 0 without `photos`. Template designs show that many frames in the editor; everywhere else draw only `photos`. |
| `video` | The customer's one video (feature `video`): `{ src, poster, width, height }`, an MP4 of at most a minute (720p, sound as AAC) and a still from it, or null (none yet, samples, or a package without it). Play it with `<VideoSlot>`; show `fallback` (e.g. a photo) when null. |
| `videos` | Every video place, in order: the customer's video there or null. Designs with several screens declare manifest `videos: { max: 2\|3, labels }` (each screen's name, shown in the editor); a package sells 1…max (Admin, `packages.video_limit`). One place for other designs; `videos[0]` is `video`. Draw each with `<VideoSlot video={props.videos[n]} place={n}>`. |
| `voice` | The customer's voice note (feature `voice_note`): `{ src, durationSeconds }`, an MP3 of at most a minute, or null. Never play it by itself: give the guest a player (`<audio controls preload="none">`). |
| `statue` | A statue made for this customer, uploaded by the owner in Admin (manifest `statue: true`): `{ src, size, turn, colours }`, or null. A plain `.glb`, one tall (less for a wide pose, so it reaches at most 0.41 from its middle), standing on the ground, materials named `skin`, `hair`, `cloth`, `deep`; `size` 1 = as high as the design's own statue, `turn` in degrees, `colours` = show the file's own colours instead of marble (material colour, vertex colours, and its picture: a JPEG in the buffer view `extras.picture`, read with `createImageBitmap`). Show the design's own when it is null or doesn't load. |
| `beast` | What the owner put in place of the design's animal on this invitation only (manifest `beast: true`; the museums' dinosaur): the same file and fields as `statue`, reaching at most 0.5 from its middle, always in its own colours. |
| `inspect` | True only in Admin, for a design with manifest `rooms: <n>`: draw a strip that goes straight to any room, so the owner can check them. |
| `film` | The couple's own opening film (manifest `film: true`, owner 2026-11-25, e.g. #32 Golden Stitch): `{ src }`, an MP4 the invite renderer (`renderer/`) makes after payment and again when the names or date change (`src/server/film/film.ts`, about ten minutes), or null (samples, previews, not ready yet). Show the design's own sample film in samples and previews; while it is null on a live invitation, open straight onto the pages. |
| `birthDate` | Newborn designs: the date of birth (`fields.birth_date`) in the invitation's language (`full`, parts) plus `lines`: the date written in the style the customer chose on the order form (Gregorian, numeric, Hijri, or Gregorian + Hijri; Arabic-Indic or Western digits), one or two lines; null when absent. Print the `lines`. With it come `fields.baby_name`, `fields.baby_gender` (`boy` / `girl`; show `labels.itsABoy` / `labels.itsAGirl`), `fields.mother_name`, `fields.father_name` and `fields.baby_quote`. The story, chocolate stickers and bottle label are platform extras drawn on the owner's artwork (Admin), unless the design draws its own (§6, "Newborn extras drawn by the design"). |

## 4. What the theme may use: `@/theme-sdk`

| API | Use |
|---|---|
| `useMusic()` | `start()` from the "Open invitation" tap (phones block autoplay otherwise). A design whose song should only begin when the opening ends calls `prime()` from the tap (unlocks sound silently) and `start()` later. `start()` fades the song in. `toggle()` for the music button; `playing`, `available`. **Music always loops.** It pauses automatically when the phone locks. |
| `GuestFormSlot` | Headless guest form. The theme designs it; the platform validates, submits and stores. Nothing is saved in sample/preview. Renders nothing when the package lacks `rsvp`. The platform adds a "how many of you" control (− 1 +, `labels.partySize`) right after the form's name field: keep the name an `<input name="name">` (alone or inside its `<label>`) and leave room under it; the count is sent with `submit` for you. A newborn has no event to attend (owner, 2026-11-28): its guests may send just their name and congratulations, so a newborn design with a message field may leave out "are you coming" and `submit` with `attendance: null` (the keepsake and board then print the name alone). Every other reply must say whether the guest is coming. |
| `useCountdown(startsAt)` | Live countdown (shared 1-second clock) |
| `useReducedMotion()` | Must be honored: replace big motion with simple fades or none |
| `formatNumber(n, locale)` | Arabic-Indic digits for Arabic/Kurdish |
| `<Gallery3D>` | A walkable 3D gallery of the customer's photos, built from the design's own model (§6, "3D galleries"). With `webglAvailable()` and `useTouchScreen()`. |
| `<World3D>` | A small walkable 3D building (rooms, stairs, drawers, screens) from the design's own model; the design answers each tap (§6, "3D worlds"). |

## 4A. Opening animation (required for sellable themes)

Every non-internal theme starts on a cover with a button labelled `labels.openInvitation`. Its click handler
calls `useMusic().start()` (or `prime()`, with `start()` when the opening ends) and plays the opening animation (CSS `@keyframes`/transitions on `transform` and
`opacity`; optionally a Lottie or a small muted inline video layer). The opening finishes within **4 s**
(looping idle effects are allowed). When `useReducedMotion()` is true, the cover fades and the invitation is
visible within **1 s**. `e2e/themes.spec.ts` enforces all three.

**Exception (owner, 2026-11-25): manifest `opening: 'auto'`** (#32 Golden Stitch). The design has no cover and no Open
button: it goes straight into its film, which starts muted (browsers allow no sound before a tap) with a sound button;
a tap anywhere on the film turns the sound on and `prime()`s the song, which `start()`s when the pages show (or on the
guest's first tap there). Reduced motion, or no film: the pages at once. `e2e/themes.spec.ts` checks there is no Open
button and that the invitation shows.

## 4B. One border for invitation, card and keepsake (required for sellable themes)

Each theme exports one `ThemeBorderSpec` (`{ kind: 'strips' | 'corners', src, size, inset? }`, usually in
`border.ts` with the artwork imported from `assets/`) and renders it with `<ThemeBorder>` from `@/theme-sdk`:

- invitation: `<ThemeBorder border={props.border} fallback={MY_BORDER} medium="screen" />` inside the
  positioned page/column element;
- `print/Card.tsx` and `print/Keepsake.tsx`: the same, with `border={props.border}` and `medium="print"` (it is
  `position: fixed` in print, so it repeats on every keepsake page).

`props.border` is the owner's replacement from Admin → Themes → Border (or null): never ignore it, and never
let the layout depend on the border's exact artwork. `size` is px on a 390 px phone; print uses 0.25 mm per px.
`e2e/themes.spec.ts` checks the border is present on the invitation.

## 5. Rules (enforced)

| Rule | Enforced by |
|---|---|
| Import only `@/theme-sdk`, `@/catalog`, React/Next UI and npm UI libraries; never platform internals, the database, `next/headers`, Node APIs or other themes | ESLint (fails CI) |
| No `dangerouslySetInnerHTML` | ESLint |
| CSS Modules only; no `:global`, `:root`, `html`, `body` | Registry generator (fails dev/build/CI) |
| Renders every designed state at 360/390/430/1280 px in all 4 languages with short and long names, with no errors and no sideways scrolling | `e2e/themes.spec.ts` (fails CI; saves screenshots) |
| Features absent from a package are really absent (map, guest form) | `e2e/themes.spec.ts` |
| No text clashes with the decoration (cut off, over another text, over a drawing or the frame's border), with long names, in Arabic and English on a phone; a text meant to sit on artwork is listed in `e2e/theme-clashes.allow.json` after looking at it | `e2e/theme-clashes.spec.ts` (fails CI) |
| A part whose field the customer may leave empty (the owner chooses per design in Admin) is left out whole when empty: no heading, frame or icon without its text | review + `e2e/themes.spec.ts` states |
| Looks right with each feature switched off on its own (any package combination) | `e2e/themes.spec.ts` |
| Opens with an animation after tapping "Open", finished within 4 s; reduced motion shows the invitation within 1 s | `e2e/themes.spec.ts` |
| One border via `<ThemeBorder>` on the invitation (and on the card and keepsake) | `e2e/themes.spec.ts` + print review |
| Loads no platform styles and no other theme's code or styles | `e2e/themes.spec.ts` + per-theme lazy loading |
| A crash only affects that invitation | Platform error boundary |
| The PREVIEW/SAMPLE label can't be removed | Rendered by the platform outside the theme |

Performance budgets (JS/image size) are reported during M11 hardening.

## 6. Print companions

Every printable card is **two pages**: the front (`print/Card.tsx`, **portrait**) and the back
(`print/CardBack.tsx`, `PrintCardBackProps`), by default **landscape**: A5 turned sideways, 210 × 148 mm, drawn at
216 × 154 mm with the 3 mm bleed. A design whose back is drawn upright sets `print.card.back: 'portrait'` in its
manifest: the back is then printed, pictured and shown on the receipt the same way up as the front (148 × 210 mm,
drawn at 154 × 216 mm), and Admin asks for upright back artwork (owner, 2026-11-07). Either way: the same theme, its own layout. The back gets the customer's big `title`
(or a default such as "With love"), their smaller `message` (or null), and `signatures`/`fields` for a closing
(the signatures, or the names). Each side is printed on its own and the two are joined, so the `<ThemeBorder>`
you draw on the front also frames the landscape back, laid out for its shape. Without a `CardBack.tsx` the
platform prints a simple landscape back (title, message, names or signatures, in the theme's colours). The
customer sees both sides on their receipt and can turn the card over. See `themes/demo-wedding/v1/print/CardBack.tsx`.

The QR code is black on white unless the manifest sets `print.card.qrColors: { dark, light }` (e.g. the design's
deep colour on a transparent `#00000000`, so the paper shows through); keep strong contrast so phones scan it.

`print/Card.tsx` and `print/Keepsake.tsx` default-export **server components** (no hooks, no
animation, no fetching) receiving `PrintCardProps` / `KeepsakeProps` from `@/theme-sdk`:

- `fields`, `event.date` / `event.time` (localized), `locale`, `dir`, `lang`;
- `labels` (`date`, `time`, `venue`, `and`, `scanToOpen`, `keepsakeTitle`, `keepsakeEmpty`); never hard-code text;
- the card gets `qrDataUrl` (null when `print.card.qr` is false or the team hid it) and `extraLine`
  (one line the team added, or null); front, back and shapes also get `photoQrDataUrl` (owner, 2026-11-25): a second
  QR code for guests to send the couple their photos, when the customer bought guest photo sharing (else null),
  captioned `labels.scanToSharePhotos`. A customer has one QR code or two: print them side by side where the design
  keeps its QR (e.g. the bottom of the back); the keepsake gets the visible
  `messages` in order (from none to several hundred: let them flow and use `break-inside: avoid`). Print each
  message's `guestName` under it: it already says whether the guest is coming and, for more than one person, how many
  ("Sara · Coming · 4 people"), which the couple must see; `name`, `attending` and `partySize` are there for a
  design that shows them its own way. `signature` (owner, 2026-11-27) is the guest's drawn signature or null: a design
  may draw it (an SVG with `viewBox`, one path `d`, `stroke="currentColor"`, `strokeWidth={lineWidth}`) inside an
  element marked `data-bahja-guest-signature`; otherwise the platform adds it under the guest's name line itself.

The platform sets `@page` from the manifest: the card page is the trim size plus `bleedMm` on every
side (A5 + 3 mm = 154 × 216 mm) so the card's root fills exactly that box; the customer's PDF is exactly
A5 with the bleed cropped evenly (the print-shop version keeps it), so keep text inside the 5 mm safe
area. The keepsake is A4: the first page (the cover) has no margin, so the cover section should fill
210 × 297 mm and end with `break-after: page`. Every keepsake page has **no page margin** (so the border sits
in the same place on every page): give the messages section its own padding (about 20 mm top and bottom,
clear of the border at the sides) with `box-decoration-break: clone` so it repeats on each page. No page
numbers are printed. Use physical units and `print-color-adjust: exact`. Chromium renders
it, so the theme's own fonts and Arabic/Kurdish shaping come out as on screen.

### Shaped cards (leaf, heart, arch)

A design may offer shaped printed cards next to the A5 card. On the order form the customer ticks **one, several or
all** of the cards the package sells (the A5 card and/or its shapes; `invitations.card_choices`, read through
`chosenCards`), and gets each ticked card as its own files (PDF; a shape also as PNGs), asked for with `?card=a5|leaf|heart|arch`.
Each shape is sold by its own feature, so a package can offer any of them or none: `leaf` by `card_leaf`, `heart` by `card_heart`,
`arch` (a tall card with a rounded top, or the design's own framed shape) by `card_arch` (all need `print_card`; `CARD_SHAPE_FEATURES` in `src/catalog/features.ts`).
A design may offer several shapes of one kind as `<kind>-<name>` keys (e.g. `arch-oval`, `arch-corners`: several framed
posters), all sold by that kind's feature (`shapeFeature`); the customer ticks the ones they want. A design lists the feature of every shape it
draws, and draws every shape whose feature it lists. Declare them in the manifest
`print.shapes: [{ key, label: {ar, en, ckb?, bdn?}, widthMm, heightMm, outline }]`: `outline` is the cut line, an SVG path in
millimetres (absolute `M`/`L`/`C`/`Q`/`Z`, origin top-left of the `widthMm` × `heightMm` box), usually traced from the
front artwork. `print/Shape.tsx` (required then) default-exports a server component receiving `PrintShapeProps`: the
card's props plus `shape`, `side` (`front`/`back`), this side's box size and `outline` (the back's is the front's
mirrored: the card turned over; with `backSideways: true` the back is a landscape design read with the card turned a
quarter, so its box is `heightMm` × `widthMm` and its outline the front's with x and y swapped), `qrDataUrl`, `extraLine`, and the back's `title`/`message`. Draw the artwork filling
the box, **transparent outside the shape**, with the text well inside it. The platform puts each side on a page with a
10 mm margin (the customer's PDF), adds a thin magenta cut line on the outline for the print shop
(`?bleed=1` / print-shop download), and makes a transparent 300 dpi PNG of each side. Admin → Themes previews every
shape (with or without the cut line).

### Customer photos (`photos`)

A design can show the customer's own photos: list `photos` in `features` and say how many it holds in the manifest,
`photos: { max, min?, aspect?, labels?, set? }`. `max` is 1–50. `min` is how many must be added before the order can be paid
(default 0). `aspect` is the frame's width ÷ height that you draw them in (default 0.75, 3:4): the customer places
each photo in that frame on the order form (drag and zoom). `labels` names the first places (`{ ar, en, ckb?, bdn? }`,
e.g. "Cover photo", "Engagement"). **A collage** gives each place its own shape with `frames: [{ aspect }, …]` (place i
uses `frames[i]`, the rest `aspect`): draw place i in exactly that shape, so what the customer framed is what shows.

Photos always fill the places **in order, without gaps**: each photo's `index` is its place. **Sets**: with
`set: n` (e.g. 6, a row) the places come in sets of n that each fill on their own: the customer can fill the third row
and leave the second empty, a package sells whole sets (Admin), and the design leaves an empty set out entirely. So find
place i's photo by its index (`props.photos.find((p) => p.index === i)`), never by its position in the list; pass
`set={n}` to `<PhotoSlot>`. The
customer can reorder them. While they adjust a photo, the order page shows your design live beside the frame: it opens
your design already open (as with reduced motion: skip the entrance when `useReducedMotion()` is true), scrolls to the
`<Photo>` with that index and redraws as the photo moves, so draw photos only through `<Photo>`.

The theme receives `props.photos`: the photos in order, each `{ src, width, height, focus, label }`. Draw each with
`<Photo photo={p} className={…} />` from `@/theme-sdk`. Give the frame its size and shape (aspect-ratio, radius, mask);
the photo covers it the way the customer placed it. It loads lazily: pass `eager` for the photo on the cover.

**There may be fewer photos than `max`, even none** (a package without `photos`, or a customer who added only some).
Show what is there; never leave empty frames. Samples show placeholder pictures for every place. Print companions get
the same list in full size (`props.photos` on the card and keepsake). See `themes/demo-photos/v1` (internal, #16).

### Newborn extras drawn by the design

A newborn design may ship its own `print/Story.tsx`, `print/Sticker.tsx` and/or `print/Bottle.tsx`
(server components, default export, `PrintExtraProps` from `@/theme-sdk`). The registry picks them up
automatically; the package still decides which extras are sold (`story`, `sticker`, `bottle_label`), and
owner artwork uploaded in Admin for an extra takes precedence. Each is drawn inside an exact-size box that is
a CSS size container (story 1080 × 1920 px, sticker 40 mm, bottle label in the customer's bottle size from
`src/catalog/products.ts`), so size everything in `cqw`/`cqh`. They receive `fields`, `birthDate`
(use `lines`), `labels`, `shape` (`round`/`square`; the platform clips the round one) and `size`.
The platform adds the watermark before payment, the cut lines and the A4 sheets.
See `themes/embroidered-garden/v1/`.

### Photo collages

Photo collages are platform features any design can be sold with: `collage_polaroids` (an A3 poster, 3 photos),
`collage_story` (an Instagram story, 4 photos) and `collage_wall` (a photo wall printed 4 × 6, 9 photos);
`src/catalog/collages.ts`. A package chooses which ones it sells, so the cheaper ones can have fewer photos. The
customer's photos fill every collage of their package (the order form asks for as many as the largest collage holds;
the design itself still shows only its own `photos.max`). The SDK's `<Collage>` draws them on the owner's artwork, with
the lettering («Happy Birthday», the name, the message) in the invitation's language. A design that wants its own
typefaces on them ships `print/Collage.tsx` (a server component) that renders `<Collage {...props} fonts={…} />` with a
Latin and an Arabic set (`script`, `display`, `body`) inside its fonts class; the registry picks it up. The platform
adds the watermark before payment and makes the JPG pictures. See `themes/blush-floral/v2/print/Collage.tsx`.

### Template designs (`editor: 'template'`)

Owner, 2026-10-31 (Couples): some designs are not filled through the order form. With `editor: 'template'` in the
manifest, the customer picks a package and the language, and then gets **the design itself, empty**, inside the
template editor on the order page (and again on their receipt, for changes after paying, with `self_edit`). They tap a
text to write it, the next empty frame to add a photo (framed in exactly that frame's shape, then given a title and a
few words), and the video's place to add the video. Everything is saved as it is done; checkout still needs the
required fields (names…).

So a template design draws **everything the customer can write** with the SDK's editable pieces, which draw normally
everywhere else and become editable only in the editor:

- `<EditableText id="field:person_1_name" value={fields.person_1_name} placeholder="…" as="h1" className={…} />` for
  fields (`field:<key>`) and wording lines (`wording:<key>`; `multiline` for a long text such as the story). Empty text
  draws nothing outside the editor.
- `<PhotoSlot index={i} photos={props.photos} className={…} label="…" />` for every photo place, from 0 to
  `photoPlaces - 1` in the editor (`useTemplateEditing()` says when). The frame is `className`. Photos fill places in
  order: in the editor the next free place shows a "+", later ones a faint outline.
- `<VideoSlot video={props.video} className={…} autoPlay muted loop playsInline fallback={…} />` for the video
  (`place={n}` with `props.videos[n]` for a design's further screens).

Each photo has the customer's own `title` and `caption` (`props.photos[i].title`, `.caption`, or null). In the editor the
design is shown already open (no entrance) and taps never open the design's own views. See `themes/bahjaflix/v1`.

### Guided designs (`guide: true`)

Owner, 2026-12-24 (#35 Museum for Two): a template design whose answers are many (a letter, choices, a voice note) is
filled in a form of the design's own instead of in place. With `editor: 'template'` and `guide: true`, the version folder
also has a `Guide.tsx` (default export, `GuideComponent`), shown on the order page and, after paying, on the receipt; the
checkout is a step after it (`?step=checkout`).

- `Guide.tsx` only draws and asks. It gets `GuideProps` (`src/theme-sdk/guide.ts`): `values` and `limits` by key
  (`field:<key>`, `wording:<key>`), `set(key, value)`, the photos, the voice note, the design's language, `previewUrl` and
  `finish()`. The platform (`GuidedEditor`) checks, saves and stores. It is written in the website's language and uses the
  site's colour tokens (`var(--color-*)`), so a website look changes it too. Something kept in view on scrolling sticks at
  `var(--guide-top, 0px)`, under the site's header.
- Wording lines may be `multiline`, up to 4,000 letters, and up to 60 of them. `empty: 'optional'` starts empty and may
  stay so; `empty: 'required'` must be written before ordering (one of its `group` is enough). Every other line starts
  with the design's words. A choice is a line with `custom: false` and `options`.
- `asks: '<wording key>'`: that line is a question to the guest. The design offers Yes, No and Later and sends the answer with
  `useGuestAnswer()` (null in previews; resolves to false when it didn't go through). The customer sees every answer on their
  receipt, so the design must say so before the guest answers.
- The design must be whole with the optional lines empty, and must not break while a required one is (the customer's own
  preview).

### 3D galleries (`<Gallery3D>`)

Owner, 2026-11-13 (Couples, #27 Memory Museum): a design can hang the customer's photos in a 3D place the guests walk
through. The design ships the place as a glTF model (`assets/<name>.glb`, loaded with
`new URL('./assets/<name>.glb', import.meta.url).href`; keep it small, about 1–2 MB) and describes it in a `GalleryPlan`
(`@/theme-sdk`, see `themes/memory-museum/v1/plan.ts`):

- `rooms`: the first is where visitors start (no doorway); every other room has its floor `bounds`, its `parent` and the
  `door` it is entered by (centre, the direction into the room, the opening's size, how far the parent's wall face is),
  its photo `spots` (mesh names, in the order the places fill them) and a `sign` mesh for its name. **A room is a photo
  set**: give the manifest `photos.set` = spots per room, so a package sells whole rooms (Admin → package "Photos in this
  package") and its preview shows only those.
- `start`, `eye` (eye height, in the model's units), `view` (how far from a photo a visitor stands, computer / phone),
  `obstacles` walks go around, `hidden` / `passThrough` / `frames` (mesh-name prefixes), the `plaques` material (the
  model's small plaques under the spots, replaced by the gallery's labels), the `wallMaterial` used to wall up a doorway,
  an optional `screen` mesh, and the `light`.

`<Gallery3D model plan photos signs screen look dir reducedMotion …/>` then does the rest: each photo hangs on the spot of
its place (`index`), cropped as the customer placed it, with a card under it showing its title and few words (`labels`,
by place; default the photo's own `title` / `caption`); **a spot without a photo is left out with its frame and label**;
a room with no photo (and nothing behind it) is walled up at its doorway; the signs show the rooms' names, the screen the
video's still (with a play button) or a title and text. Guests walk with the arrow keys / WASD or the on-screen joystick
(touch screens; owner, 2026-11-26: on the left, with a small ⇄ button above it moving it to the right for left-handed
visitors, remembered on the device for every 3D space; the SDK sets its side, a design's `joystickClassName` only its
look, size and height), look around by dragging, and tap a photo to walk up to it; walks go through the doorways and around the
obstacles. The design draws its own buttons over it and drives it through a ref (`Gallery3DHandle`: `goToPhoto`, `next`,
`previous`, `goToStart`) and its callbacks (`onView` — the photo in front of the visitor, for its caption — `onRoom` — the
room walked into, for its name and words — `onScreen`,
`onProgress`, `onReady`). It draws only when something moves, so phones stay cool.

A model is often an empty shell (no ceilings, open corners, hollow walls). The plan's `decor` (`DecorSpec`,
`src/theme-sdk/gallery3d/decor.ts`) dresses it without editing the model file: coffered `ceilings`, Renaissance `walls`
(a gilt frieze, fluted pilasters between the photos, laurel medallions above them, moulded damask panels on the wide empty
stretches, all kept clear of photos, doorways, plaques, signs and the screen), solid `fills` for openings, `doorways: true`
to close the walls round every doorway (above the door, a hollow wall's insides, its floor), panelled `doors` drawn on a
wall, `lamps` and `lampHeight`, the `sky` seen through glass, `surfaces` (plaster on the model's walls, marble tiles on
its floors, mapped from their place in the world since models often have no texture coordinates), and `tint` (the model's wall and trim materials, recoloured
with the walls' ornament when the design passes `<Gallery3D tint>`: e.g. a colour set the customer chose, colour slot `walls`;
the ceilings' coffers and the frieze follow it too), `overdoors` (a gilt wreath and garlands over each doorway, on the
room's side) and `asWalls` (parts of the model in another material that are wall all the same, e.g. the panels over the
doorways: they take the wall's material, colour and texture). Everything is drawn on canvases and merged per kind (a
few draw calls). Only the rooms that are shown get their walls dressed. See `themes/memory-museum/v1/plan.ts`.

Rules:

- three.js loads only when a gallery is shown (its own chunk). The model must not embed pictures (the site's security
  policy blocks how they load, and none are shown: every spot shows a customer photo or nothing). Customer photos are
  loaded from the site itself (`/media/photos/…`, served for this from the CDN's files), because WebGL can only draw
  pictures from the page's own site.
- **Always have a flat version.** `onUnavailable` is called on a device without WebGL (or when the model fails): show
  the rooms flat with `<Photo>`. Template designs show the flat rooms in the editor too (`<PhotoSlot set={…}>`,
  `<EditableText>` for each room's name), since frames can't be tapped in 3D there.
- The opening, the border and the guest's text rules still apply. A gallery may keep the screen clear while guests walk
  (#27 shows only a welcome card with the names, gone once they move): list the photos with `<Photo>` for screen readers
  at least (a visually hidden list of buttons that walk to each one), so they are reachable without walking, and keep
  any text on solid panels (the 3D view moves behind them). Room names and words can hang in the museum itself (`sign`,
  `plaque` in the plan; `<Gallery3D signs rooms>`).

### 3D worlds (`<World3D>`)

A small building the visitor walks through and plays with (#30 Pink Dreamhouse), from the design's own model, described
by a `WorldPlan` (`src/theme-sdk/world3d/plan.ts`): where visitors may stand (`surfaces`: flat floors, and `ramp`s for
stairs, walked step by step), its `rooms` (per floor), its photo places (`photos`, the model's meshes in place order,
with each one's `frame` and `glass`), its video screens (`screens`, by `props.videos` place), name plates (`texts`, drawn
on quads in front of the model's own), things a tap moves (`things`: a `drawer` slides out, a `lid` tips open, `lift`,
`press`, `glow`, a `door` that opens its `gate` in the floor, a `teleport` for stairs), and `paint`: which meshes take
each colour slot (`props.colors`; the owner's colour sets recolour the whole building). The plan can also texture a
paint slot (`textures`: plaster or tiles), add the `ceilings` the model lacks, draw many-sided parts smoothly `round`
(spheres, cylinders, soft rounded boxes), give flames a `glow`, move photo places clear of furniture (`photoMoves`), and
draw a drawer itself (`build`: a real drawer with a knob in a housing, instead of the model's). Doors swing on their
`hinge`, and a door the model lacks can be drawn in a doorway (`build`), walked through only once open (its `gate`).
`<World3D contents>` lays what is in a drawer in it (a paper note with its message, a printed photo).
`moves` set floating parts down on what holds them, `stands` add pedestals, `textures` can be the design's own pictures
(`image`: wallpaper, wood), `outline` draws black lines round what opens. `onNear` lists the things the visitor is next
to and facing, nearest first, to offer a button for each (#30: «Open · Drawer 1», no crouching for a low one).

Photos attached to things (manifest `photos.attached`, e.g. one per drawer): places from `ATTACHED_PHOTO_PLACE` (50), each
optional and on its own, not counted in a package's photos nor used by collages or prints; draw them with
`<PhotoSlot index={ATTACHED_PHOTO_PLACE + n}>`.

`<World3D model plan photos videos texts colors look dir reducedMotion onTap …/>` loads three.js only when shown, hides
photo places without a photo (frame and all), and reports every tap (`onTap`: a photo, a screen, a thing). The design
decides what each tap means and answers through a ref (`World3DHandle`: `set(key, open)`, `playVideo(place)` (from a
tap: browsers play sound only then), `pauseVideo`, `muteVideo`, `stopVideo`, which frees the video). Videos are made on
demand and stopped when the world closes. Rules as for galleries: a flat version (`onUnavailable`) and the editor shows
the rooms flat; a visually hidden list of buttons for what can be found by walking (photos, drawers, stairs); text over
the 3D view on solid panels; models without embedded pictures (the site's rules block them); a smaller package never
downloads the bigger model (#30 ships one model per size).

### Couple posters (`couple_poster_landscape`, `couple_poster_portrait`)

The two posters (A3, landscape and portrait) are sold separately, each its own feature (`couple_poster`, from before the
split, still means both). A design that sells either ships `print/CouplePoster.tsx` (a server component,
`PrintPosterProps` from `@/theme-sdk`; the registry refuses the design without it), which draws the poster asked for
(`orientation`) in a box of exactly `size` CSS px and ends with Bahja's own details at the bottom (`contact.website`,
`contact.phone`, `contact.instagram`, from Admin → Settings).

The customer makes each poster their own on the poster step, after filling the page, so the design declares in its
manifest what they can change (`posters`):

- `frames: { landscape, portrait }`: the big picture's frame on each poster (width ÷ height). The customer can upload a
  picture for one poster only and place it in exactly that frame.
- `texts`: **every text printed on the posters**, each with its name on the poster step (`label`), the posters it is on
  (`on`), where it starts from (`from`: `wording:<key>`, `field:<key>` or `couple`, the two names joined) or else its
  `default`, its `maxLength` and `multiline`. The customer's words for a poster replace it on that poster only.

Draw `main` as the big picture (null: the video's `still`), on the landscape poster `row` (up to 5 photos, in the
customer's order), and every text from `texts[key]`; '' means the customer left it out, so print nothing (and leave out
its box). Never print a text the manifest doesn't declare. See `themes/bahjaflix/v3/print/CouplePoster.tsx`.

## 7. Preview and review

- Admin → Themes → theme → **Preview**: pick a package or state, language, name length and width.
  It renders in an isolated iframe.
- Direct URL: `/admin/preview/<lang>/theme/<key>?v=<version>&state=<n>&names=short|long`.
- CI uploads every screenshot as the `theme-screenshots` artifact, so the owner can compare them with the design.
