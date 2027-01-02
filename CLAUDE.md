# Working on Bahja

Read `docs/ARCHITECTURE_PROPOSAL.md` first; it is the source of truth for decisions. The original
product spec's §74 business rules override assumptions.

- **Next.js 16**: APIs differ from older versions (e.g. `proxy.ts` replaces middleware, request APIs
  are async). Check `node_modules/next/dist/docs/` before using an API you're unsure about.
- The platform owns business logic; themes (later, `themes/`) only render data through the theme SDK.
- `src/server/**` is server-only. Client components (`'use client'`) must not import it
  (an ESLint rule blocks this in `src/components`).
- Every admin page **and** server action calls `requireAdmin({ permission })`. Never rely on hiding UI.
- Important admin actions write to `audit_logs` via `recordAudit`, inside the same transaction as the change.
- Never put secrets (password hashes, TOTP secrets, tokens) in audit `before`/`after` values.
- **Front-end changes need the owner's go-ahead on examples first** (owner, 2026-11-08): before changing how the website
  looks (storefront, order pages, receipt, Admin), show the owner examples of the result (mock-ups or screenshots of a
  draft, before/after) and wait for their choice. Don't edit the live front end until they approve. Designs (themes) the
  owner sends as artwork are built as sent.
- User-visible text goes in `src/i18n/messages/{ar,en,ckb,bdn}.json`. **Kurdish (ckb/bdn) is approved automatically**
  (owner rule, 2026-10-20): write the Sorani and Badini directly, never wait for the owner, and list every new Kurdish
  text in a `docs/translations/KURDISH_REVIEW.md` batch marked "✅ AUTO-APPROVED"; the owner checks and corrects them
  in Admin → Translations.
- Schema change: edit `src/server/db/schema`, run `pnpm db:generate`, commit the SQL in `drizzle/`.
  Custom SQL (triggers, grants) goes in `pnpm drizzle-kit generate --custom` migrations.
- Before pushing: `pnpm lint && pnpm typecheck && pnpm i18n:check && pnpm test && pnpm build`,
  plus `pnpm exec playwright test` for UI changes.
- The owner works in several chats at once, each on its own branch. **Stay current with `main`:** run
  `git fetch origin main && git merge origin/main` when you start a task, again before every push, and
  before opening a PR (merge, never rebase or force-push a pushed branch). Resolve conflicts keeping both
  sides' work. If `main` added migrations, renumber yours after them: take `main`'s `drizzle/meta`, delete
  your migration SQL, run `pnpm db:generate` again. Kurdish review batch numbers: take the next free number.
  Then rerun the checks above before pushing.
- Themes live in `themes/<key>/v<N>/` with a `manifest.ts` (`defineTheme`). The registry
  (`src/theme-registry/generated.ts`) is generated automatically; never hand-register a theme.
  Theme code may only import `@/theme-sdk` and `@/catalog` (ESLint enforces this).
- Every theme has a permanent number in `themes/numbers.json` (shown as `#N` in Admin). When the owner says
  "theme 7", look the key up there. A new theme folder gets the next number when the registry is generated;
  commit the file. Numbers are never reused.
- The owner can replace either side of a theme's printable card with their own artwork in Admin
  (`themes.card_design`, `src/server/catalog/card-design.ts`); the platform writes the text on it.
- Newborn extras (`story`, `sticker`, `bottle_label`) are platform features drawn by `src/components/print/Products.tsx`
  on the owner's artwork (`src/server/products/*`), or by the design's own `print/Story|Sticker|Bottle.tsx`
  (THEME_CONTRACT §6). Anything shown before payment is watermarked by the server's render (`isPaid`);
  files (PNG/PDF) are only served once paid.
- Customer photos (`photos` feature, manifest `photos: { max ≤ 50, min, aspect, labels, set }`) are stored per invitation
  (`invitation_photos`, files under `photos/`, `src/server/photos/*`). Themes draw `props.photos` with `<Photo>`, and must
  look right with fewer photos than `max`. They are personal data: housekeeping deletes them with the guest data.
- Customer songs (`custom_music`, a platform feature that needs `music`): the upload (audio or video) is converted by
  ffmpeg to a 2-minute MP3 (`src/server/media/song.ts`, `src/server/music/*`) and plays instead of the design's song.
  The customer must confirm their rights (audited). Personal data: deleted with the photos.
- Photo collages (`collage_polaroids` / `collage_story` / `collage_wall`, platform features, `src/catalog/collages.ts`): the
  customer's photos fill each collage of their package (the order form asks for the largest one's count), drawn by the SDK's
  `<Collage>` (`src/theme-sdk/collage.tsx`), in the design's typefaces when it has `print/Collage.tsx` (THEME_CONTRACT §6).
  Watermarked previews before payment; the JPGs only once paid.
