import { useMutation } from '@tanstack/react-query';
import { authApi, type LoginInput, type RegisterInput } from './api';
import { useAuth } from '../../store/AuthContext';
import type { AuthResponse } from './types';

export const useLogin = () => {
  const { login } = useAuth();

  return useMutation<AuthResponse, Error, LoginInput>({
    mutationFn: (data) => authApi.login(data),
    onSuccess: (data) => {
      if (data.token && data.user) {
        login(data.token, data.user);
      }
    },
  });
};

export const useRegister = () => {
  const { login } = useAuth();

  return useMutation<AuthResponse, Error, RegisterInput>({
    mutationFn: (data) => authApi.register(data),
    onSuccess: (data) => {
      if (data.token && data.user) {
        login(data.token, data.user);
      }
    },
  });
};
