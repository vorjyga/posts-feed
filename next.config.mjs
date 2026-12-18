const postId = ":id([1-9][0-9]*)";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,

  async redirects() {
    return [
      {
        source: `/posts/${postId}/comments`,
        destination: "/post-:id-comments",
        permanent: true,
      },
      {
        source: `/posts/${postId}`,
        destination: "/post-:id",
        permanent: true,
      },
    ];
  },

  async rewrites() {
    return [
      {
        source: `/post-${postId}-comments`,
        destination: "/posts/:id/comments",
      },
      {
        source: `/post-${postId}`,
        destination: "/posts/:id",
      },
    ];
  },
};

export default nextConfig;
