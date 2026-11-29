import React, { createContext, useContext, useState } from "react";
import type {
  Post,
  NotificationItem,
  User,
  FollowSuggestion,
  TrendingTopic,
} from "../types/index";

interface AppContextType {
  currentUser: User;
  setCurrentUser: React.Dispatch<React.SetStateAction<User>>;
  posts: Post[];
  notifications: NotificationItem[];
  followSuggestions: FollowSuggestion[];
  trendingTopics: TrendingTopic[];
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  isNewPostModalOpen: boolean;
  setIsNewPostModalOpen: (open: boolean) => void;
  isEditProfileModalOpen: boolean;
  setIsEditProfileModalOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  toggleLike: (postId: string) => void;
  toggleRepost: (postId: string) => void;
  toggleBookmark: (postId: string) => void;
  addPost: (content: string, media?: Post["media"]) => void;
  addReply: (postId: string, content: string) => void;
  markAllNotificationsRead: () => void;
  toggleFollowSuggestion: (id: string) => void;
  updateProfile: (updated: Partial<User>) => void;
  unreadNotificationsCount: number;
}

const defaultUser: User = {
  id: "user_aria",
  name: "Aria Vance",
  handle: "@ariavance",
  avatar:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDoiZlpNgXWgOKSmVHdPJ-pjYl3MXgu6vureY3Vl-rpNkXl1RzqDbFOdAqqFxZdq5Ne0EhtwZ6dLoGPGkZIS7E6zza18DEyMwE5vsvWdEmHGtyFl5K9-siC0Pv4Vu5W-tpbFGTRHxORzXtEChS8yYHIsB5dopv9QJBqVM_KyWPMu2mrkkcBce8H0VjIpaH7HwtPyCY1zmmJjB_Smg7WPkwFqeNL6lvXEyjV4Xc74PunQZofYo7EjSJL",
  banner:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDohqtyjrpOYA5sZ73mAU7AMhDaRgJihVZGmVrCRs9xFuQZsmcv_Dt7BaPsjdg6ZHfU06OwqvU-1TXbzA4QnYTswk0eKmdMcvjqmre5S3Enbo21jc3-p8WeIDw_l8s3IH3Rd6OU5x1erkMve-ilwYQTtliSVp1CLiE8HLC1zFNRZr4wRmhM-zAYnqhLXurMYBoYBU4ragxEzBg6bYkkTgZOoqAewt2ZQeoib-vwQ3L3SqjPp2YDGmeb",
  bio: "Lead Product Designer & Creative Technologist @PulseLab. Obsessed with high-performance WebGL, kinetic UI, and autonomous design systems. Building the future of spatial feeds ⚡️",
  location: "San Francisco, CA",
  website: "https://ariavance.design",
  joined: "Joined March 2021",
  verified: true,
  isPro: true,
  followingCount: 482,
  followersCount: 34800,
  postsCount: 1842,
};

