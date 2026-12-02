import { FitLongTexts } from '@/components/invitation/FitLongTexts';
import { AssetEdits } from '@/components/invitation/AssetEdits';
import { assetEditsFor } from '@/server/catalog/asset-edits';
import { customerTexts } from '@/components/invitation/InvitationView';
import { textsToShrink } from '@/catalog/text-limits';
import type React from 'react';
import type { cardData } from '@/server/documents/data';
import { printComponents } from '@/theme-registry/print.generated';
import { DefaultCardBack } from '@/components/print/DefaultCardBack';
import { ArtworkCardBack, ArtworkCardFront, DefaultCardFront } from '@/components/print/ArtworkCard';
import { Watermark } from '@/components/print/Products';
import { SHAPE_MARGIN_MM } from '@/server/documents/data';
import type { PrintShapeProps } from '@/theme-sdk/print';

type CardData = Awaited<ReturnType<typeof cardData>>;

const BASE = 'html,body{margin:0;padding:0;background:#fff}';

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
}) {
  const loaders = printComponents[codeRef];
  // The design's long texts written smaller, and the owner's placement of its decorations (Move decorations).
  const fit = (
    <>
      <FitLongTexts texts={cardTextsToShrink(codeRef, data)} />
      {placeAssets ? <AssetEdits edits={await assetEditsFor(codeRef)} /> : null}
    </>
  );
  if (data.shape && loaders?.shape) {
    const Shape = (await loaders.shape()).default;
    return <ShapePages Shape={Shape} data={data} shape={data.shape} view={view} watermark={watermark} png={png} fit={fit} />;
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
}: {
  Shape: React.ComponentType<PrintShapeProps>;
  data: CardData;
  shape: ShapeSheet;
  view?: 'front' | 'back';
  watermark: { watermark: string; watermarkNote: string } | null;
  png: boolean;
  /** Long texts written smaller (FitLongTexts). */
  fit: React.ReactNode;
}) {
  const vars = colorVars(data.props.colors);
  const mark = watermark ? <Watermark labels={watermark} /> : null;
  const side = (s: 'front' | 'back') => {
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
    return (
      <div data-card-side={s} data-asset-surface={`shape:${shape.key}:${s}`} style={{ ...vars, position: 'relative', ...page, overflow: 'hidden', breakAfter: 'page', page: s === 'back' && !view ? 'back' : undefined } as React.CSSProperties}>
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
        </div>
        {mark}
      </div>
    );
  };
  const size = (s: 'front' | 'back') => {
    const sheet = shape.sides[s];
    return png ? `${sheet.widthMm}mm ${sheet.heightMm}mm` : `${sheet.page.width} ${sheet.page.height}`;
  };
  const background = png ? 'html,body{margin:0;padding:0;background:transparent}' : BASE;
  // One side: its own page size. Both (checking by eye): the back on its own named page.
  const pages = view ? `@page{size:${size(view)};margin:0}` : `@page{size:${size('front')};margin:0}@page back{size:${size('back')};margin:0}`;
  return (
    <>
      <style>{`${pages}${background}`}</style>
      {fit}
      {view !== 'back' ? side('front') : null}
      {view !== 'front' ? side('back') : null}
    </>
  );
}

/** The theme's colour slots as CSS variables (`--bahja-color-<key>`), as around the online invitation. */
export function colorVars(colors: Record<string, string>) {
  return Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--bahja-color-${k}`, v])) as React.CSSProperties;
}
