'use client';

import { FC } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PiSpinnerGap, PiTrash } from 'react-icons/pi';

import { Button } from '@/components/ui/button';
import { removeCartItem } from '@/repositories/cart';

type RemoveCartItemProps = {
  productId: number;
};

const RemoveCartItem: FC<RemoveCartItemProps> = ({ productId }) => {
  const queryClient = useQueryClient();

  const deleteCartItemMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart-items'] });
    },
  });

  const { isPending: isDeletePending } = deleteCartItemMutation;

  const handleDeleteCartItem = (id: number) => {
    deleteCartItemMutation.mutate(id);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Remove item"
      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
      onClick={() => handleDeleteCartItem(productId)}
      disabled={isDeletePending}
    >
      {isDeletePending ? (
        <PiSpinnerGap className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <PiTrash className="h-4 w-4" aria-hidden="true" />
      )}
    </Button>
  );
};

export default RemoveCartItem;
