import type { IconType } from 'react-icons';
import {
  PiBasket,
  PiBread,
  PiCoffee,
  PiEgg,
  PiLeaf,
  PiOrangeSlice,
  PiPlant,
} from 'react-icons/pi';

export function getCategoryIcon(slug: string): IconType {
  switch (slug) {
    case 'organic-vegetables':
      return PiLeaf;
    case 'fresh-fruits':
      return PiOrangeSlice;
    case 'fresh-bakery':
      return PiBread;
    case 'dairy-eggs':
      return PiEgg;
    case 'pantry-staples':
      return PiBasket;
    case 'beverages':
      return PiCoffee;
    default:
      return PiPlant;
  }
}
