import { FitLongTexts } from '@/components/invitation/FitLongTexts';
import { AssetEdits } from '@/components/invitation/AssetEdits';
import { assetEditsFor, invitationAssetEdits } from '@/server/catalog/asset-edits';
import { PHOTOS_VARIANT, editsFor, qrPrint, type AssetEdits as Placement } from '@/lib/asset-edits';
import { customerTexts } from '@/components/invitation/InvitationView';
import { textsToShrink } from '@/catalog/text-limits';
import type React from 'react';
import type { cardData } from '@/server/documents/data';
import { printComponents } from '@/theme-registry/print.generated';
import { DefaultCardBack } from '@/components/print/DefaultCardBack';
import { ArtworkCardBack, ArtworkCardFront, DefaultCardFront } from '@/components/print/ArtworkCard';
import { Watermark } from '@/components/print/Products';
import { ExtraQr, ShowExtraQr } from '@/components/print/ExtraQr';
import { QrFrames } from '@/components/print/QrFrames';
import { SHAPE_MARGIN_MM } from '@/server/documents/data';
import type { PrintShapeProps } from '@/theme-sdk/print';

type CardData = Awaited<ReturnType<typeof cardData>>;

/**
 * A card's QR code always has its caption under it, whatever the design's stylesheet says (owner, 2026-12-11). Not where
 * the owner sent the QR code to the other side or hid it: its caption goes with it (owner, 2026-12-28: it stayed behind).
 */
const QR_CAPTION =
  '[data-asset-surface] figure:has(>img[src^="data:image"])>figcaption{display:block!important}' +
  '[data-asset-surface] figure:not([data-asset-sent]):not([data-asset-hidden]):has(>img[src^="data:image"])>figcaption{visibility:visible!important}';
const BASE = `html,body{margin:0;padding:0;background:#fff}${QR_CAPTION}`;

/**
 * Both sides of the printable card, as Chromium prints them: the front (portrait), then the back (landscape, or
 * portrait when the design says so; its own @page size). Each side is the owner's artwork when set in Admin, otherwise the theme's own design
 * (the back falls back to the platform's simple back). `view` prints one side only (the PDF joins them; each
 * side is also a picture on the receipt). The Admin card preview uses the same component with sample data.
 */
/** The card's texts longer than the design holds at its size, to write smaller (src/catalog/text-limits.ts). */
function cardTextsToShrink(codeRef: string, data: CardData) {
  return textsToShrink(codeRef.split('@')[0], {
    ...customerTexts(data.props),
    card_title: data.back.title,
    card_message: data.back.message,
  });
}