const initialPosts: Post[] = [
  {
    id: "post_1",
    author: {
      name: "Kaelen Thorne",
      handle: "@kaelenth",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCsZFtcwP-Bxut1KfSD5IjBz01tfoebwBUVPc_9TVY6YLLX4cWj4K2GSd8-2JaW6tdgFHe_flzwmqiYjtbTlm7bwZBhwDXmiWUxVhaDWjS-t62DW-OQXVFePa_GZ6M4EIEYO5J5WRy5UVeyURdRQL2tCZ2u_2nBfcrDEfplYRqBHFTe2Qf3Hr7N7EdjIfzw6WnRZxNoIYmxaOhdFpsa5XzS_eUS_d5_wsqYHq7w1-li75jUz7nGgYS4",
      verified: true,
    },
    createdAt: "2h",
    content:
      "Just deployed our new multi-agent autonomous design engine! The convergence of real-time GPU rendering and conversational tokens feels like science fiction made real. Check out this latency breakdown 👇",
    media: {
      type: "telemetry",
      title: "Sub-10ms Inference Distribution",
      subtitle: "WebGPU v2",
      metric: "4.2ms avg. latency",
      url: "https://lh3.googleusercontent.com/aida-public/AB6AXuA4sbCchAc92Di7VbHQ0QSnB-tUgyGyFzDoTeyHQhOXZBmlWW0pU0kjB5Zzc5tJ6JGs0BcHlrhLSW2T_2f6yI_OXAm-75oMQbnuwTnLCxvjdhFzpm0kNg7ydBYTuWycS3AVCbHauc2VIy4-jg14x9PQ_j6dZcYzVpZoqQ8kboMQHfaeJV-ewtYhpw5NL78l3S9sNR60et1Hj3zJUfO0oCsu2xCHsXx7TmsR8w0Y9byqpQeV7G3IJcXg",
    },
    metrics: {
      replies: 142,
      reposts: 89,
      likes: 1400,
      views: "48K",
    },
    isLiked: true,
    isBookmarked: true,
    threadReplies: [
      {
        id: "reply_1",
        author: {
          name: "Sora Chen",
          handle: "@soracode",
          avatar:
            "https://lh3.googleusercontent.com/aida-public/AB6AXuA0w-yZq4u6SCBTiLAj-hgw2NYXyqnQqcKXRHrJNfw5fEP78H2OcwUpveskmKz4Ts2qG0pvZSGRSajupoX0XbKdQSz_DFyphBFyk-KLZv5TwSLnjX08Zh40OKBIr_SDURCpjw9aF2c-GnQdGz4ZppUQC3JziX_p4R1-CSgFwhbv4MVmVKRTCB6ENCz1yhd-HmZUdwCq7YHmADH-UAJvRnFWvQaSTcbXWtHhVngWUrJ7IV6dOFZT_9nF",
        },
        createdAt: "1h",
        content:
          "The sub-millisecond dispatch time is insane. Are you using WebGPU directly or a WASM bridge?",
      },
      {
        id: "reply_2",
        author: {
          name: "Aria Vance",
          handle: "@ariavance",
          avatar:
            "https://lh3.googleusercontent.com/aida-public/AB6AXuDoiZlpNgXWgOKSmVHdPJ-pjYl3MXgu6vureY3Vl-rpNkXl1RzqDbFOdAqqFxZdq5Ne0EhtwZ6dLoGPGkZIS7E6zza18DEyMwE5vsvWdEmHGtyFl5K9-siC0Pv4Vu5W-tpbFGTRHxORzXtEChS8yYHIsB5dopv9QJBqVM_KyWPMu2mrkkcBce8H0VjIpaH7HwtPyCY1zmmJjB_Smg7WPkwFqeNL6lvXEyjV4Xc74PunQZofYo7EjSJL",
          verified: true,
          isAuthor: true,
        },
        createdAt: "35m",
        content:
          "Pure WebGPU with compute shaders! Shaved off 40ms of latency on canvas serialization.",
      },
    ],
  },
  {
    id: "post_2",
    author: {
      name: "Elena Rostova",
      handle: "@erostova",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuD93Gixd6uBrCUPvOf1hrvCLvqx08zimwSBp2KXaEEm8LTJMpLFBflkYCFJsZvvKEKFX7JgWK99nIIgEYi5ZJ2fZMvBJ727VNCp-aFVUWHqKJE4cZR7a3cSziPYtsA9Pi88zUHBZyfkcLqPAMK-AEO5F8OpuzUnq6GBuQleOI8LYCgDOzbd8N10gbTVqep-rpnOENMU6MmFyP_sRIQBN5vWRLvDL2YYeyr-JR7qRwd9a37TMoQjI_L_",
    },
    createdAt: "4h",
    content:
      "Hot take: The best UI is the one that disappears when you're in the flow state. Micro-interactions should whisper, not shout. Thoughts?",
    metrics: {
      replies: 38,
      reposts: 15,
      likes: 420,
      views: "12K",
    },
    isLiked: false,
    isBookmarked: false,
  },
  {
    id: "post_3",
    author: {
      name: "CyberPulse Radar",
      handle: "@pulseradar",
      avatar: "",
      verified: true,
    },
    createdAt: "6h",
    content:
      "Breaking: Vector embeddings are now natively indexed in next-generation browser caches. Full benchmark comparison linked below ⚡️",
    media: {
      type: "link",
      url: "https://lh3.googleusercontent.com/aida-public/AB6AXuDHolZA0ZFLHfqG2znfOHbEY-5g-af4ijQAtG_ciPVvbi0xsrqjGxAEw9lCM4w2SVLAYcYQS6acsnGRbShXB92M_XuBY5yG3CCX_Vd8HXZSW49WEGp7fOwtCTtzawaqFjmXnqlxNOQFXWKdDhWiSkUWQ3AMNjkL2xIW0fJQi4JvE7h-bzakzEC15csJrvGbuliOsoz_zT5_mFMr3biBOfXg_p7TNqNRY_CwMtelTT9QJLJ-n8M1hy4K",
      linkUrl: "pulse.dev/benchmarks",
      linkTitle: "Native Vector Caching at 120fps",
      linkDescription:
        "Direct IndexedDB memory mapped arrays bypass V8 garbage collector routines for instantaneous similarity queries across 1M+ embedding tokens.",
    },
    metrics: {
      replies: 64,
      reposts: 210,
      likes: 890,
      views: "34K",
    },
    isLiked: false,
    isBookmarked: false,
  },
  // Profile posts
  {
    id: "post_profile_1",
    author: {
      name: "Aria Vance",
      handle: "@ariavance",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDoiZlpNgXWgOKSmVHdPJ-pjYl3MXgu6vureY3Vl-rpNkXl1RzqDbFOdAqqFxZdq5Ne0EhtwZ6dLoGPGkZIS7E6zza18DEyMwE5vsvWdEmHGtyFl5K9-siC0Pv4Vu5W-tpbFGTRHxORzXtEChS8yYHIsB5dopv9QJBqVM_KyWPMu2mrkkcBce8H0VjIpaH7HwtPyCY1zmmJjB_Smg7WPkwFqeNL6lvXEyjV4Xc74PunQZofYo7EjSJL",
      verified: true,
    },
    createdAt: "Nov 14",
    content:
      "Proud to unveil Aether UI v4.0: a GPU-accelerated spatial canvas engine written from scratch. Instant physics, multi-threaded rendering shaders, and sub-1ms gesture responses across all device profiles.\n\nEngineered with WebGL2 + Rust/Wasm. Public docs and interactive sandbox are now open 🌐👇",
    isPinned: true,
    media: {
      type: "grid",
      gridImages: [
        {
          title: "Canvas Engine",
          tag: "WebGPU v2",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuDi53hugUl3P0Tw9cwqxzKyFqHvndStPuSBgmbFHnsgbs-HKZiy_u11-vN3fHIuHj005O4-RMTJ3qz7aL2GRgLv0rcf7PnJRREHfDNjgBC6ksbyVB_o65Jx2dEYRfr0egwDkKX3PCt640ac9l5h4pAJSdVZXpxA9OAIvIx_bshZ66vy4ZtjtaARmLKEPB2ZTe5LeAb-ryrvtJcOckMupK58tVZ3F0QC7H3fNBBZBCM1BbTI42lOxJzo",
        },
        {
          title: "Node Graph",
          tag: "Spline Core",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAqMDynqWKt5NJPijjZYjrFjkSWYs5Q-wblcoA2OGNZj12M1m0KtqXv_W0EUYy1jOKgcwEDSEz8iRtppa1muJ1TEBsbOfjWjx0miWJ_6DhP7fhz4J6ajTWbOnD-m5fv4gmgzaVO0x_vcz3AI6NCdl_ETJxuWWAJUXQyDhMZSHw9aiMlXwEDYgbjZjpItLBcV3vPm5G-TZvBqqHwSicpm2vckT6lx-gNusiNun4EqmD5F3SHGu1MdtIy",
        },
        {
          title: "Tokens",
          tag: "OLED Obsidian",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuBsmE67Ova-6AG4g-2XwYx4PQUb163BrqN9Fh1gp1HZY3vvmedqa7_p447uH7nOXAAugyh45p-yhYyxJa8sS4ywAi6XeeKjjyxbxg6b0rvZhaTEORXSV__y89pDaarH8zCMngTDWlpxhvLzAF4ktNG5n4UFhnmkpzGajzXXSfYq9sjRgdqGscbiHUaJEYZHssFmi72Rtp89FbortlLclR0uRXPqwWrI5sKScnEliJ-00tn1I936XdRl",
        },
        {
          title: "WASM Core",
          tag: "Simd Threads",
          url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAK4sQ6Lc6fatDYQjRGNZq8B5rVbBEbgTHkVypEaadhZ5XlmBWshg7W1H7bSZU2c_4T0yghjmtOFYAFtPm6pAhEDExllk9ziUrLC_bgWg0VtJzWy1WPV5ZRzbgHsjtczEqgI6-qFqfUoBCuqYR3jG1EW5t4k0utr-ou56jsY2VCvtcGra7-BQNLcuUlfakGZu2mVkV4boO32fHZcWWJG0FVUK4Dvo2m-vcQpAWyYlXlkHZiEScANWt3",
        },
      ],
    },
    metrics: {
      replies: 184,
      reposts: 520,
      likes: 4200,
      views: "88K",
    },
    isLiked: true,
  },
  {
    id: "post_profile_2",
    author: {
      name: "Aria Vance",
      handle: "@ariavance",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDoiZlpNgXWgOKSmVHdPJ-pjYl3MXgu6vureY3Vl-rpNkXl1RzqDbFOdAqqFxZdq5Ne0EhtwZ6dLoGPGkZIS7E6zza18DEyMwE5vsvWdEmHGtyFl5K9-siC0Pv4Vu5W-tpbFGTRHxORzXtEChS8yYHIsB5dopv9QJBqVM_KyWPMu2mrkkcBce8H0VjIpaH7HwtPyCY1zmmJjB_Smg7WPkwFqeNL6lvXEyjV4Xc74PunQZofYo7EjSJL",
      verified: true,
    },
    createdAt: "Nov 12",
    content:
      "Quick snippet on zero-cost spring interpolation for fluid navigation cursors. Notice how clamping the velocity accumulator prevents the classic float hysteresis bug in Safari:",
    media: {
      type: "code",
      codeFilename: "springDynamics.ts",
      code: `export const solveSpring = (target: number, state: SpringState) => {
  // Compute kinetic acceleration tensor
  const force = -k * (state.pos - target) - damping * state.vel;
  state.vel += (force / mass) * dt;
  state.pos += state.vel * dt;
  return Math.abs(state.vel) < 0.001 ? target : state.pos;
};`,
    },
    metrics: {
      replies: 42,
      reposts: 116,
      likes: 968,
      views: "24.3K",
    },
    isLiked: false,
  },
  {
    id: "post_profile_3",
    author: {
      name: "Aria Vance",
      handle: "@ariavance",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDoiZlpNgXWgOKSmVHdPJ-pjYl3MXgu6vureY3Vl-rpNkXl1RzqDbFOdAqqFxZdq5Ne0EhtwZ6dLoGPGkZIS7E6zza18DEyMwE5vsvWdEmHGtyFl5K9-siC0Pv4Vu5W-tpbFGTRHxORzXtEChS8yYHIsB5dopv9QJBqVM_KyWPMu2mrkkcBce8H0VjIpaH7HwtPyCY1zmmJjB_Smg7WPkwFqeNL6lvXEyjV4Xc74PunQZofYo7EjSJL",
      verified: true,
    },
    createdAt: "Nov 8",
    content:
      "The next generation of creative apps won't feel like software. They will feel like low-latency instruments you play with muscle memory. Everything else is just legacy overhead.",
    metrics: {
      replies: 79,
      reposts: 231,
      likes: 1800,
      views: "32.1K",
    },
    isLiked: true,
  },
];

