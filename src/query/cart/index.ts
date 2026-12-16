import { useQuery } from '@tanstack/react-query';

import { getCartItems } from '@/repositories/cart';

export const getCartKey = () => ['cart-items'];

export const useGetCartItems = (userId: string | undefined) => {
  const result = useQuery({
    queryKey: getCartKey(),
    queryFn: () => getCartItems(userId),
  });

  return result;
};
