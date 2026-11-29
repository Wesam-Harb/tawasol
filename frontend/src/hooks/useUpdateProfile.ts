// src/hooks/useUpdateProfile.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUserProfile } from "../api/user.api";
import { AUTH_QUERY_KEY } from "./useAuth";
import type { User } from "../types/auth";

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: FormData | Partial<User>) =>
      updateUserProfile(payload),

    onSuccess: (updatedUser) => {
      // Keep fields that the API may omit while applying the updated profile fields immediately.
      queryClient.setQueryData<User>(AUTH_QUERY_KEY, (currentUser) =>
        currentUser ? { ...currentUser, ...updatedUser } : updatedUser,
      );

      // 2. Also update the specific profile query if it's currently in cache
      queryClient.setQueryData(
        ["userProfile", updatedUser.username.toLowerCase()],
        updatedUser,
      );

      queryClient.invalidateQueries({
        queryKey: ["userProfile"],
        refetchType: "active",
      });
      queryClient.invalidateQueries({
        queryKey: AUTH_QUERY_KEY,
        refetchType: "active",
      });
      queryClient.invalidateQueries({
        queryKey: ["posts"],
        refetchType: "active",
      });
    },
  });
}
