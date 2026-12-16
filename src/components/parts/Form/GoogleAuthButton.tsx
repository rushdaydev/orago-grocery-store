'use client';

import { useState } from 'react';

import { FcGoogle } from 'react-icons/fc';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { signInWithGoogle } from '@/repositories/auth';

const GoogleAuthButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      toast({
        title: 'Error',
        description:
          error instanceof Error
            ? error.message
            : 'Failed to continue with Google.',
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isLoading}
      onClick={handleGoogleSignIn}
      className="w-full text-gray-600 flex items-center"
    >
      <FcGoogle className="w-5 h-5" />
      <span className="ml-2">
        {isLoading ? 'Redirecting...' : 'Continue with Google'}
      </span>
    </Button>
  );
};

export default GoogleAuthButton;
