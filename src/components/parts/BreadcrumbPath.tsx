'use client';
import React from 'react';

import { usePathname } from 'next/navigation';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

const BreadcrumbPath = () => {
  const path = usePathname();

  if (path === '/') {
    return null;
  }

  const breadcrumbItems = path
    .split('/')
    .filter(Boolean)
    .map((segment, index, array) => {
      const isLast = index === array.length - 1;
      const href = '/' + array.slice(0, index + 1).join('/');

      const regex = /and|\-/g;

      const currentSegment = segment.replace(regex, (match) =>
        match === 'and' ? '&' : ' '
      );

      return (
        <React.Fragment key={index}>
          <BreadcrumbItem>
            <BreadcrumbLink
              className={`capitalize ${
                isLast
                  ? 'font-medium text-foreground'
                  : 'text-muted-foreground hover:text-primary'
              }`}
              href={isLast ? undefined : href}
            >
              {currentSegment}
            </BreadcrumbLink>
          </BreadcrumbItem>
          {!isLast && <BreadcrumbSeparator>/</BreadcrumbSeparator>}
        </React.Fragment>
      );
    });

  return (
    <div className="container pt-5 pb-1.5">
      <Breadcrumb>
        <BreadcrumbList className="text-xs sm:text-sm">
          <BreadcrumbItem>
            <BreadcrumbLink
              href="/"
              className="text-muted-foreground hover:text-primary"
            >
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>/</BreadcrumbSeparator>
          {breadcrumbItems}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};

export default BreadcrumbPath;
