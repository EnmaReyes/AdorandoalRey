import { api } from "./client.js";
import { normalizePost, normalizePostList } from "../lib/normalize.js";

export const getPosts = async ({ signal } = {}) => {
  try {
    const { data } = await api.get("/api/posts", { signal });
    return normalizePostList(data);
  } catch (error) {
    if (error?.response?.status === 404) return [];
    throw error;
  }
};

export const getPostById = async (postId, { signal } = {}) => {
  const { data } = await api.get(`/api/posts/${postId}`, { signal });
  return normalizePost(data);
};

export const searchPosts = async (title, { signal } = {}) => {
  const query = typeof title === "string" ? title.trim() : "";
  if (!query) return [];

  const { data } = await api.get("/api/posts/search", {
    params: { title: query },
    signal,
  });

  return normalizePostList(data);
};

export const createPost = async (payload) => {
  const { data } = await api.post("/api/posts", payload);
  return data;
};

export const updatePost = async (postId, payload) => {
  const { data } = await api.put(`/api/posts/${postId}`, payload);
  return data;
};

export const deletePost = async (postId) => {
  const { data } = await api.delete(`/api/posts/${postId}`);
  return data;
};

export const addComment = async (postId, text) => {
  const { data } = await api.post(`/api/posts/${postId}`, { postId, text });
  return data;
};

export const deleteComment = async (postId, commentId) => {
  await api.delete(`/api/posts/${postId}/${commentId}`);
};

export const addReply = async (postId, commentId, text) => {
  const { data } = await api.post(`/api/posts/${postId}/response`, {
    commentid: commentId,
    text,
  });
  return data;
};

export const deleteReply = async (postId, replyId) => {
  await api.delete(`/api/posts/${postId}/response/${replyId}`);
};

export const addHeart = async (postId, heart = 1) => {
  const { data } = await api.post(`/api/posts/${postId}/${heart}`, {
    heart,
    postid: postId,
  });
  return data;
};

export const removeHeart = async (postId, heartId, heart = 1) => {
  await api.delete(`/api/posts/${postId}/${heart}/${heartId}`);
};