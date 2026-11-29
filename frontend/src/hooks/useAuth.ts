// src/hooks/useAuth.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMe, loginUser, registerUser, logoutUser } from "../api/auth.api";
import type { LoginPayload, RegisterPayload } from "../types/auth";
import { useNavigate } from "react-router-dom";

export const AUTH_QUERY_KEY = ["authUser"] as const;

export function useAuthUser() {
  return useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: getMe,
    // Do not retry on 401s (unauthenticated visitor)
    retry: false,
    // Consider authenticated session fresh for 10 minutes
    staleTime: 10 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials: LoginPayload) => loginUser(credentials),
    onSuccess: (user) => {
      // Direct cache update with the returned user
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterPayload) => registerUser(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: logoutUser,

    onSuccess: () => {
      // 1. Immediately mark user as logged out
      queryClient.setQueryData(AUTH_QUERY_KEY, null);

      // 2. Wipe all cached user-scoped queries (feeds, bookmarks, follow lists, suggestions)
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== AUTH_QUERY_KEY[0],
      });

      // 3. Redirect to login page
      navigate("/login", { replace: true });
    },
  });
}
