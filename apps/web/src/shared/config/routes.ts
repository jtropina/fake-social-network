export const ROUTES = {
  home: "/",
  posts: {
    details: (postId: number) => `/post-${postId}`,
    comments: (postId: number) => `/post-${postId}-comments`,
  },
  users: {
    profile: (userId: number) => `/users/${userId}/profile`,
  },
} as const;
