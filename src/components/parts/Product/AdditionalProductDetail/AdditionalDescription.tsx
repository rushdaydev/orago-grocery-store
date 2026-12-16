import { Fragment, ReactNode } from 'react';

import Image from 'next/image';
import { IoLeafOutline, IoPricetagsOutline } from 'react-icons/io5';

import { RichTextBlock, RichTextChild } from '@/repositories/products/types';

type AdditionalDescriptionProps = {
  description: RichTextBlock[] | null | undefined;
  mrpPrice: number;
  sellingPrice: number;
  type: string;
};

function renderInlineChildren(children?: RichTextChild[]): ReactNode {
  if (!children || children.length === 0) return null;

  return children.map((child, idx) => {
    if (child.children && child.children.length > 0) {
      return <Fragment key={idx}>{renderInlineChildren(child.children)}</Fragment>;
    }

    let content: ReactNode = child.text ?? '';
    if (child.code) {
      content = <code className="px-1 py-0.5 rounded bg-gray-100">{content}</code>;
    }
    if (child.bold) {
      content = <strong className="font-semibold text-gray-700">{content}</strong>;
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
  mrpPrice,
  sellingPrice,
  type,
}: AdditionalDescriptionProps) => {
  const discount = Math.round(((mrpPrice - sellingPrice) / mrpPrice) * 100);
  const hasBlocks = Array.isArray(description) && description.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
      {hasBlocks ? (
        <article className="text-gray-400">
          {description.map((block, index) => renderRichTextBlock(block, index))}
        </article>
      ) : (
        <article className="flex justify-center items-center text-gray-400">
          <p>No description available</p>
        </article>
      )}

      <div className="flex flex-col gap-5 place-self-end w-full">
        <Image
          src="/images/courier.webp"
          alt="product-detail"
          width={500}
          height={500}
          className="w-full"
        />

        <div className="flex flex-col justify-start sm:flex-row sm:justify-center gap-5 border border-gray-100 p-5 rounded-md">
          {sellingPrice && (
            <div className="flex gap-5 items-center">
              <IoPricetagsOutline className="w-8 h-8 text-primary" />

              <span className="flex flex-col gap-1">
                <h1 className="font-medium">{`${discount}%`} Discount</h1>
                <h2 className="text-sm text-gray-400">
                  save your {`${discount}%`} money with us
                </h2>
              </span>
            </div>
          )}
          <div className="flex gap-5 items-center">
            <IoLeafOutline className="w-8 h-8 text-primary" />
            <span className="flex flex-col gap-1">
              <h1 className="font-medium">
                {type === 'Organic' ? 'Organic' : 'Non Organic'}
              </h1>
              <h2 className="text-sm text-gray-400">
                {type === 'Organic'
                  ? '100% organic product'
                  : 'This product is not organic'}
              </h2>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdditionalDescription;