const initialNotifications: NotificationItem[] = [
  {
    id: "notif_1",
    type: "system",
    isUnread: true,
    isVerified: true,
    timeAgo: "Just now",
    title: "System Notification",
    message:
      "Your profile has been granted Verified Creator status. Enjoy extended post length, low-latency live streaming privileges, and priority algorithmic reach.",
    actionUrl: "#",
    actionText: "View Creator Dashboard",
  },
  {
    id: "notif_2",
    type: "like",
    isUnread: true,
    timeAgo: "12m ago",
    users: [
      {
        name: "Elena Rostova",
        avatar:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuATsqE254IiwaRMUwBJNCQBPGYQGt21egtsOWlkpHcXq_uLrj0U-dVwxlxr1C0NTqETBmgSdbpqS3HMscOxM1l9AXZyjf22XizT3p3Kx7Qx04Dhke4GGGTbhSxV0CQ8vmCZHrZhqc65oerehlWdLX7ly7QMWjPw0BeBW7zGI90s_oUcw5hL5IXIzMMmGVtJeIri4JyWxr7F2qznd0DYDyc7KJluR8GsVZqqH9_EtBqXniEpMgQb40Ys",
      },
      {
        name: "Kaelen Thorne",
        avatar:
          "https://lh3.googleusercontent.com/aida-public/AB6AXuDhoBYnXVe5UjecHByx6bKpK-dimi6NGu1teOc8zVESU9oLirfw9JpkAyaesnjvMlYBhuDtk21UFwBbcYAxXhmaolfwzbr0BnIC2kchyZbBrYuwx1tMMbO9lyS1AEPcxYv3cCpB95PnWg8h9V-V0SHXu-54S8rtdYwENg0s5PFhjAMNgTS5SumGQp2JTWQ1O3FiRcPliVJJubKshz05btbHlf6zsHsZL7kSvcARo3Yb78bIdvvrRLSd",
      },
    ],
    moreCount: 24,
    targetPostSnippet:
      "“Designing multi-agent workflows with low latency shaders. When state machines synchronize at 120fps, the interface vanishes into muscle memory.”",
  },
  {
    id: "notif_3",
    type: "mention",
    isUnread: true,
    isVerified: true,
    timeAgo: "45m ago",
    author: {
      name: "Marcus Vance",
      handle: "@marcusv",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDKZoTDzGlY9J_owOZK56DkxKTk6mPa3VoAwat3rqogQNZ_FGYGK6aAPwnCyG8EGxP6VmLa8kF8y-hmWfTqUKM0flc3smOQuZXjzQXyWg5WmGxdkhJ54F9SZtHF6FqnAs2aZxs5RBC2P-v7IF3ckd7Q8HX3LymlPuLLM_OAr6QjqDFLygZlpgo0xDTMfT16uwf59FwqFEHXIMtIj4epA3GeM2GavbEly1BXJZm1Y0P8P7siD8t9yNl7",
      verified: true,
    },
    replyContent:
      "“This completely changes how we think about design collaboration! The thread composition paradigm is so clean.”",
  },
  {
    id: "notif_4",
    type: "follow",
    isUnread: false,
    isVerified: true,
    timeAgo: "2h ago",
    author: {
      name: "Dr. Aris Thorne",
      handle: "@aris_ai",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuDkYNqZ6LjqyxBSLt1wqfcHv8gPOV6FuK4YSZOTELVpAo0fWJsX818kHfFwPUUtADqzlr3X-St5P2CZqkZ9CM9TaEwkE7an_Aaa0Eg8Wa3jWEkv8cUfmNOOLKdnT_ojxuBS6Y3-he0JeMIf-NksoMKLdE7eKK0Ins8VGNEAvduNR8UAghWLTYQeSLCqJaRWwWdvdoYHu_4909qdDgu8jHXpmeYGWIrTj0o7h5w6Us7a-pBboQpUnzX4",
      verified: true,
      role: "AI Research Lead at NeuralGrid",
      bio: "Building neuro-symbolic UI architectures. Ex-Stanford AI lab. Exploring low-level kinetic response in distributed canvases.",
      followers: "18.4K",
      mutuals: "Followed by Kaelen and 3 mutuals",
    },
  },
  {
    id: "notif_5",
    type: "quote",
    isUnread: false,
    isVerified: true,
    timeAgo: "3h ago",
    author: {
      name: "Sora Chen",
      handle: "@sorachen",
      avatar:
        "https://lh3.googleusercontent.com/aida-public/AB6AXuCpMnEsqrTguoxgRBo7R_42R1pKSYlqisLnqOJFy_UIHcoDvq8D72ViOMWHPbRorT8LkP5z00VfVGGZrIx8gBTsVnlWAxDvLSFJ4STpMoh_fytPc_uq4y2w6NUJtUcN6SC4-J9ezFBXGEWlK-6PuFKs0zOFFrvQ8XYLm0aG2G-cCOreIULUwRmKjvLlZFpMK_RKfnOEOJWZzEH8wbi0o1osT022kl9IQEvBtb4Pq30k9rOTOdQHiLWJ",
      verified: true,
    },
    message: "“Essential reading for frontend systems engineers this week.”",
    quotedPost: {
      author: "Aria Vance",
      handle: "@ariavance",
      timeAgo: "6h",
      content:
        "State-driven latency reduction in contemporary social stream virtualization. How micro-batching frames prevents garbage-collector spikes during rapid scrolling.",
      likes: 318,
      reposts: 94,
    },
  },
];

