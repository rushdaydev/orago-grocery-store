import { User } from '@/repositories/auth/types';

export type Address = {
  id: number;
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  email: string;
  phone: string;
};

export type successGetUserInfoResponse = User & {
  fullName: string;
  phone: string;
  address: Address | undefined;
};

export type UpdateUserInformationPayload = {
  id: string;
  fullName: string;
  phone: string;
};

export type UpdateUserAvatarPayload = {
  id: string;
  image: string;
};

export type UploadUserAvatarPayload = {
  id: string;
  file: File;
};