export async function CardPages({
  codeRef,
  data,
  view,
  watermark = null,
  png = false,
  placeAssets = true,
  own = null,
  edits: given,
}: {
  codeRef: string;
  data: CardData;
  view?: 'front' | 'back';
  /** Before payment the card is only previewed, with a watermark on each side. */
  watermark?: { watermark: string; watermarkNote: string } | null;
  /** Shaped cards: just the shape on a transparent page, for the PNG. */
  png?: boolean;
  /** Apply the owner's placement of the decorations (off while the owner is moving them: the editor does it). */
  placeAssets?: boolean;
  /** This invitation's own placement over the design's (Admin → the invitation → Move pieces), as stored. */
  own?: unknown;
  /** The placement to apply instead of the design version's (a separate card's, src/server/extra-cards/*). */
  edits?: Placement;
}) {
  const loaders = printComponents[codeRef];
  // The owner's placement of the design's pieces (Move decorations), for this card's state (one or two QR codes).
  const edits = given ?? (own ? await invitationAssetEdits(codeRef, own) : await assetEditsFor(codeRef));
  const variant = data.props.photoQrDataUrl ? PHOTOS_VARIANT : null;
  // A side that only one side is printed from still needs the other side's pieces sent to it (kept off the page).
  const sends = (from: string) => Object.values(editsFor(edits, from, variant, data.props.lang) ?? {}).some((e) => e.to && e.to !== from);
  // The design's long texts written smaller, and the owner's placement.
  const fit = (
    <>
      <FitLongTexts texts={cardTextsToShrink(codeRef, data)} />
      {placeAssets ? <AssetEdits edits={edits} qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]} variant={variant} lang={data.props.lang} /> : null}
      {data.props.photoQrDataUrl ? <ShowExtraQr /> : null}
      {data.props.qrDataUrl || data.props.photoQrDataUrl ? <QrFrames qr={[qrPrint(data.props.qrDataUrl), qrPrint(data.props.photoQrDataUrl)]} /> : null}
    </>
  );
  // The guests' photo QR code, on the back, for designs that don't print it themselves.
  const extraQr = data.props.photoQrDataUrl ? <ExtraQr src={data.props.photoQrDataUrl} caption={data.back.labels.scanToSharePhotos} main={qrPrint(data.props.qrDataUrl)} dir={data.props.dir} /> : null;
  if (data.shape && loaders?.shape) {
    const Shape = (await loaders.shape()).default;
    const offPage = (s: 'front' | 'back') => placeAssets && sends(`shape:${data.shape!.key}:${s}`);
    return <ShapePages Shape={Shape} data={data} shape={data.shape} view={view} watermark={watermark} png={png} fit={fit} offPage={offPage} extraQr={extraQr} />;
  }
  const Card = !data.design.front && loaders?.card ? (await loaders.card()).default : null;
  const Back = !data.design.back && loaders?.cardBack ? (await loaders.cardBack()).default : null;
  const crop = data.page.cropMm;
  const vars = colorVars(data.props.colors);
  // Themes draw trim + bleed; for the exact-A5 pages the bleed is cropped evenly on every side.
  const frontSide = data.design.front ? (
    <ArtworkCardFront {...data.props} design={data.design.front} sheet={data.sheet} />
  ) : (
    Card ? (
      <div style={{ margin: crop ? `-${crop}mm` : undefined }}>
        <Card {...data.props} />
      </div>
    ) : (
      // No printable front of its own and no artwork: the platform's simple front.
      <DefaultCardFront {...data.props} sheet={data.sheet} look={data.look} />
    )
  );
  const mark = watermark ? <Watermark labels={watermark} /> : null;
  const front = { width: data.page.width, height: data.page.height, overflow: 'hidden', position: 'relative' } as const;
  const backSheet = { width: data.backPage.width, height: data.backPage.height, overflow: 'hidden', position: 'relative' } as const;
  const backSurface = (marked: boolean) => (
    <div data-card-side={marked ? 'back' : undefined} data-asset-surface="card:back" style={backSheet}>
      {data.design.back ? (
        <ArtworkCardBack {...data.back} design={data.design.back} sheet={data.sheet} />
      ) : Back ? (
        <div style={{ margin: crop ? `-${crop}mm` : undefined }}>
          <Back {...data.back} />
        </div>
      ) : (
        <DefaultCardBack {...data.back} look={data.look} />
      )}
      {extraQr}
    </div>
  );
  const backSide = (
    <div style={{ ...vars, page: view === 'back' ? undefined : 'back' } as React.CSSProperties}>
      {/* `data-card-side`: the picture renderers photograph the back at its own size (landscape or portrait). */}
      <div data-card-side="back" data-asset-surface="card:back" style={backSheet}>
        {data.design.back ? (
          <ArtworkCardBack {...data.back} design={data.design.back} sheet={data.sheet} />
        ) : Back ? (
          <div style={{ margin: crop ? `-${crop}mm` : undefined }}>
            <Back {...data.back} />
          </div>
        ) : (
          <DefaultCardBack {...data.back} look={data.look} />
        )}
        {extraQr}
        {mark}
      </div>
    </div>
  );

  if (view === 'front') {
    return (
      <>
        <style>{`@page{size:${data.page.width} ${data.page.height};margin:0}${BASE}`}</style>
        {fit}
        <div style={vars}>
          <div style={front} data-asset-surface="card:front">
            {frontSide}
            {mark}
          </div>
        </div>
        {placeAssets && sends('card:back') ? <OffPage style={vars}>{backSurface(false)}</OffPage> : null}
      </>
    );
  }
  if (view === 'back') {
    // The theme's front stays in the page but takes no room, so its border (drawn `fixed` by <ThemeBorder>)
    // frames the back exactly as in the PDF.
    return (
      <>
        <style>{`@page{size:${data.backPage.width} ${data.backPage.height};margin:0}${BASE}`}</style>
        {fit}
        {Card ? (
          <div aria-hidden style={{ ...vars, height: 0, overflow: 'hidden' }}>
            <Card {...data.props} />
          </div>
        ) : null}
        {backSide}
        {placeAssets && sends('card:front') ? (
          <OffPage style={vars}>
            <div style={front} data-asset-surface="card:front">
              {frontSide}
            </div>
          </OffPage>
        ) : null}
      </>
    );
  }
  return (
    <>
      <style>{`@page{size:${data.page.width} ${data.page.height};margin:0}@page back{size:${data.backPage.width} ${data.backPage.height};margin:0}${BASE}`}</style>
      {fit}
      <div style={{ ...vars, breakAfter: 'page' }}>
        <div style={front} data-asset-surface="card:front">
            {frontSide}
            {mark}
          </div>
      </div>
      {backSide}
    </>
  );
}

