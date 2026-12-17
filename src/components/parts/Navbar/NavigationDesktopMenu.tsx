'use client';

import * as React from 'react';

import { Link } from '@/components/parts/Link';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { cn } from '@/lib/utils';
import { useGetCategories } from '@/query/categories';

export function NavigationDesktopMenu({ className }: { className?: string }) {
  const { data: categoryData } = useGetCategories();

  const categoryList = categoryData?.data;

  return (
    <NavigationMenu className={cn(className)}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <Link href="/" className="header-nav">
            Home
          </Link>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <Link href="/shop" className="header-nav">
            Shop
          </Link>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <NavigationMenuTrigger>Categories</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-3 lg:w-[600px] ">
              {categoryList?.map((category, index) => {
                const Icon = getCategoryIcon(category.attributes.slug);

                return (
                  <ListItem
                    key={category.id ?? index}
                    title={category.attributes.name}
                    href={`/shop/${category.attributes.slug}`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft/70 text-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </ListItem>
                );
              })}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <Link href="/about" className="header-nav">
            About Us
          </Link>
        </NavigationMenuItem>

        <NavigationMenuItem>
          <Link href="/contact" className="header-nav">
            Contact
          </Link>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

type ListItemProps = {
  title: string;
  href: string;
  className?: string;
  children: React.ReactNode;
};

const ListItem = ({
  className,
  title,
  href,
  children,
  ...props
}: ListItemProps) => {
  return (
    <li>
      <Link href={href}>
        <NavigationMenuLink asChild>
          <div
            className={cn(
              `block select-none space-y-1 rounded-lg p-3 leading-none no-underline outline-none 
              transition-colors hover:bg-primary-soft hover:text-primary focus:bg-primary-soft 
              focus:text-primary`,
              className
            )}
            {...props}
          >
            <div className="flex items-center gap-2">
              {children}
              <span className="text-sm font-medium leading-none">{title}</span>
            </div>
          </div>
        </NavigationMenuLink>
      </Link>
    </li>
  );
};
ListItem.displayName = 'ListItem';
