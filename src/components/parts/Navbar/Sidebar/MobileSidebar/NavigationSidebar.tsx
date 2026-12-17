'use client';
import { Link } from '@/components/parts/Link';
import NavigationMobileMenu from '@/components/parts/Navbar/NavigationMobileMenu';
import { SheetClose } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getCategoryIcon } from '@/lib/categoryIcons';
import { useGetCategories } from '@/query/categories';

const NavigationSidebar = () => {
  const { data: categoryData } = useGetCategories();

  const categoryList = categoryData?.data;

  return (
    <Tabs defaultValue="menu" className="w-full">
      <TabsList className="w-full bg-background mb-5">
        <TabsTrigger value="menu" className="uppercase w-full md:text-base">
          menu
        </TabsTrigger>
        <TabsTrigger
          value="categories"
          className="uppercase w-full md:text-base"
        >
          categories
        </TabsTrigger>
      </TabsList>
      <TabsContent value="menu">
        <NavigationMobileMenu />
      </TabsContent>
      <TabsContent value="categories">
        <ul className="flex flex-col gap-3">
          {categoryList?.map((category, index) => {
            const Icon = getCategoryIcon(category.attributes.slug);

            return (
              <li
                key={category.id ?? index}
                className="transition-colors duration-200 ease-in-out hover:text-primary"
              >
                <SheetClose asChild>
                  <Link
                    className="flex items-center gap-2.5 text-sm"
                    href={`/shop/${category.attributes.slug}`}
                  >
                    <Icon
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{category.attributes.name}</span>
                  </Link>
                </SheetClose>
              </li>
            );
          })}
        </ul>
      </TabsContent>
    </Tabs>
  );
};

export default NavigationSidebar;