/**
 * A card side kept off the page: printing one side, the pieces the owner sent to it from the other side are copied
 * from here. Moved far away (its `transform` also keeps the design's fixed borders inside it), and never printed.
 */
function OffPage({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div aria-hidden data-asset-offpage="" style={{ ...style, position: 'absolute', left: 0, top: 0, transform: 'translateX(-40000px)', pointerEvents: 'none' }}>
      {children}
    </div>
  );
}

type ShapeSheet = NonNullable<CardData['shape']>;

/** The cut line for print shops: a thin magenta line exactly on the shape's outline (commonly called CutContour). */
const CUT_COLOR = '#ec008c';

/**
 * A shaped card (leaf, heart…): each side on a page with a margin around the shape (the print-shop file adds
 * the cut line), or for the PNG just the shape on a transparent page. The back is the front's outline mirrored.
 */
function ShapePages({
  fit,
  Shape,
  data,
  shape,
  view,
  watermark,
  png,
  offPage,
  extraQr,
}: {
  Shape: React.ComponentType<PrintShapeProps>;
  data: CardData;
  shape: ShapeSheet;
  view?: 'front' | 'back';
  watermark: { watermark: string; watermarkNote: string } | null;
  png: boolean;
  /** Long texts written smaller (FitLongTexts). */
  fit: React.ReactNode;
  /** Whether a side sends pieces to the other (then, printing one side, the other is kept off the page). */
  offPage: (side: 'front' | 'back') => boolean;
  /** The guests' photo QR code for designs that don't print it (on the back). */
  extraQr: React.ReactNode;
}) {
  const vars = colorVars(data.props.colors);
  const mark = watermark ? <Watermark labels={watermark} /> : null;
  const side = (s: 'front' | 'back', off = false) => {
    const sheet = shape.sides[s];
    const box = { width: `${sheet.widthMm}mm`, height: `${sheet.heightMm}mm` };
    const page = png ? box : sheet.page;
    const props: PrintShapeProps = {
      ...(s === 'front' ? data.props : data.back),
      shape: shape.key,
      side: s,
      widthMm: sheet.widthMm,
      heightMm: sheet.heightMm,
      outline: sheet.outline,
      qrDataUrl: data.props.qrDataUrl,
      extraLine: s === 'front' ? data.props.extraLine : null,
      title: data.back.title,
      message: data.back.message,
    };
    // A page break only between the two sides: one after the last side adds a blank page to the PDF.
    const between = s === 'front' && !view && !off;
    return (
      <div data-card-side={off ? undefined : s} data-asset-surface={`shape:${shape.key}:${s}`} style={{ ...vars, position: 'relative', ...page, overflow: 'hidden', breakAfter: between ? 'page' : undefined, page: s === 'back' && !view && !off ? 'back' : undefined } as React.CSSProperties}>
        <div style={{ position: 'absolute', left: png ? 0 : `${SHAPE_MARGIN_MM}mm`, top: png ? 0 : `${SHAPE_MARGIN_MM}mm`, ...box }}>
          <Shape {...props} />
          {shape.cutLine && !png ? (
            <svg
              viewBox={`0 0 ${sheet.widthMm} ${sheet.heightMm}`}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}
              aria-hidden
            >
              <path d={sheet.outline} fill="none" stroke={CUT_COLOR} strokeWidth={0.1} />
            </svg>
          ) : null}
          {s === 'back' ? extraQr : null}
        </div>
        {mark}
      </div>
    );
  };
  const size = (s: 'front' | 'back') => {
    const sheet = shape.sides[s];
    return png ? `${sheet.widthMm}mm ${sheet.heightMm}mm` : `${sheet.page.width} ${sheet.page.height}`;
  };
  const background = png ? `html,body{margin:0;padding:0;background:transparent}${QR_CAPTION}` : BASE;
  // One side: its own page size. Both (checking by eye): the back on its own named page.
  const pages = view ? `@page{size:${size(view)};margin:0}` : `@page{size:${size('front')};margin:0}@page back{size:${size('back')};margin:0}`;
  return (
    <>
      <style>{`${pages}${background}`}</style>
      {fit}
      {view !== 'back' ? side('front') : null}
      {view !== 'front' ? side('back') : null}
      {view === 'front' && offPage('back') ? <OffPage>{side('back', true)}</OffPage> : null}
      {view === 'back' && offPage('front') ? <OffPage>{side('front', true)}</OffPage> : null}
    </>
  );
}

/** The theme's colour slots as CSS variables (`--bahja-color-<key>`), as around the online invitation. */
export function colorVars(colors: Record<string, string>) {
  return Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--bahja-color-${k}`, v])) as React.CSSProperties;
}
