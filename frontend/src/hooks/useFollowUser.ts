// src/hooks/useFollowUser.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleFollow, type FollowListUser } from "../api/follow.api";
import { AUTH_QUERY_KEY } from "./useAuth";
import { WHO_TO_FOLLOW_KEY } from "./useGetWhoToFollow";
import { MY_FOLLOWERS_KEY, MY_FOLLOWING_KEY } from "./useFollowList";

export interface ToggleFollowParams {
  userId: string;
  isFollowed: boolean;
}

export function useFollowUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: ToggleFollowParams) => toggleFollow(params),

    onMutate: async ({ userId, isFollowed }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ["userProfile"] }),
        queryClient.cancelQueries({ queryKey: WHO_TO_FOLLOW_KEY }),
        queryClient.cancelQueries({ queryKey: AUTH_QUERY_KEY }),
        queryClient.cancelQueries({ queryKey: MY_FOLLOWERS_KEY }),
        queryClient.cancelQueries({ queryKey: MY_FOLLOWING_KEY }),
      ]);

      const previousProfiles = queryClient.getQueriesData({
        queryKey: ["userProfile"],
      });
      const previousWhoToFollow = queryClient.getQueryData(WHO_TO_FOLLOW_KEY);
      const previousAuthUser = queryClient.getQueryData(AUTH_QUERY_KEY);
      const previousFollowers =
        queryClient.getQueryData<FollowListUser[]>(MY_FOLLOWERS_KEY);
      const previousFollowing =
        queryClient.getQueryData<FollowListUser[]>(MY_FOLLOWING_KEY);

      // 1. Update followers / following lists
      const toggleInList = (list: FollowListUser[] | undefined) =>
        Array.isArray(list)
          ? list.map((u) =>
              u._id === userId ? { ...u, isFollowed: !isFollowed } : u,
            )
          : list;

      queryClient.setQueryData<FollowListUser[]>(
        MY_FOLLOWERS_KEY,
        toggleInList,
      );
      queryClient.setQueryData<FollowListUser[]>(
        MY_FOLLOWING_KEY,
        toggleInList,
      );

      // 2. Update any cached userProfile whose _id matches userId
      queryClient.setQueriesData({ queryKey: ["userProfile"] }, (old: any) => {
        if (!old) return old;

        const updateProfile = (profile: any) => {
          if (!profile || profile._id !== userId) return profile;
          return {
            ...profile,
            isFollowed: !isFollowed,
            followersCount: isFollowed
              ? Math.max(0, (profile.followersCount ?? 1) - 1)
              : (profile.followersCount ?? 0) + 1,
          };
        };

        if (old?.data?.user) {
          return {
            ...old,
            data: { ...old.data, user: updateProfile(old.data.user) },
          };
        }
        if (old?.user) {
          return { ...old, user: updateProfile(old.user) };
        }
        return updateProfile(old);
      });

      // 3. Update "Who to follow" sidebar cache
      queryClient.setQueryData(WHO_TO_FOLLOW_KEY, (old: any) => {
        if (!old) return old;

        const mapUser = (u: any) =>
          u._id === userId
            ? {
                ...u,
                isFollowed: !isFollowed,
                followersCount: isFollowed
                  ? Math.max(0, (u.followersCount ?? 1) - 1)
                  : (u.followersCount ?? 0) + 1,
              }
            : u;

        if (Array.isArray(old?.data?.users)) {
          return {
            ...old,
            data: { ...old.data, users: old.data.users.map(mapUser) },
          };
        }
        if (Array.isArray(old?.users)) {
          return { ...old, users: old.users.map(mapUser) };
        }
        if (Array.isArray(old)) {
          return old.map(mapUser);
        }
        return old;
      });

      // 4. Update logged-in user's followingCount
      queryClient.setQueryData(AUTH_QUERY_KEY, (oldAuth: any) => {
        if (!oldAuth) return oldAuth;
        const bump = (u: any) => ({
          ...u,
          followingCount: isFollowed
            ? Math.max(0, (u.followingCount ?? 1) - 1)
            : (u.followingCount ?? 0) + 1,
        });

        if (oldAuth?.data?.user) {
          return {
            ...oldAuth,
            data: { ...oldAuth.data, user: bump(oldAuth.data.user) },
          };
        }
        return bump(oldAuth);
      });

      // Include previousFollowers and previousFollowing in the returned context
      return {
        previousProfiles,
        previousWhoToFollow,
        previousAuthUser,
        previousFollowers,
        previousFollowing,
      };
    },

    onError: (_err, _vars, context) => {
      context?.previousProfiles.forEach(([exactKey, data]) => {
        queryClient.setQueryData(exactKey, data);
      });
      if (context?.previousWhoToFollow !== undefined) {
        queryClient.setQueryData(
          WHO_TO_FOLLOW_KEY,
          context.previousWhoToFollow,
        );
      }
      if (context?.previousAuthUser !== undefined) {
        queryClient.setQueryData(AUTH_QUERY_KEY, context.previousAuthUser);
      }
      if (context?.previousFollowers !== undefined) {
        queryClient.setQueryData(MY_FOLLOWERS_KEY, context.previousFollowers);
      }
      if (context?.previousFollowing !== undefined) {
        queryClient.setQueryData(MY_FOLLOWING_KEY, context.previousFollowing);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      queryClient.invalidateQueries({ queryKey: MY_FOLLOWERS_KEY });
      queryClient.invalidateQueries({ queryKey: MY_FOLLOWING_KEY });
    },
  });
}
