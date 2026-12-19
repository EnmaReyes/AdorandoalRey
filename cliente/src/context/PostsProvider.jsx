import { useCallback, useMemo, useRef, useState } from "react";
import { PostsContext } from "./postsContext.js";
import { useAuth } from "./userContext.js";
import {
  getPosts as getPostsRequest,
  getPostById as getPostByIdRequest,
  createPost as createPostRequest,
  updatePost as updatePostRequest,
  deletePost as deletePostRequest,
  addComment as addCommentRequest,
  deleteComment as deleteCommentRequest,
  addReply as addReplyRequest,
  deleteReply as deleteReplyRequest,
  addHeart,
  removeHeart,
} from "../api/posts.js";
import { getApiErrorMessage, normalizePost } from "../lib/normalize.js";

const CACHE_TTL_MS = 5 * 60 * 1000;
const LIST_KEY = "list";
const POST_KEYS = ["title", "desc", "img", "links", "date"];

const getTime = (post) => {
  const value = post?.date || post?.createdAt || 0;
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
};

const byDateDesc = (a, b) => getTime(b) - getTime(a);

const shuffleCopy = (list) => {
  const copy = [...list];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
  }

  return copy;
};

const buildComment = (comment, text, currentUser) => {
  const base = comment && typeof comment === "object" ? comment : {};

  return {
    ...base,
    comments:
      typeof base.comments === "string" && base.comments
        ? base.comments
        : text,
    updatedAt:
      base.updatedAt ?? base.createdAt ?? new Date().toISOString(),
    commenter: currentUser
      ? {
          id: currentUser.id,
          username: currentUser.username,
          image: currentUser.image ?? "",
        }
      : base.commenter ?? null,
    replies: [],
  };
};

const buildReply = (reply, text, currentUser) => {
  const base = reply && typeof reply === "object" ? reply : {};
  const createdAt = base.createdAt ?? new Date().toISOString();

  return {
    ...base,
    comments:
      typeof base.comments === "string" && base.comments ? base.comments : text,
    createdAt,
    updatedAt: base.updatedAt ?? createdAt,
    userComments: currentUser
      ? {
          id: currentUser.id,
          username: currentUser.username,
          image: currentUser.image ?? "",
        }
      : base.userComments ?? null,
  };
};

