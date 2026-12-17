import { Fragment, ReactNode } from 'react';

import { RichTextBlock, RichTextChild } from '@/repositories/products/types';

type AdditionalDescriptionProps = {
  description: RichTextBlock[] | null | undefined;
  categorySlug?: string;
  productName?: string;
  mrpPrice?: number;
  sellingPrice?: number;
  type?: string;
};

function getStorageInstructions(categorySlug?: string): string[] {
  switch (categorySlug) {
    case 'fresh-fruits':
      return [
        'Store in crisper drawer at 4°C–7°C (or ripen at room temperature for avocados/bananas)',
        'Wash gently under cool running water right before serving',
        'Best enjoyed within 4–6 days of delivery',
      ];
    case 'dairy-eggs':
      return [
        'Keep chilled immediately at 2°C–4°C on an interior fridge shelf (avoid door)',
        'Keep sealed after opening to preserve freshness',
        'Consume before the printed farm harvest best-by date',
      ];
    case 'fresh-bakery':
      return [
        'Store in a breathable paper bag or bread box at room temperature for up to 3 days',
        'Slice and freeze for up to 2 weeks for longer storage',
        'Reheat at 180°C for 3–5 minutes to restore a crisp crust',
      ];
    case 'pantry-staples':
      return [
        'Store in a cool, dry pantry away from direct sunlight and heat',
        'Reseal tightly after each use to preserve aroma and quality',
        'Keep away from moisture to maintain peak shelf life',
      ];
    case 'beverages':
      return [
        'Keep refrigerated at 2°C–4°C at all times',
        'Shake gently before pouring—natural cold-pressed separation is normal',
        'Best enjoyed within 3 days of opening',
      ];
    case 'organic-vegetables':
    default:
      return [
        'Keep refrigerated at 2°C–4°C in original breathable pouch',
        'Best enjoyed within 5 days of Jakarta delivery',
        'Pre-washed in spring water; quick rinse optional',
      ];
  }
}

function renderInlineChildren(children?: RichTextChild[]): ReactNode {
  if (!children || children.length === 0) return null;

  return children.map((child, idx) => {
    if (child.children && child.children.length > 0) {
      return (
        <Fragment key={idx}>{renderInlineChildren(child.children)}</Fragment>
      );
    }

    let content: ReactNode = child.text ?? '';
    if (child.code) {
      content = (
        <code className="px-1 py-0.5 rounded bg-gray-100">{content}</code>
      );
    }
    if (child.bold) {
      content = (
        <strong className="font-semibold text-gray-700">{content}</strong>
      );
    }
    if (child.italic) {
      content = <em>{content}</em>;
    }
    if (child.underline) {
      content = <u>{content}</u>;
    }

    return <Fragment key={idx}>{content}</Fragment>;
  });
}

function renderRichTextBlock(block: RichTextBlock, index: number): ReactNode {
  const inlineContent = renderInlineChildren(block.children);

  switch (block.type) {
    case 'heading': {
      const level = block.level ?? 3;
      if (level <= 2) {
        return (
          <h2 key={index} className="text-lg font-semibold text-gray-700 mb-2">
            {inlineContent}
          </h2>
        );
      }
      return (
        <h3 key={index} className="text-base font-semibold text-gray-700 mb-2">
          {inlineContent}
        </h3>
      );
    }
    case 'list': {
      const items = block.children?.map((item, idx) => (
        <li key={idx}>{renderInlineChildren(item.children ?? [item])}</li>
      ));
      return block.format === 'ordered' ? (
        <ol key={index} className="list-decimal pl-5 space-y-1 mb-3">
          {items}
        </ol>
      ) : (
        <ul key={index} className="list-disc pl-5 space-y-1 mb-3">
          {items}
        </ul>
      );
    }
    case 'quote':
      return (
        <blockquote
          key={index}
          className="border-l-2 border-primary pl-3 italic text-gray-500 mb-3"
        >
          {inlineContent}
        </blockquote>
      );
    case 'paragraph':
    default:
      return (
        <p key={index} className="mb-3 leading-relaxed">
          {inlineContent}
        </p>
      );
  }
}

const AdditionalDescription = ({
  description,
  categorySlug,
  productName,
}: AdditionalDescriptionProps) => {
  const hasBlocks = Array.isArray(description) && description.length > 0;
  const storageInstructions = getStorageInstructions(categorySlug);

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
      <div className="flex flex-col gap-3 md:col-span-7">
        <h2 className="font-serif text-2xl font-semibold text-foreground">
          {productName ? `About ${productName}` : 'Harvest & Craft Story'}
        </h2>
        {hasBlocks ? (
          <article className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            {description.map((block, index) =>
              renderRichTextBlock(block, index)
            )}
          </article>
        ) : (
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-[15px]">
            No description available
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 self-start rounded-xl bg-surface-subtle p-6 md:col-span-5">
        <h3 className="text-base font-semibold text-foreground">
          Storage &amp; Handling
        </h3>
        <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
          {storageInstructions.map((tip) => (
            <li key={tip}>• {tip}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default AdditionalDescription;