const initialTrending: TrendingTopic[] = [
  {
    category: "Technology · Trending",
    tag: "#AIagents",
    postsCount: "42.8K posts",
  },
  {
    category: "Web Development · Trending",
    tag: "#NextGenWeb",
    postsCount: "18.4K posts",
  },
  {
    category: "Design · Trending",
    tag: "#DesignSystems",
    postsCount: "9,120 posts",
  },
  {
    category: "Digital Art · Trending",
    tag: "#CyberpunkTokyo",
    postsCount: "31.6K posts",
  },
];

const initialFollowSuggestions: FollowSuggestion[] = [
  {
    id: "sug_1",
    name: "Nexus Labs",
    handle: "@nexuslabs",
    avatar: "",
    initials: "NX",
    bgGradient: "bg-surface-container-highest text-primary",
    isFollowing: false,
  },
  {
    id: "sug_2",
    name: "Kaelen Sol",
    handle: "@kaelensol",
    avatar: "",
    initials: "KS",
    bgGradient: "bg-secondary-container text-secondary-fixed",
    isFollowing: false,
  },
  {
    id: "sug_3",
    name: "Dr. Aris Thorne",
    handle: "@aris_ai",
    avatar:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDkYNqZ6LjqyxBSLt1wqfcHv8gPOV6FuK4YSZOTELVpAo0fWJsX818kHfFwPUUtADqzlr3X-St5P2CZqkZ9CM9TaEwkE7an_Aaa0Eg8Wa3jWEkv8cUfmNOOLKdnT_ojxuBS6Y3-he0JeMIf-NksoMKLdE7eKK0Ins8VGNEAvduNR8UAghWLTYQeSLCqJaRWwWdvdoYHu_4909qdDgu8jHXpmeYGWIrTj0o7h5w6Us7a-pBboQpUnzX4",
    isFollowing: false,
  },
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User>(defaultUser);
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [followSuggestions, setFollowSuggestions] = useState<
    FollowSuggestion[]
  >(initialFollowSuggestions);
  const [trendingTopics] = useState<TrendingTopic[]>(initialTrending);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isNewPostModalOpen, setIsNewPostModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const unreadNotificationsCount = notifications.filter(
    (n) => n.isUnread,
  ).length;

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const isLiked = !p.isLiked;
          return {
            ...p,
            isLiked,
            metrics: {
              ...p.metrics,
              likes: isLiked
                ? p.metrics.likes + 1
                : Math.max(0, p.metrics.likes - 1),
            },
          };
        }
        return p;
      }),
    );
  };

  const toggleRepost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const isReposted = !p.isReposted;
          return {
            ...p,
            isReposted,
            metrics: {
              ...p.metrics,
              reposts: isReposted
                ? p.metrics.reposts + 1
                : Math.max(0, p.metrics.reposts - 1),
            },
          };
        }
        return p;
      }),
    );
  };

  const toggleBookmark = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          return {
            ...p,
            isBookmarked: !p.isBookmarked,
          };
        }
        return p;
      }),
    );
  };

  const addPost = (content: string, media?: Post["media"]) => {
    const newPost: Post = {
      id: `post_${Date.now()}`,
      author: {
        name: currentUser.name,
        handle: currentUser.handle,
        avatar: currentUser.avatar,
        verified: currentUser.verified,
      },
      createdAt: "Just now",
      content,
      media,
      metrics: {
        replies: 0,
        reposts: 0,
        likes: 0,
        views: "1",
      },
    };
    setPosts((prev) => [newPost, ...prev]);
    setCurrentUser((prev) => ({ ...prev, postsCount: prev.postsCount + 1 }));
  };

  const addReply = (postId: string, content: string) => {
    if (!content.trim()) return;
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newReply = {
            id: `reply_${Date.now()}`,
            author: {
              name: currentUser.name,
              handle: currentUser.handle,
              avatar: currentUser.avatar,
              verified: currentUser.verified,
              isAuthor: true,
            },
            createdAt: "Just now",
            content,
          };
          return {
            ...p,
            metrics: {
              ...p.metrics,
              replies: p.metrics.replies + 1,
            },
            threadReplies: [...(p.threadReplies || []), newReply],
          };
        }
        return p;
      }),
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })));
  };

  const toggleFollowSuggestion = (id: string) => {
    setFollowSuggestions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, isFollowing: !s.isFollowing } : s,
      ),
    );
  };

  const updateProfile = (updated: Partial<User>) => {
    setCurrentUser((prev) => ({ ...prev, ...updated }));
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        posts,
        notifications,
        followSuggestions,
        trendingTopics,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isNewPostModalOpen,
        setIsNewPostModalOpen,
        isEditProfileModalOpen,
        setIsEditProfileModalOpen,
        searchQuery,
        setSearchQuery,
        toggleLike,
        toggleRepost,
        toggleBookmark,
        addPost,
        addReply,
        markAllNotificationsRead,
        toggleFollowSuggestion,
        updateProfile,
        unreadNotificationsCount,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