export const PostsProvider = ({ children }) => {
  const { user: currentUser } = useAuth();

  const [posts, setPosts] = useState([]);
  const [postsById, setPostsById] = useState({});
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState(null);
  const [lastFetched, setLastFetched] = useState(null);
  const [postStatus, setPostStatus] = useState({});
  const [postError, setPostError] = useState({});

  const postsRef = useRef([]);
  const postsByIdRef = useRef({});
  const lastFetchedRef = useRef(0);
  const postFetchedAtRef = useRef({});
  const inFlightRef = useRef(new Map());
  const heartLocksRef = useRef(new Set());

  const updateList = useCallback((updater) => {
    const previous = postsRef.current;
    const next = typeof updater === "function" ? updater(previous) : updater;

    if (next === previous) return;

    postsRef.current = next;
    setPosts(next);
  }, []);

  const updatePostCache = useCallback((updater) => {
    const previous = postsByIdRef.current;
    const next = typeof updater === "function" ? updater(previous) : updater;

    if (next === previous) return;

    postsByIdRef.current = next;
    setPostsById(next);
  }, []);

  const applyPostToList = useCallback(
    (postId, updater) => {
      updateList((previous) => {
        let changed = false;

        const next = previous.map((post) => {
          if (post.id !== postId) return post;

          const updated = updater(post);
          const normalized = updated ? normalizePost(updated) : null;

          if (!normalized) return post;

          changed = true;
          return normalized;
        });

        return changed ? next : previous;
      });
    },
    [updateList],
  );

  const applyPostToCache = useCallback(
    (postId, updater) => {
      updatePostCache((previous) => {
        const current = previous[postId];

        if (!current) return previous;

        const updated = updater(current);
        const normalized = updated ? normalizePost(updated) : null;

        if (!normalized) return previous;

        return { ...previous, [postId]: normalized };
      });
    },
    [updatePostCache],
  );

  const fetchPosts = useCallback(
    async ({ force = false } = {}) => {
      if (
        !force &&
        lastFetchedRef.current > 0 &&
        Date.now() - lastFetchedRef.current < CACHE_TTL_MS
      ) {
        return postsRef.current;
      }

      const existing = inFlightRef.current.get(LIST_KEY);
      if (existing) return existing;

      const promise = (async () => {
        setStatus("loading");
        setError(null);

        try {
          const data = await getPostsRequest();
          updateList(data);

          const fetchedAt = Date.now();
          lastFetchedRef.current = fetchedAt;
          setLastFetched(fetchedAt);
          setStatus("success");
          setError(null);

          return data;
        } catch (err) {
          lastFetchedRef.current = 0;
          setLastFetched(0);
          setStatus("error");
          setError(getApiErrorMessage(err));
          throw err;
        } finally {
          inFlightRef.current.delete(LIST_KEY);
        }
      })();

      inFlightRef.current.set(LIST_KEY, promise);
      return promise;
    },
    [updateList],
  );

  const fetchPost = useCallback(
    async (postId, { force = false } = {}) => {
      if (!postId) return null;

      const key = `post:${postId}`;
      const existing = inFlightRef.current.get(key);
      if (existing) return existing;

      const fetchedAt = postFetchedAtRef.current[postId] ?? 0;
      if (
        !force &&
        fetchedAt > 0 &&
        Date.now() - fetchedAt < CACHE_TTL_MS &&
        postsByIdRef.current[postId]
      ) {
        return postsByIdRef.current[postId];
      }

      const promise = (async () => {
        setPostStatus((previous) => ({ ...previous, [postId]: "loading" }));
        setPostError((previous) => {
          if (!(postId in previous)) return previous;

          const next = { ...previous };
          delete next[postId];
          return next;
        });

        try {
          const post = await getPostByIdRequest(postId);

          if (!post) {
            postFetchedAtRef.current[postId] = 0;
            setPostStatus((previous) => ({
              ...previous,
              [postId]: "not_found",
            }));
            setPostError((previous) => ({
              ...previous,
              [postId]: "El artículo solicitado no existe.",
            }));
            return null;
          }

          updatePostCache((previous) => ({ ...previous, [postId]: post }));
          postFetchedAtRef.current[postId] = Date.now();
          setPostStatus((previous) => ({ ...previous, [postId]: "success" }));
          setPostError((previous) => {
            if (!(postId in previous)) return previous;

            const next = { ...previous };
            delete next[postId];
            return next;
          });

          return post;
        } catch (err) {
          postFetchedAtRef.current[postId] = 0;
          const isNotFound = err?.response?.status === 404;

          setPostStatus((previous) => ({
            ...previous,
            [postId]: isNotFound ? "not_found" : "error",
          }));
          setPostError((previous) => ({
            ...previous,
            [postId]: isNotFound
              ? "El artículo solicitado no existe."
              : getApiErrorMessage(err),
          }));
          throw err;
        } finally {
          inFlightRef.current.delete(key);
        }
      })();

      inFlightRef.current.set(key, promise);
      return promise;
    },
    [updatePostCache],
  );

  const createPost = useCallback(
    async (payload) => {
      const result = await createPostRequest(payload);

      try {
        await fetchPosts({ force: true });
      } catch {
        // La lista se reintentará en la próxima lectura.
      }

      return result;
    },
    [fetchPosts],
  );

  const updatePost = useCallback(
    async (postId, payload) => {
      const result = await updatePostRequest(postId, payload);
      const patch = {};

      if (payload && typeof payload === "object") {
        POST_KEYS.forEach((key) => {
          if (payload[key] !== undefined) patch[key] = payload[key];
        });
      }

      applyPostToList(postId, (post) => ({ ...post, ...patch }));
      applyPostToCache(postId, (post) => ({ ...post, ...patch }));

      return result;
    },
    [applyPostToList, applyPostToCache],
  );

  const deletePost = useCallback(
    async (postId) => {
      const result = await deletePostRequest(postId);

      updateList((previous) => previous.filter((post) => post.id !== postId));
      updatePostCache((previous) => {
        if (!(postId in previous)) return previous;

        const next = { ...previous };
        delete next[postId];
        return next;
      });

      delete postFetchedAtRef.current[postId];

      setPostStatus((previous) => {
        if (!(postId in previous)) return previous;

        const next = { ...previous };
        delete next[postId];
        return next;
      });
      setPostError((previous) => {
        if (!(postId in previous)) return previous;

        const next = { ...previous };
        delete next[postId];
        return next;
      });

      return result;
    },
    [updateList, updatePostCache],
  );

  const toggleLike = useCallback(
    async (postId) => {
      if (!postId) return null;
      if (!currentUser?.id) {
        throw new Error("Debes iniciar sesión para dar like.");
      }
      if (heartLocksRef.current.has(postId)) return null;

      const detail = postsByIdRef.current[postId] ?? null;
      const listPost =
        postsRef.current.find((post) => post.id === postId) ?? null;
      const source = detail ?? listPost;

      if (!source) return null;

      const sourceHearts = Array.isArray(source.hearts) ? source.hearts : [];
      const existing = sourceHearts.find(
        (heart) =>
          heart.userHearts?.id === currentUser.id ||
          heart.userHeartId === currentUser.id,
      );

      const previousListHearts = listPost
        ? Array.isArray(listPost.hearts)
          ? listPost.hearts
          : []
        : null;
      const previousDetailHearts = detail
        ? Array.isArray(detail.hearts)
          ? detail.hearts
          : []
        : null;

      const tempId = `temp-${postId}-${Date.now()}`;
      const userSummary = {
        id: currentUser.id,
        username: currentUser.username,
        image: currentUser.image ?? "",
      };

      const applyOptimistic = (removing) => {
        if (listPost) {
          applyPostToList(postId, (post) => {
            const hearts = Array.isArray(post.hearts) ? post.hearts : [];

            return {
              ...post,
              hearts: removing
                ? hearts.filter((heart) => heart.id !== existing?.id)
                : [...hearts, { id: tempId, heart: 1 }],
            };
          });
        }

        if (detail) {
          applyPostToCache(postId, (post) => {
            const hearts = Array.isArray(post.hearts) ? post.hearts : [];

            return {
              ...post,
              hearts: removing
                ? hearts.filter((heart) => heart.id !== existing?.id)
                : [
                    ...hearts,
                    { id: tempId, heart: 1, userHearts: userSummary },
                  ],
            };
          });
        }
      };

      heartLocksRef.current.add(postId);

      try {
        if (existing) {
          applyOptimistic(true);
          await removeHeart(postId, existing.id, existing.heart ?? 1);
          return { liked: false };
        }

        applyOptimistic(false);
        const created = await addHeart(postId, 1);
        const serverHeart =
          created && typeof created === "object" ? created : {};
        const realId = serverHeart.id ?? tempId;
        const heartValue = serverHeart.heart ?? 1;

        if (listPost) {
          applyPostToList(postId, (post) => ({
            ...post,
            hearts: (post.hearts || []).map((heart) =>
              heart.id === tempId
                ? { ...heart, id: realId, heart: heartValue }
                : heart,
            ),
          }));
        }

        if (detail) {
          applyPostToCache(postId, (post) => ({
            ...post,
            hearts: (post.hearts || []).map((heart) =>
              heart.id === tempId
                ? {
                    ...heart,
                    id: realId,
                    heart: heartValue,
                    userHearts: heart.userHearts ?? userSummary,
                  }
                : heart,
            ),
          }));
        }

        return { liked: true };
      } catch (err) {
        if (listPost) {
          applyPostToList(postId, (post) => ({
            ...post,
            hearts: previousListHearts,
          }));
        }

        if (detail) {
          applyPostToCache(postId, (post) => ({
            ...post,
            hearts: previousDetailHearts,
          }));
        }

        throw err;
      } finally {
        heartLocksRef.current.delete(postId);
      }
    },
    [currentUser, applyPostToList, applyPostToCache],
  );

  const addComment = useCallback(
    async (postId, text) => {
      const trimmed = typeof text === "string" ? text.trim() : "";

      if (!trimmed) {
        throw new Error("El comentario no puede estar vacío");
      }

      const result = await addCommentRequest(postId, trimmed);
      const comment = buildComment(result, trimmed, currentUser);

      applyPostToCache(postId, (post) => ({
        ...post,
        comments: [...(post.comments || []), comment],
      }));

      return comment;
    },
    [currentUser, applyPostToCache],
  );

  const deleteComment = useCallback(
    async (postId, commentId) => {
      await deleteCommentRequest(postId, commentId);

      applyPostToCache(postId, (post) => ({
        ...post,
        comments: (post.comments || []).filter(
          (comment) => comment.id !== commentId,
        ),
      }));
    },
    [applyPostToCache],
  );

  const addReply = useCallback(
    async (postId, commentId, text) => {
      const trimmed = typeof text === "string" ? text.trim() : "";

      if (!trimmed) {
        throw new Error("La respuesta no puede estar vacía");
      }

      const result = await addReplyRequest(postId, commentId, trimmed);
      const reply = buildReply(result, trimmed, currentUser);

      applyPostToCache(postId, (post) => ({
        ...post,
        comments: (post.comments || []).map((comment) =>
          comment.id === commentId
            ? { ...comment, replies: [...(comment.replies || []), reply] }
            : comment,
        ),
      }));

      return reply;
    },
    [currentUser, applyPostToCache],
  );

  const deleteReply = useCallback(
    async (postId, replyId) => {
      await deleteReplyRequest(postId, replyId);

      applyPostToCache(postId, (post) => ({
        ...post,
        comments: (post.comments || []).map((comment) => ({
          ...comment,
          replies: (comment.replies || []).filter(
            (reply) => reply.id !== replyId,
          ),
        })),
      }));
    },
    [applyPostToCache],
  );

  const postsByDate = useMemo(() => [...posts].sort(byDateDesc), [posts]);
  const latestPosts = useMemo(
    () => postsByDate.slice(0, 8),
    [postsByDate],
  );
  const relatedPosts = useCallback(
    (currentPostId, limit = 6) =>
      shuffleCopy(
        postsByDate.filter((post) => post.id !== currentPostId),
      ).slice(0, limit),
    [postsByDate],
  );

  const value = useMemo(
    () => ({
      posts,
      postsById,
      status,
      error,
      lastFetched,
      postStatus,
      postError,
      fetchPosts,
      fetchPost,
      createPost,
      updatePost,
      deletePost,
      toggleLike,
      addComment,
      deleteComment,
      addReply,
      deleteReply,
      postsByDate,
      latestPosts,
      relatedPosts,
    }),
    [
      posts,
      postsById,
      status,
      error,
      lastFetched,
      postStatus,
      postError,
      fetchPosts,
      fetchPost,
      createPost,
      updatePost,
      deletePost,
      toggleLike,
      addComment,
      deleteComment,
      addReply,
      deleteReply,
      postsByDate,
      latestPosts,
      relatedPosts,
    ],
  );

  return (
    <PostsContext.Provider value={value}>{children}</PostsContext.Provider>
  );
};
