'use client';

import { ChangeEvent, FC, useCallback, useEffect, useRef } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { RiLoader5Fill } from 'react-icons/ri';
import { z } from 'zod';

import UserAvatar from '@/components/parts/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/context/useAuth';
import { accountUpdateValidation } from '@/lib/validation';
import { getUserInformationKey } from '@/query/user';
import { updateUserInformation, uploadUserAvatar } from '@/repositories/user';

type AccountSettingProps = {
  user: {
    id: string | undefined;
    fullName: string;
    email: string;
    phone: string;
  };
};

const AccountSetting: FC<AccountSettingProps> = ({ user }) => {
  const { toast } = useToast();

  const queryClient = useQueryClient();

  const { user: authUser, refreshSession } = useAuth();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<z.infer<typeof accountUpdateValidation>>({
    resolver: zodResolver(accountUpdateValidation),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
    },
  });

  useEffect(() => {
    form.setValue('fullName', user.fullName);
    form.setValue('email', user.email);
    form.setValue('phone', user.phone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateUserMutation = useMutation({
    mutationFn: updateUserInformation,
    onSuccess: async () => {
      queryClient.invalidateQueries({
        queryKey: getUserInformationKey(),
      });

      await refreshSession();

      toast({
        title: 'User Information Updated',
        description: 'User information has been updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update profile.',
        variant: 'destructive',
      });
    },
  });

  const updateUserAvatarMutation = useMutation({
    mutationFn: uploadUserAvatar,
    onSuccess: async () => {
      queryClient.invalidateQueries({
        queryKey: getUserInformationKey(),
      });

      await refreshSession();

      toast({
        title: 'User Avatar Updated',
        description: 'User avatar has been updated successfully',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to upload avatar.',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = useCallback(
    async (data: z.infer<typeof accountUpdateValidation>) => {
      if (!authUser?.id) return;

      updateUserMutation.mutate({
        id: authUser.id,
        fullName: data.fullName,
        phone: data.phone ?? '',
      });
    },
    [authUser?.id, updateUserMutation]
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file || !authUser?.id) return;

    updateUserAvatarMutation.mutate({
      id: authUser.id,
      file,
    });
  };

  return (
    <div>
      <Card>
        <CardHeader className="border-b border-border">
          <h1 className="font-semibold">Account Setting</h1>
        </CardHeader>
        <CardContent className="pt-5">
          <div className="grid grid-cols-1 md:grid-cols-2  gap-5 content-center">
            <div className="md:order-last flex flex-col items-center justify-start">
              <UserAvatar
                userName={authUser?.name || ''}
                image={authUser?.picture}
                className="w-40 h-40"
              />
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
              <Button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-4"
                variant="outline"
                disabled={!authUser || updateUserAvatarMutation.isPending}
              >
                {updateUserAvatarMutation.isPending ? (
                  <RiLoader5Fill className="animate-spin w-5 h-5" />
                ) : (
                  'Choose Image'
                )}
              </Button>
            </div>

            <div className="w-full">
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-6"
                >
                  <FormField
                    control={form.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Full Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input disabled {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full md:w-fit rounded-full"
                    disabled={
                      updateUserMutation.isPending || !form.formState.isValid
                    }
                  >
                    {updateUserMutation.isPending ? (
                      <RiLoader5Fill className="animate-spin w-5 h-5" />
                    ) : (
                      'Update'
                    )}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountSetting;