- Couples (owner, 2026-10-31), and Friends (2026-11-14, the same for two friends): sections that are not an invitation (no date, venue or replies), mainly photos plus video (a Friends package need not have one, 2026-11-19). A design sold in both reads `props.occasion`.
  Its designs are **template designs** (manifest `editor: 'template'`): the customer fills the design in place
  (`TemplateEditor`, texts saved via `/p|r/[token]/text`, `src/server/template/*`) instead of the order form; the SDK's
  `<EditableText>`, `<PhotoSlot>`, `<VideoSlot>` (THEME_CONTRACT "Template designs"). A package can sell fewer photos
  than the design holds (`packages.photo_limit`); a design with photo sets (`photos.set`, e.g. BAHJAFLIX v2's rows of six)
  sells whole sets, each set fills on its own (an empty set is left out), so find a place's photo by its `index`. The video (`video`, `src/server/video/*`, ffmpeg in `media/video.ts`):
  one MP4 of at most a minute, personal data deleted with the photos. Posters: landscape and portrait sold separately
  (`couple_poster_landscape` / `_portrait`, `src/catalog/posters.ts`; the older `couple_poster` = both). A step after the page
  editor (`?step=posters`, `PosterEditor`, `invitations.poster_choices`) lets the customer change every text of each poster
  (manifest `posters.texts`) and its pictures, including a picture uploaded for that poster only (an `invitation_photos` row at
  place 100/101, never listed with the page's photos); drawn by the design's `print/CouplePoster.tsx`, with Bahja's website,
  WhatsApp/phone and Instagram from Settings at the bottom.
- **#35 Museum for Two: v1 and v2 are frozen** (v2 = v1 + the Kurdish wardrobe; most likely on sale, 2026-12-28): `v3` is v2 without the
  wait before the garden's card, `v4` adds the customer's own statue: `v5` (#36: `v3`) adds the
  next line's three (frozen: live since 2026-12-31), `v6` (#36: `v4`) films a customer's own statue only from in front
  (`ownShot`, owner 2026-12-31; live, so frozen too): copy it for the next change. Ask before changing it: a changed manifest of an activated version stops the whole site's deploy.
- **A customer's own statue** (owner, 2026-12-31): Admin → the invitation → «Their own statue»: the owner uploads a .glb / .obj / .stl made for that
  customer, for that order only; it replaces room 3's marble couple, as high as the usual one by itself (a pose too wide for the circle is made smaller, `REACH`), with a size (60–120%, never past the silk), a turn, and white marble or the file's own colours (`colours`; #35 from `v5`, #36 from `v3`).
  `src/server/statue/*` (`prepare.ts` keeps the shapes and colours, ≤ 100k triangles, one tall, parts `skin|hair|cloth|deep`), `invitations.statue_asset_id|statue_look`,
  manifest `statue: true` (#35 from `v4`, #36 from `v2`: `Stage.replace`), `props.statue`. An order made with an older version moves to the newest one
  that has it (then frozen). The two beside it stay characters; without 3D the usual picture is shown. Personal data: deleted with the photos.
- **Something else instead of the dinosaur** (owner, 2026-12-31: a huge duck): Admin → the invitation, the same upload as the statue (`setStatue(…, 'beast')`,
  `?for=beast`, `invitations.beast_asset_id|beast_look`, manifest `beast: true`: #35 from `v6`, #36 from `v4`, `props.beast`), always in its own colours, 5 m high; `Stage.stand`
  takes the skeleton out of the baked room (a switch there picks the dinosaur or the owner's huge duck at 120% without uploading: `READY_BEASTS`, `public/museum/duck.glb`) and the camera rises before it (`beastShot`); the plaque's «Tyrannosaurus Rex» goes. That invitation only; deleted with the statue.
- **The museums: language, songs, any room** (owner, 2026-12-31; #35 `v5`, #36 `v3`): the visitor picks one of the four languages at the doors
  (`language.ts`, kept on the device; our own ready lines follow it, what the customer wrote stays as written). Songs: manifest `music`; the design's
  song or the customer's own (`custom_music`) begins with «Yes», a button beside the passport stops it, a voice note quiets it. A song the owner picks
  for one paid order in Admin plays even when its package has no music (`changeInvitationMusic`). «Check the rooms» (Admin → the invitation, or the
  design; manifest `rooms`, `props.inspect`) shows a strip 1–14 straight into any room; nothing is sent or kept. An order moved to a newer version:
  `src/server/invitation/version.ts`.
- **#36 Christmas Museum for Two** (`christmas-museum`, owner's «Christmas edition», 2026-12-28): a design of its own, a copy of #35's `v2`, so the
  museum itself stays as it is. Different in it: the doors dressed for Christmas (`assets/entrance`, both trees in view on narrow phones) and
  room 11, two trees and a present with each name (`engine/christmas.ts`; `Stage.lantern`: «Light the trees» or a tap, the lanterns as they
  walk, then the trees and last their stars). An improvement to the museum's rooms goes in both. Its film: `MUSEUM=christmas-museum/v1 node scripts/museum/film.cjs …`;
  the museum's e2e: `MUSEUM=christmas-museum`.
- The museums' sample on the website (`/t/`) shows the sweater and the evening dress (owner, 2026-12-28; `src/catalog/sample-wording.ts`); a customer's
  own form starts with them too, the Kurdish clothes are a choice.
- Guided designs (owner, 2026-12-24, #35 Museum for Two): a template design with manifest `guide: true` is filled in its own
  form (`Guide.tsx`, one step a room, approved by the owner as a mock-up) through `GuidedEditor`; checkout follows at `?step=checkout`.
  Lines may be long (`multiline`) or start `empty` (`missingWording` guards checkout). Its voice note (`voice_note`,
  `invitations.voice_asset_id`, `src/server/voice/*`, a minute at most) is personal data, deleted with the photos. The museum: `engine/visit.ts`
  (what is said and offered), `engine/stage.ts` (3D), `engine/flat.ts` (pictures, no WebGL). The owner will improve its rooms one
  by one: don't redesign a room unasked. THEME_CONTRACT "Guided designs".
  Walking freely with a joystick, full screen, in all fourteen rooms (owner, 2026-12-24): `engine/roam.ts`, a plan per room in
  `WALKS` (places to go, views, what is put aside so two can walk by); led by the joystick, arrow keys or a drag, the floor
  read from the room's model (`reread()` after something moves). On the screen only the joystick and the stamps: no label or
  panel; words come on a card when something happens at a place (`Visit.at`, `show`) and go as they walk on. The way is shown by
  a ring and an arrow on the floor. Its button is for keyboards and screen readers. `tests/unit/museum-roam.test.ts` walks every plan.
  The owner redesigns the rooms one by one in Blender (2026-12-24, all fourteen done): `scripts/museum/room.py` (needs a Python with
  `bpy`) bakes a room's own light into its colours, `pack.py` writes `NN.glb` and its pictures, `engine/baked.ts` shows them unlit
  (`BAKED` in `models.ts`);
  then `node scripts/museum/squeeze.mjs NN.glb` halves the file, nothing lost (`engine/unpack.ts` opens it). The next two rooms download while
  the couple is in this one (`engine/ahead.ts`, owner 2026-12-25), so a new file a room needs goes in `filesOf` (`models.ts`); such a room has its own size, doors that swing and its own way on (`WALKS` `bounds`, `beyond`, `ground`).
  **From room to room without a cut** (owner, 2026-12-26): `engine/join.ts`, one doorway per room (`JOINS`: its place in this room, `out`, and
  the same place in the next one, `into`). The next room is built behind its closed doors while they walk (`Stage.join`), seen through
  them as they open (a stencil: the two rooms need not fit into each other), walked into (`Stage.path`), and the doors close behind them.
  A changed exit or entrance: move its seam; `tests/unit/museum-join.test.ts` walks all thirteen. Only with reduced motion or in
  pictures are they put into the next room.
  **The entrance** (owner's own design, 2026-12-26): no cover (`opening: 'auto'`); the ticket (`Entrance.tsx`) before the museum's doors, a picture,
  with whoever asks (the customer's own character) on the red carpet (`engine/plead.ts`: the designer's twelve poses, one a «No», the face more fed up
  each time, `Face`; a leap at «Yes»). «No» flies away with other words, «Yes» tears the stub off and leads into room 1; read upright or sideways, the
  phone is turned only after it. Its picture in the form: `doors` (`pictures.ts`).
  **Coming back** (owner, 2026-12-26): the room they are in is kept on the device as they enter it and as its stamp is taken (`Visit.spot`), so the
  doors then offer «Carry on from room N» instead of the question; the customer's form opens at the step they left. **Never stuck**: walking into an open doorway beside the
  ring counts as on it (`Stage.passing`, `Roam.reached`), whatever a push of the stick began (getting up, letting go) ends before anything else plays (`leave`), a scene that fails offers its room again.
  `engine/couple.ts` moves the two: apart, hand in hand, seated (`seated.json` from `scripts/museum/seated.py`). Room 1: the guest
  walks in alone and takes the hand held out. Room 2: they sit on the bench before the painting (the owner's `oil.js`, 4 to 3).
  Room 3: the guest's free hand pulls the tassel (`Couple.grip`), the silk opens on its round rail (`engine/silk.ts`), and the
  statue is the two of them as they are dressed, in marble (`engine/marble.ts`), in the pose the customer chose (`Museum.pose`,
  `posed.json` from `scripts/museum/posed.py`); then they stand beside it in the same pose until they walk on. The plate under it has a line of its own for
  the names above the words (`plinthNames`, may be empty; #35 from `v5`, #36 from `v3`).
  Room 4 (`Stage.wonder`): the footprints light one after another as they walk (`FOSSIL`, `lit` in `baked.ts`), the camera runs along the
  skeleton, they glance at each other and look up into its jaws (`Couple.gaze`), then their plaque (`plaque()` in `pixels.ts`);
  the footprint gate slides open on the tunnel.
  Room 5 (`Stage.ceremony`): at the crest a card waits for «Join the crest» (or a tap on the view, `Visit.halves`); both press the star on
  their half with a free hand (`Couple.press`; she is on the left, he on the right, whoever the guest is: `letterOf`), the crest rises over the
  gate, the knights bow in pairs on their planted swords (`Bow1W`, `Blade1W`…), and the gate lifts its two swords before its doors slide.
  Room 6 (`Stage.resonance`, `engine/globe.ts`): lit by the couple's own two colours (hers left, his right), so its light is baked in three
  layers (`LAYER=0|1|2` of `room.py`, each with `ONLY=floor` too), put together in `baked.ts` (`tinted`) with the designer's look (`06-look.webp`); its
  floor mirrors the room. They let go, walk round to their sides (`Couple.two`, `PLASMA`), a fingertip each on the glass (`Couple.tips`, `contact()`), the
  needle runs past 100 and only then the sender's words are lit; pushed on, they meet behind the globe (`rejoin`). Dragging moves both hands.
  Room 7 (`Stage.circle`, `weave`, `engine/woven.ts`): lit in three layers like room 6. In the circle (`CIRCLE`) two bundles of threads, each the
  other's mirror (`thread()`), grow from their shoes, sweep round, cross and close as a heart, almost touching; a card waits for «Weave the
  lights» (or a tap), then they join and the customer's word (a whole line, never slanted or mirrored in Arabic or Kurdish; the initials when left empty) lights
  up from its middle. Walking on, the threads let go of the floor, and the beads part on the mirrored walk.
  Room 8 (`Stage.uncover`, `unseal`, `fold`, `ride`): «Lift the glass»: a step to the desk (`DESK`, the guest's free hand in the middle), the hand lifts
  the case by its knob, the envelope slides out; «Break the seal»: the hand presses the wax, the flap opens and the page rises with the
  customer's own words, brought before their eyes and read on the paper itself, never in a text box (owner, 2026-12-26): `pages()` in `pixels.ts`,
  a longer letter page by page (`turnSheet`); folded, it can be read again without a second stamp. In the lift a button rides it up 3.85 m, from the dusk to the first stars, into room 9.
  (The puppy in room 9 has no tail; owner, 2026-12-26.)
  Room 9 (`Stage.theater`, `raise`): up to three little stages (`THEATER`), only those whose dream has words, closed up in the middle
  (`stages()`; so the room is baked without them, `apart` in `room.py`, each by itself, with a soft shadow of its own). They stay on the
  brass circle and look at the stage being shown; «Lift the curtain» sends the view to it, its curtain (a morph, `pleats`) goes up, and its
  words stay until «Next dream» is pressed. A dream may have the customer's own photo in place of its miniature (manifest
  `photos.attached: 3`, `DREAM_PLACES`, `scenery()` in `pixels.ts`; one that doesn't load leaves the miniature). The key opens the star doors to the right.
  Room 10 (`Stage.firstStar`, `connect`, `engine/swans.ts`, `sky.ts`): round the recliner to its front; «Find the first star»: they sit and lean back
  (`Couple.recline`, `moves.json` from `scripts/museum/moves.py`), the guest points up (`Couple.point`) and two stars come; «Connect our stars» (or a tap)
  draws two swans in gold wire, the owner's own points and order (`SWAN`, `WIRE`, `MOMENTS`), then the date (or the initials) and the
  dedication (`skyLines`: `date`, `sky`, 64 letters, may be empty). The card switches to the whole dome and offers «Save our sky» (1080 x 1350, drawn in
  the browser, never sent). Its entrance from the star walk is ours; the two shutters open on a moonlit terrace.
  Room 11 (`Stage.lantern`, `embrace`, `relax`, `engine/fireflies.ts`): baked twice, its lanterns dark and burning (`LIT=1` of `room.py`; `_LIT` colours,
  `burning()` in `baked.ts`), so the light runs along the path from the first lantern (`spark`, `run`) as they walk to the middle. The message (`garden`, 66 letters,
  left empty = no message) is on the card only; «Share a hug»: hands let go, they turn (`Stage.faced`), arms round each other, the palms turned to the other's
  back (`Couple.hug`, `rest()`), as often as they like; walking on, their arms relax and their hands meet again. A free inner hand is the outer one's mirror,
  skinned to forearm and hand (`opened()`).
  Room 12 (`Stage.ball`, `home`, `engine/dance.ts`, `mirrors.ts`): three halls, one per dance (`HALLS`, `12-govend|chobi|waltz.glb`, only the chosen one is
  loaded; `pack.py 12-govend …`). «Take the floor»: the curtain is drawn (`StageL|R`) as they turn to the guest, then the dance, twice the film's phrase: `figure()` is the
  designer's own formula (hips, planted feet, linked hands), limbs by two-bone and never stretched, the skirt with the leg (`skirt`); the waltz is held with both
  hands uncrossed. In the govend whoever invited (never by gender) leads with the handkerchief (`Kerchief`). They look at each other until they dance again or walk on. The far
  curtain opens only after the stamp, on two long mirrors that really show them (`Mirrors`: the scene drawn again in a stencil, only while in view).
  Folk steps are paired adaptations: the designer asks that people who know them check before selling.
  Room 13 (`Stage.display`, `give`, `engine/souvenir.ts`): the gift waits wrapped on a tray with the guest's name, on a stand before whoever gives it (the customer,
  never by gender: the stand changes sides). «Open the display»: along the counter, then the gift turning on its stand (the guest changes it there when the customer let them choose);
  «This one» / «Unwrap it»: the giver lifts the tray by its rim, the guest's palms come under it before the giver lets go (`Couple.serve`, `tend`, `support`; `missed` = how far a hand is
  from its place, all under 5 cm), then they join hands and the guest carries it in their free hand from there on, into room 14 (`Stage.carry`). «See again» never adds a stamp. The wall
  behind them is ours (the design was open there). The form's gift pictures are taken in this room.
  Room 14 (`Stage.finale`, `frame`, `nestled`, `Couple.close`): the glass bridge over room 1's court at night (its floor 6.22 m down, `ground` in `room.py`). «Take our photograph»: the
  fountains through the glass, the camera round them as an arm goes round each other's back, the guest's gift on the outside; the customer's last words and question. The answer changes
  nothing in the room; the guest is told first that the customer will see it, and every answer given (Yes, No, Later; again on another walk) is listed on the customer's receipt
  (owner, 2026-12-25; manifest `asks`, `useGuestAnswer`, `guest_answers`, `src/server/guests/answers.ts`; deleted with the guest replies). The portrait looks into the camera; each «Take another» changes to the look at each other and back. «Keep» gives the last stamp, once only, and keeps the
  photograph on the device (the two characters, `Visit.shelfMark`), so the keepsakes open again after a refresh.
  **Clothes, hair, beards** (owner's «Kurdish wardrobe», 2026-12-26): each wears the sweater / evening dress (from the start; owner 2026-12-28: not Kurdish by default) or the Kurdish suit or gown
  (`wearA|B`), in any of the eight colours: `engine/wardrobe.ts`, cut from code on the two skeletons; the hanging sleeves fall by their weight and the skirt has a shape for her lap
  (`settle`, after every pose). Hair colours (`toneA|B`, `TONES`, brows too), low bun and long beard in `engine/hair.ts`; glasses are worn too. The hijab is laid on whatever she
  wears (`over()`). In the form's second step they are dressed live in 3D (`Fitting.tsx`, `engine/mirror.ts`; without 3D the cut-out pictures `suit|coat|gown|dress0-7`).
  Stamps, gift stickers and the passport (jade or night; front, stamps, both) are the owner's artwork (`assets/keepsakes/coins.webp|gifts.webp`, 2026-12-25), drawn by `engine/pixels.ts` once `loadArt()` has run.
  **A button in every room, now and in new ones** (owner, 2026-12-25): walking to a place plays nothing. A card waits there with its button
  and the scene plays when it is pressed (`Visit.offer`; each dream, the last star and the hug too). Stamps and gates need no button.
  **Every finished room comes with an MP4 for the owner** (2026-12-24): the couple walking in it and its cinematic moment,
  `node scripts/museum/film.cjs <room> <file.mp4> [photo]` (1920 x 1080). On phones the museum is played
  horizontally only (held upright it asks to turn the phone, like Memory Museum), so pictures of it are horizontal too,
  and every room is checked on a phone held sideways too (joystick, cards and the two in the frame).
- Several videos (owner, 2026-11-19): a design with more screens declares manifest `videos.max` (2–3) and gets `props.videos`
  by place; place 0 is `invitations.video_asset_id`, places 1–2 `invitation_videos`; packages sell `video_limit`. Packages
  can also offer only some of the design's colour sets (`packages.palette_ids`, null = all), copied onto the order.
- 3D galleries (`<Gallery3D>` in the theme SDK, `src/theme-sdk/gallery3d/*`): the design's glTF model + a `GalleryPlan`; a room is a
  photo set, so packages sell rooms. Always keep a flat version (no WebGL, and the template editor). THEME_CONTRACT §6.
- 3D worlds (`<World3D>`, `src/theme-sdk/world3d/*`): a small building to walk and play in (#30 Pink Dreamhouse, owner
  2026-11-19): a `WorldPlan` (floors, stairs as ramps, rooms, photo places, screens, plates, things a tap moves, paint by
  colour slot, textures, ceilings, round parts, built drawers); the design answers taps and `onNear` (an «Open» button).
  One model per package size (photos sold: 6 / 12 / 24). Photos attached to things (manifest `photos.attached`, places
  from 50, e.g. a drawer's photo) are optional and not counted in a package's photos. THEME_CONTRACT §6.
- Cafés' virtual tours (owner, 2026-11-21): not designs. Admin → Tours (`tours.manage`) holds each café's own `.glb`, logo,
  buttons and subscription end date; `/tour/<slug>` (for its Instagram bio) walks it full screen (`src/components/tour/*`).
  How to make a model: `docs/TOURS.md`. A café redrawn from its scan in animation style is built from code in `tours/<café>/`
  (`node tours/<café>/export.cjs`, e.g. `tours/koupup/`). A tour can have a barista (`BARISTA`, «Get a coffee/cookie», sips and
  bites in the visitor's hands, `src/components/tour/visit.ts`), staff going round wiping tables (`CLEANER`, `staff.ts`)
  and seats (`SEAT_<n>`): docs/TOURS.md. A café's menu rides in its model (`MENU`, e.g. `tours/koupup/menu.json` from
  the café's own online menu by `tours/koupup/menu/make.py`): visitors order from it at the counter or from the paper menu
  on a table (seated: the waiter), the barista makes each drink by its recipe steps and they pay in dinar notes
  (`src/components/tour/menu.ts|drink.ts|barista.ts`).
- **Every 3D space made for the owner has an editor** (owner, 2026-11-23): each piece of furniture and decor is its own
  item with a permanent code (`ITEM_<code>`, codes kept in `tours/<café>/items.json`, never reused), and the owner moves
  and turns items in Admin (tours: Admin → Tours → Open the editor, `src/components/admin/TourEditor.tsx`, saved in
  `tours.item_edits`). When the owner names an item by its code ("#37"), look it up there. docs/TOURS.md.
- **Museum for Two between friends** (owner, 2027-01-02; #35 `v7`, merged on the owner's word 2027-01-02; frozen once switched on: copy it to `v8` for the next change): the customer's
  first question is couples or friends (`mode`); `museum.friends` is then set (two characters of any kind, never by gender: `engine/friends.ts`, a second man or woman is a mirror twin,
  `twin.ts`). Hands free, no romance: words in `friends-words.ts`, the form's in `friends-guide.ts`. Room 1 a wave and one of the owner's three handshakes (`shake`, `engine/shakes.ts`), 3 back to back / superheroes,
  4 dinosaur / duck / capybara / penguin with a joke, 5 swords raised, 6 a meter that is held, 7 star / infinity, 8 airmail, 10 two ducks, 11 the secret handshake, 12 freestyle for the waltz,
  13 the owner's five gifts with names, 14 a high five and a wave; the passport's title and a picture each. The owner's movements: `gestures.json`, `shakes.json` (`scripts/museum/gestures.py|shakes.py`).
- **Characters: two mandatory skills** (owner, 2026-11-24): whenever working on human characters, facial design, body
  anatomy, skeletal rigging, character animation, NPC behavior or object interactions (e.g. the tours' barista and
  waiter, `tours/<café>/barista.js`, `src/components/tour/barista.ts|staff.ts|visit.ts`), always consult and apply both
  skills: `character-anatomy-animation` and `npc-interaction-animation`. They are mandatory quality standards for all
  character-related development in this project. Build on the reusable system (2026-11-24): bodies are skinned on a
  real skeleton (`tours/koupup/people.js`: spine, neck, shoulders, elbows, wrists, two-part fingers and thumb, hips,
  knees, ankles; eyes, lids, brows); `src/components/tour/character.ts` poses them by layers (walk driven by the
  distance walked, two-bone arm IK from `ik.ts`, finger poses, gaze, blinking); `interaction.ts` has the steps (walk,
  approach within reach, take, place on a surface, carry, hand over on contact). Nothing changes hands without a hand
  on it, and nothing flies; held things follow their hand's socket in the world. KOUP's staff (2026-12-08) are the owner's MakeHuman model
  on that skeleton with recorded Mixamo movement (`tours/koupup/real.js`, clips `<P>:idle|walk|work|take` in the model). `?debug=1` on a tour shows sockets and
  reach targets and logs each contact's error (`window.tourContacts`); `tests/unit/tour-ik.test.ts` tests the arithmetic.
  KOUP's guests at work (owner, 2026-12-14): two doctors and an architect at their tables (`tours/koupup/guests.js`,
  `GUEST_<P>` in its chair's item, one baked loop `<P>:loop` played by `src/components/tour/guests.ts`; docs/TOURS.md).
  Talking to the waiter (owner, 2026-12-15): «Talk to the waiter», his ready replies and the owner's codes, all words edited in
  Admin → Tours → the tour (`tours.waiter`, `src/catalog/waiter-talk.ts`, `src/server/tours/waiter.ts`; codes checked on the
  server only). A code's action: the boss (`BOSS`) comes out of the men's room and punches or kicks the waiter
  (`src/components/tour/boss.ts`), after the waiter's plea and the visitor's «no mercy»; docs/TOURS.md.
- Guest signatures and the signature board (owner, 2026-11-27): guests may sign under their message (a pad the
  platform adds under every design's `textarea[name=message]`, `src/theme-sdk/runtime.tsx`; strokes on
  `guest_responses.signature`); the keepsake shows them under each name (`KeepsakeMessage.signature`, or the platform
  adds them, `src/components/print/KeepsakeSignatures.tsx`). A newborn's guest form has no "how many of you". The
  signature board (`src/catalog/signature-board.ts`) is an add-on for weddings and newborns, offered only on a design
  whose board artwork the owner uploaded (Admin → the design; price and people per board in Settings): every message
  in its guest's own ink (neighbours never share one) on welcome-board-size boards, laid out in the browser
  (`src/components/board/layout.ts`), arranged by the couple on their receipt (`BoardEditor`, `invitations.board_arrangement`),
  printed by `renderBoard` (PNG/PDF, watermarked until paid).
- Referrals and rewards (owner, 2026-12-02), no accounts: a customer is their phone. Every paying customer gets one code
  (`referral_codes`, `BAHJA-XXXXX`), shown quietly at the foot of their invitation (`ReferralNote`, in the design's own
  colours); a guest gets Settings' % off their first order, and each paid referral earns the customer % off a later order,
  added up to the cap (`referrals`, `reward_redemptions`, `src/server/referrals/referrals.ts`). An order takes ONE discount:
  a coupon, a referral code, or the customer's rewards (after a phone check: WhatsApp code or an earlier invitation number).
  Rewards are earned only when the referred order is paid, freed when an order is never paid, taken back on a refund
  (Admin → Orders → Mark refunded). Admin → Referrals. Everything is checked on the server.
- **Every wedding and engagement design offers Nishani / Henna night / own words** (owner, 2026-12-02): it reads
  `props.eventWording` (invitation, card, shapes, keepsake; at least one quiet line naming the event when its own wording
  never names the wedding) and its first such version is in `EVENT_WORDING_SINCE` (`src/catalog/occasion-wording.ts`).
  `tests/unit/occasion-wording.test.ts` fails for a new design that doesn't.
- The Nishan section (owner, 2026-12-10; `nishan`, seeded, picture `public/occasion-art/nishan.webp`): the owner sells wedding
  designs there too («Also sold in»). It is in `EVENT_KIND_SECTIONS`: its invitations name the Nishani by default
  (`occasionEventWords`) and the order form still offers a henna night or own words. The choice only appears on a design
  version from `EVENT_WORDING_SINCE` on, so a design still on sale in an older version doesn't ask: activate the newer one.
- A newborn's guests who send congratulations are never asked if they're coming, so no coming / not coming counts are
  shown for them, on the invitation or the receipt (`attendanceUnasked`, owner 2026-12-10).
- Moving decorations (owner, 2026-12-02; texts, QR codes and the card's sides 2026-12-03): the owner drags, resizes and
  turns a design's pieces (decorations, texts, groups, QR codes) on the invitation and on the card / each shape, both sides
  at once, and can drag a piece onto the other side (Admin → the design → Move decorations, `?arrange=1` on the admin
  previews, `AssetArranger`). A card is arranged for one QR code and, separately, for two (`card:front~photos`, guest photo
  sharing; falls back to the one-QR arrangement). Saved per design version (`theme_versions.asset_edits`,
  `src/server/catalog/asset-edits.ts`), applied in the browser by `<AssetEdits>` (`src/lib/asset-edits.ts`; pieces named
  `deco-c#0`, `t:<style>#n`, `b:<style>#n`, `qr:0|1`; a piece sent to the other side is copied there, the side printed
  alone keeps the other side off the page). Surfaces are marked `data-asset-surface`; a new design needs nothing for it.
  A design that doesn't print the guests' photo QR gets the platform's on the back (`ExtraQr`).
- The editor opens small (owner, 2026-12-22): one thin strip of buttons; «?» shows the help text (remembered in the
  browser, `bahja.arranger.compact`); the language note is the language switch's tooltip.
- Editor extras (owner, 2026-12-04): pieces snap to the side's edges and middle and to other pieces (pink guide; Alt =
  free); a text's letters change size (`AssetEdit.f`, applied with CSS `zoom`: same width, rewrapped; shifts divided by it;
  on a QR code only its caption's words). The platform's second QR is as big as the design's own, its caption on one line.
- Texts' areas (owner, 2026-12-05; since 2026-12-19 no «Longest texts» view: areas measured before are kept, new
  texts are given a frame): each text's area (`AssetEdit.a`, by language: centre without the owner's shift, size before `s`, at letters
  `f`; saved with the placement); amber frames show them in both views. Everywhere a design is drawn, a text larger
  than its area gets smaller letters (`fitInto`, `data-asset-fitted`; the pages pass `lang`), so whatever the customer
  writes, the owner's arrangement holds.
- A text's own frame (owner, 2026-12-11): in the editor the owner drags the squares of a text's amber frame (any width and
  height) and picks where the text sits in it, Right / Middle / Left and Top / Middle / Bottom (`AssetEdit.b` = `[w, h]`
  as shares of the side's width, `ah`, `av`; kept with the arrangement, so per language like the rest). `applyBox` draws
  the text that size wherever the design is drawn, keeping its centre and the room it took (nothing around it moves);
  a longer text gets smaller letters. The frame replaces the measured area. A card's QR code always shows its caption,
  whatever the design's CSS (`CardPages`, `e2e/qr-captions.spec.ts`).
- Two-QR card follows the one-QR card piece by piece (owner, 2026-12-12): `~photos` slots hold only the pieces moved on
  the two-QR card (a piece put back in place is kept, neutral); `editsFor` lays them over the one-QR arrangement,
  `variantOnly` reads them. Moving a piece on the one-QR card lets go of the two-QR card's copy of it (placed as it was).
  Decorations drawn by a design's styles on cards/shapes (no picture or words, e.g. a «—◇—» rule) are pieces `c.<style>#n`.
  The platform's photo QR takes the card's own direction (`ExtraQr dir`), so it prints where the editor shows it.
  It is drawn in the design's own QR box (owner, 2026-12-13: `copyBox`, same light panel, margin, corners, border).
- Everything on a card is a piece (owner, 2026-12-18: «every single thing is editable, every line too»): besides texts,
  pictures and `c.` decorations, every drawing (`<svg>`), thin or unnamed line and frame is a piece `l.<style>[>tag]#n`
  (listed after the others, so older names never change), and the customer's signature is `sig.<style>#n` (the same name
  for every customer's). Tiny pieces get a box big enough to grab; bigger boxes lie under smaller ones.
  `e2e/all-editable.spec.ts` fails when anything visible on a card or shape can't be moved. Style names: `styleName` reads
  both `file-module__code__name` and Next.js 16.4's `code_name` (6 characters) as `name`; arrangements saved under 16.4's
  names (2026-12-17/18) are read as the plain ones by `normalKey` (the newer move wins).
- Hide any piece (owner, 2026-12-18): the editor's «Hide piece» (`AssetEdit.h`) keeps a piece off the card or invitation,
  its room kept (`data-asset-hidden`; still counted, so later pieces keep their names); the editor shows it faded to show
  it again. The card styles carry every fixed line of the owner's references (`occasionLines`, `cardLines`); the owner
  hides those not wanted.
- Finding a piece (owner, 2026-12-28): the editor's «☰ Pieces» lists every piece of the page by its words or what it is
  (`pieceLabel`), searchable, lit up on the page as it is pointed at, with an eye to hide/show it; a click where pieces lie
  on each other opens «Which piece?» with just those, the top one first (it replaced clicking again to go down the pile).
  A QR code sent to the other side or hidden takes its caption with it (`QR_CAPTION` in `CardPages`).
- Copy a piece (owner, 2026-12-22): the editor's «Copy piece» makes a piece of its own, named after its original with
  `*<n>` (`t:name#0*1`, `copyOf`, `nextCopyKey`), drawn as a copy (`placeCopy`) on this side or the other (`to`, placed by
  its corner), moved, sized, turned, hidden or sent across like any piece; «Delete copy» removes it. The original stays.
- Signatures on the separate card (owner, 2026-12-22): the customer's signatures go on its back in place of the names
  (`ArtworkCardBack`; `StyledCardBack` draws them in the card's ink with a CSS mask). With a separate card the customer
  may sign even when the package has no signature pads (`maySign`; the add-on's own step 4 then, `signs: 'here'`; the
  form's own pads otherwise, `'above'`); the invitation and the design's card still show them only with `signature`.
  The order form's preview shows sample signatures (`/t/.../xcard?sg=1|2`).
- Separate cards offer the owner's suggested card paragraphs (`suggestedParagraphs(occasion, 'card')`, a newborn's own)
  after their ready ones (`cardParagraphs`, given the order's occasion everywhere it is read).
- One invitation only (owner, 2026-12-03): Admin → the invitation → «Move pieces on this invitation only» opens the same
  editor on the customer's own invitation and printed cards (`/admin/preview/<lang>/invitation/<id>[/card?card=]`); saved on
  `invitations.asset_edits` (only what differs from the design, `ownChanges`), laid over the design's by `layerEdits`
  wherever that invitation is drawn (`invitationAssetEdits`). Words: «Change any text» (`text_overrides`). The platform's
  second QR caption copies the design's own QR caption (`ExtraQr`).
- Every design has an online invitation, newborn included (owner, 2026-10-28). A manifest with `onlineInvitation: false`
  is files only: never link to or serve `/i/` for it.
- Customer view (owner, 2026-12-26): Admin → the design → «Go to customer view» lets this browser go through the
  customer's own pages for a design not on sale (design page, its sample `/t/`, order form, preview, checkout, receipt),
  4 hours, with a strip at the top saying so (`CustomerViewBar`). The admin cookie stays on `/admin`, so the storefront
  reads its own signed cookie (`src/server/storefront/customer-view.ts`, set only by `goToCustomerViewAction`; the admin
  must still be active). Checkout there makes a test order (`test_level = 'view'`), paid at once, no payment page; the
  Test orders panel lists only its own levels.
- Test orders (owner, 2026-12-03): Admin → the design → Test orders makes a real paid order of the design's biggest package
  with every add-on, at `small` / `medium` / `max` in any language (`src/server/orders/test-orders.ts`, words in
  `src/catalog/test-orders.ts`). They go through the customer's own steps but are marked (`orders.test_level`): no invoice
  number from the year's series, nothing sent, never counted (orders list, customers, analytics). A new order query that
  counts money or customers must leave them out (`isNull(orders.testLevel)`).
- Separate cards and Add ons (owner, 2026-12-06): Admin → Cards holds printable cards that aren't any design's own
  (`extra_cards`, `src/server/extra-cards/*`), each with its price, artwork per side, ready paragraphs (general per language
  in `src/catalog/extra-cards.ts` / Settings, or the card's own) and «Move texts». Any design's order form offers one as an
  extra card (`ExtraCardAddon`, opens in place): card, a ready or own paragraph, which QR codes (invitation if online,
  guests' photos if bought); choice on `invitations.extra_card`, placement for one invitation under `xcard:` keys; PDF/PNG
  on the receipt once paid. The home page's «Add ons» sells a card or the photo QR alone (`/add-ons/card|photo-qr`)
  through the hidden platform design `addons` (#33, `ensureAddons`, never listed); the QR alone has its own price and is
  open from payment for Settings' days, and takes more photos at the usual rate like the design add-on. Guest-photo upload
  times: Settings, or one customer's exact start/end in Admin. The photos in the basic price (750 until changed) are
  Settings' `guestPhotos.baseCap` (`baseCapOf`); never use `BASE_CAP` for a price or a check.
- Add ons by section (owner, 2026-12-31): Admin → Settings → «Add ons by section» ticks, per section, whether a design's order
  form offers the separate card and the guests' photo QR (`settings.addonSections`: only the switched-off sections are kept, so a
  new section offers both; `addonOffered` in `src/catalog/addons.ts`). Checked in `orderFormExtras` and on the server in
  `extrasUpdate`; an order already holding the add-on keeps it; the storefront's own Add ons orders are not a section's.
- Card styles (owner, 2026-12-16): the reference cards (six, then White roses) are separate cards with a `style` (`extra_cards.style`,
  `src/catalog/card-styles.ts`), drawn by `src/components/print/StyledCard.tsx` on the card's artwork in their own layout
  and typefaces (Latin in English; Reem Kufi + Amiri for Arabic and Kurdish): front without QR, back upright with the names
  under the paragraph and the QR codes held at `qrTop`; own size (slim cornflowers 118 × 210 mm). The seed adds each once,
  hidden at price 0 (`applyOwnerCards`, artwork in `public/card-styles/`; a style's `frontArt` is its front's own when the
  reference's front differs, e.g. C3's big poppies, given once to a card already added, `applyFrontArt`); Admin → Cards → the card picks a style.
  White roses' «Welcome to our …» follows the order's occasion and its Nishani / henna night / own words (`welcomeWords`,
  owner 2026-12-17). Each front also prints its reference's own fixed words («Together with their families», «invite
  you to celebrate their wedding», «The wedding of», …), following the occasion the same way (`occasionLines`, owner 2026-12-18);
  the rest (RSVP, «reception to follow», «Guests gather at», «Confirm attendance», the thank-you) by `cardLines`; parents' names and the address stay out. `e2e/card-styles.spec.ts` checks the longest texts in every language.
- The online invitation is arranged for computers and, separately, for phones (owner, 2026-12-08): the editor's
  Computer / Phone switch (`?screen=phone`) shows the invitation in a 390px phone frame (`PhoneStage`, the editor runs in
  it with `framed=1` and draws its toolbar on the page around it). Kept as `invitation~phone` (design and one invitation),
  starting as a copy of the computer one; `applyAll` uses it on windows narrower than `PHONE_MAX` (768px). A piece not arranged
  for phones is drawn there as on a computer `COMPUTER_REF` (1280px) wide, its measured area never shrinking its letters (owner,
  2026-12-29: shares of a phone's width shrank #11's and Burgundy Lace's texts to a fifth; `e2e/phone-arrangement.spec.ts`).
- **Wedding, engagement, Nishani, newborn and graduation designs: ONE arrangement for every screen** (owner, 2026-12-29: «they all
  should follow phones, no difference in spacing or text size at all»; `ONE_LAYOUT_SECTIONS`, `oneLayout(manifest.sections)`, passed
  as `one`). Their moves and frames are shares of `INVITATION_REF` (1512 px, the owner's laptop) whatever the window, shrunk with the
  design on a phone (`designScale`: the piece's `cqw` container at that width against at 1512), so 1024, 1440 and 1920 are identical
  and a phone is the same page drawn smaller; measured areas are not used there (frames are). Their old `invitation~phone` slots are
  drawn into the one arrangement (`foldPhone`, shares × 390/1512) and emptied when the editor saves; the editor's Computer / Phone
  views change the same arrangement. Every other design keeps the two arrangements above. `e2e/phone-arrangement.spec.ts`.
- Arrangements by language, a hierarchy piece by piece (owner, 2026-12-19; replaces 2026-12-08's): English → Arabic →
  Sorani → Badini (`LANG_ORDER`, `langLevels`). A piece moved in English moves in every language; in Arabic, in Arabic,
  Sorani and Badini; in Sorani, in Sorani and Badini; in Badini, only there; unless a lower language moved that piece
  itself (a piece put back in place there stays in place). Slots: `@en`, plain = Arabic, `@ckb`, `@bdn`; `editsFor` merges
  them down. Stored arrangements are marked `'@chain': 1` (`storedEdits`); unmarked ones were saved under the old rules
  and are read by `fromLegacy` so each language looks as before. The editor's language switch (`langStates`, ✎ = own)
  links the same page in each language. One invitation's changes are kept under its own language (legacy plain keys
  still lie over every language, `layerEdits`).
- Live texts in the editor (owner, 2026-12-19; replaces «Longest texts»): the card editors (a design's card/shapes,
  Admin → Cards) open with sample texts; each text the customer writes has a dotted outline and its count/limit
  (`live` fields: the design's field limits, the back's title/message `cardBackLimits`, a separate card's names, venue
  and paragraph). Clicking it (or double-clicking the piece) types in it up to its limit; the page is drawn again by the
  server with `try` (`parseTextProbe`), so the card shows exactly what prints; nothing typed is saved. The design's own
  words, dates and times can't be typed in. A text larger than its frame or area gets smaller letters as it's typed.
- A card's QR codes are held where the owner placed them (owner, 2026-12-07): the editor records each QR's place once
  (`AssetEdit.a`, `heldArea`), and every card/shape draws it there whatever the texts' length and the language
  (`pinInPlace`; a design's QR under its texts would otherwise move, and the platform's photo QR flips sides in RTL).
- A card's QR codes before payment are made up (owner, 2026-12-22): every preview of a customer's printed card (design
  card, shapes, separate card, the receipt's pictures) encodes `previewQrUrl` (a link of the same length that opens
  nothing); the real invitation and guest-photo links only once the order is paid (`isPaid`). Done in `printData` and
  `extraCardData`; a new card render must go through them.
- Ad pixels (owner, 2026-12-29): Meta and TikTok, ids in Admin → Settings → Ads (`settings.ads`, null = off). The website's
  pages never load them: `AdPixels` (storefront layout, not in customer view, closed on `/order/<token>`) opens a hidden
  `/ads/frame`, sealed (`sandbox="allow-scripts"`: TikTok's script reads the top page's address, title and referrer when it can; storage is kept in memory there), no referrer; the only address whose CSP allows their hosts, `next.config.ts`) after 2.5 s and posts
  `PageView`, `ViewContent` (design page) and `InitiateCheckout` (order forms) with a design's key only (`trackAd`/`AdEvent`).
  The receipt reports `Purchase` (IQD) once: `adPurchaseAction` claims `orders.ad_reported_at` (customers' paid orders of the
  last week, never test orders), then a sandboxed frame sends it. Never send names, phones, invitation details or links.
  The privacy policy's lines are put in its DRAFT by the seed (`updatePrivacyDraftForAds`); the owner publishes.
- Website looks (owner, 2026-12-12): seasonal looks for the customer pages only (storefront under `[locale]`, the receipt:
  colours, fonts and background there), never Admin, invitations or print. Admin → Website looks (`settings.manage`,
  `site_looks`, `src/server/looks/*`, pure logic in `src/lib/site-looks.ts`): colours (the `--color-*` tokens; only changed
  ones kept), fonts (the site's or an uploaded file: asset kind `FONT`, `fonts/` in storage, always served from `/media/`),
  pictures (logo, top decoration, home top picture behind or instead of its art, background) and a CSS-only moving effect.
  Shown: the look switched on now (Settings `looks.choice` = its id), `default` = the normal look, else (`auto`) a look whose
  Baghdad dates cover today. Preview: `/admin/looks/<id>/preview` sets a one-hour cookie for that browser only.
  Storefront components get the look as props (`lookForRequest()` in the layouts/pages); a new storefront colour should
  use a token, not a fixed hex, so looks can change it.
- Website background (owner, 2026-12-26): Admin → the design → «Website background» picks the picture behind its cover in the
  home page's opening: one of the designer's eight sets (`themes.scene_set`, null = by its colours, `sceneSetFor`) or the owner's
  own picture (`themes.scene_asset_id`, `src/server/catalog/scene.ts`, audited), which also replaces its desk further down
  (`deskOf` in `AlbumHome`: album, cards, studio). Every design on sale is in the opening, and every occasion in the stamps (2026-12-28).
- The site's look (owner, 2026-12-23, the designer's «Bahja · New Year 2027»): header, phone menu and footer on every
  storefront page (`SiteHeader`/`HeaderShell`/`MobileMenu`/`SiteFooter`, `site-chrome.css`; over the home page's opening,
  compact elsewhere), the home page's emblems, ribbon, seal, flowers, bow and add-on prints (`album/campaign.css`,
  motion in `album/motion.ts`). The New Year layer is a seasonal edition separate from Website looks (`src/lib/seasons.ts`,
  Settings `season.choice`: `auto` by Baghdad dates, `classic`, `new-year`; Admin → Website looks → Seasonal edition,
  preview cookie for that browser only, `src/server/looks/season.ts`).
- Light customer pages (owner, 2026-12-26: «no fails, fix everything»; budgets in `e2e/perf.spec.ts`): on the home page only the opening
  and what peeks in under it are downloaded at first; pictures and textures further down come 2.5 s after the page is in or at
  the first move (`opened` / `later()` / `data-opening` in `AlbumHome.tsx`, scenes by `showcase.ts`): a new picture below the opening uses
  `later()`. Large artwork has a `-phone` / `-300` size. Customer pages send only the texts their client components use
  (`src/i18n/client-texts.ts`, `StoreTexts` on pages with an order form or preview), never the Admin's.
- A theme version that has been activated is **frozen**. Never edit its folder; copy it to `v<N+1>`.
- `pnpm db:seed` is idempotent and runs on every deploy: permissions/roles, field library, starter
  sections, theme registration. It never overwrites owner edits.
- Catalog changes go through `src/server/catalog/*` services (validation, locking, audit), never direct SQL from pages.
- Theme code follows `docs/THEME_CONTRACT.md`. Themes are rendered only via `InvitationView` +
  the generated `ThemeHost` (per-theme lazy chunks). Never import a theme directly into platform code.
- `e2e/themes.spec.ts` validates every theme state automatically; a new theme must pass it.
- No text may clash with a design's decoration (owner, 2026-11-11): `e2e/theme-clashes.spec.ts` checks the newest version of
  every design (long names, Arabic and English, phone). A new or changed design: run it with
  `CLASH_STRICT=1 CLASH_SHOTS=1 CLASH_THEMES=<key>` and look at each picture; list only texts meant to sit on artwork in
  `e2e/theme-clashes.allow.json`, never a real clash. Customer-text length limits per design: `src/catalog/text-limits.ts`
  (`e2e/text-limits.spec.ts` measures them).
- The owner chooses per design which fields are required (Admin → the design → Fields, `theme_fields.required`): a theme
  must leave out a whole part when its field is empty. The invitation's paragraph (`invitation_message`) and the family
  names (owner, 2026-11-19) are never printed on a card; the card's only paragraph is the back's own message. Names have
  a ceiling on every design (`NAME_CEILING` in `src/catalog/text-limits.ts`).

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
