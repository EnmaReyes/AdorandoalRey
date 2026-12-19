import { createContext, useCallback, useContext, useEffect } from "react";

export const PostsContext = createContext(null);

export const usePosts = () => {
  const context = useContext(PostsContext);

  if (!context) {
    throw new Error("usePosts debe usarse dentro de PostsProvider");
  }

  return context;
};

export const usePost = (postId, { autoFetch = true } = {}) => {
  const { posts, postsById, postStatus, postError, fetchPost } = usePosts();

  const post = postId
    ? postsById[postId] ?? posts.find((item) => item.id === postId) ?? null
    : null;

  const status = postId
    ? postStatus[postId] ?? (postsById[postId] ? "success" : "idle")
    : "idle";

  const error = postId ? postError[postId] ?? null : null;

  useEffect(() => {
    if (!autoFetch || !postId) return;

    // Los errores quedan reflejados en el estado del provider.
    fetchPost(postId).catch(() => {});
  }, [autoFetch, postId, fetchPost]);

  const refetch = useCallback(() => {
    if (!postId) return Promise.resolve(null);
    return fetchPost(postId, { force: true });
  }, [fetchPost, postId]);

  const isLoading =
    Boolean(postId) &&
    (status === "loading" || (status === "idle" && !postsById[postId]));

  return { post, status, error, isLoading, refetch };
};
