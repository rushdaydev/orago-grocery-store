/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { useCallback, useEffect, useState } from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { PiHeart, PiHeartFill } from 'react-icons/pi';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/useAuth';
import { cn } from '@/lib/utils';
import { useGetSavedProduct, useRemoveSavedProduct } from '@/query/save';
import { Product } from '@/repositories/products/types';
import { saveProduct } from '@/repositories/save';

type SaveProductButtonProps = {
  product: Product;
  variant?: 'outline' | 'default' | 'soft';
  className?: string;
};

const SaveProductButton = ({
  product,
  variant,
  className,
}: SaveProductButtonProps) => {
  const [isSaved, setIsSaved] = useState(false);

  const { user } = useAuth();

  const { toast } = useToast();

  const router = useRouter();

  const queryClient = useQueryClient();

  const { data: savedProduct } = useGetSavedProduct(user?.id);

  const savedProductRecord = savedProduct?.saves.find(
    (item) => item.product.id === product.id
  );

  useEffect(() => {
    setIsSaved(!!savedProductRecord);
  }, [savedProductRecord]);

  const { mutate: removeSavedProduct } = useRemoveSavedProduct();

  const saveProductMutation = useMutation({
    mutationFn: saveProduct,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['saved-product'],
      });
    },
  });

  const { isPending: isSaving } = saveProductMutation;

  const onSubmit = useCallback(() => {
    if (!user) {
      return toast({
        title: 'Please sign in to save products',
        variant: 'destructive',
        action: (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              router.push('/login');
            }}
            className="text-foreground"
          >
            Sign in
          </Button>
        ),
      });
    }

    if (isSaved) {
      setIsSaved(false);

      removeSavedProduct(savedProductRecord?.id);
    } else {
      setIsSaved(true);

      saveProductMutation.mutate({
        userId: user?.id,
        productId: product.id,
      });
    }
  }, [saveProductMutation, user?.id, product.id]);

  return (
    <Button
      type="button"
      aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
      className={cn('p-2 rounded-full', className)}
      size="icon"
      variant={variant}
      onClick={onSubmit}
      disabled={isSaving}
    >
      {isSaved ? (
        <PiHeartFill
          className={cn('h-5 w-5 text-accent', isSaving && 'animate-pulse')}
          aria-hidden="true"
        />
      ) : (
        <PiHeart className="h-5 w-5" aria-hidden="true" />
      )}
    </Button>
  );
};

export default SaveProductButton;
