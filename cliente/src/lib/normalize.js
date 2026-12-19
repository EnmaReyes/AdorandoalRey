import DOMPurify from "dompurify";

const asString = (value) => (typeof value === "string" ? value : "");

export const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (value && Array.isArray(value.posts)) return value.posts;
  if (value && Array.isArray(value.data)) return value.data;
  return [];
};

export const safeParseLinks = (links) => {
  let parsed = links;

  if (typeof links === "string") {
    try {
      parsed = JSON.parse(links);
    } catch {
      parsed = {};
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { spotify: "", youtobe: "", podimo: "" };
  }

  return {
    spotify: asString(parsed.spotify),
    youtobe: asString(parsed.youtobe),
    podimo: asString(parsed.podimo),
  };
};

export const normalizeUser = (user) => {
  if (!user || typeof user !== "object") return null;

  const safeUser = { ...user };
  delete safeUser.password;

  return safeUser;
};

const normalizeReply = (reply) => {
  if (!reply || typeof reply !== "object") return null;

  return {
    ...reply,
    comments: asString(reply.comments),
    userComments: reply.userComments ?? null,
  };
};

const normalizeComment = (comment) => {
  if (!comment || typeof comment !== "object") return null;

  return {
    ...comment,
    comments: asString(comment.comments),
    commenter: comment.commenter ?? null,
    replies: toArray(comment.replies).map(normalizeReply).filter(Boolean),
  };
};

export const normalizePost = (post) => {
  if (!post || typeof post !== "object") return null;

  return {
    ...post,
    title: asString(post.title),
    desc: asString(post.desc),
    img: asString(post.img),
    links: safeParseLinks(post.links),
    hearts: toArray(post.hearts),
    comments: toArray(post.comments).map(normalizeComment).filter(Boolean),
    user: post.user ?? null,
  };
};

export const normalizePostList = (data) =>
  toArray(data).map(normalizePost).filter(Boolean);

export const getApiErrorMessage = (
  error,
  fallback = "Ocurrió un error. Intenta nuevamente.",
) => {
  if (!error) return fallback;

  const responseData = error.response?.data;

  if (typeof responseData === "string" && responseData.trim()) {
    return responseData.trim();
  }

  if (responseData && typeof responseData === "object") {
    const message = responseData.message || responseData.error;

    if (typeof message === "string" && message.trim()) {
      return message.trim();
    }
  }

  if (error.code === "ECONNABORTED") {
    return "La solicitud tardó demasiado. Intenta nuevamente.";
  }

  if (!error.response) {
    return "No se pudo conectar con el servidor. Revisa tu conexión.";
  }

  const status = error.response.status;

  if (status === 401) return "Tu sesión expiró. Inicia sesión nuevamente.";
  if (status === 403) return "No tienes permisos para realizar esta acción.";
  if (status === 404) return "El recurso solicitado no existe.";
  if (status >= 500) {
    return "El servidor tuvo un problema. Intenta nuevamente más tarde.";
  }

  return typeof error.message === "string" && error.message
    ? error.message
    : fallback;
};

export const sanitizeHtml = (html) => {
  const value = asString(html);
  if (!value) return "";

  return DOMPurify.sanitize(value, { USE_PROFILES: { html: true } });
};

export const stripHtml = (html) => {
  const value = asString(html);
  if (!value) return "";

  if (typeof document === "undefined") {
    return value
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const element = document.createElement("div");
  element.innerHTML = value;

  return (element.textContent || "").replace(/\s+/g, " ").trim();
};

export const getExcerpt = (html, maxLength = 500) =>
  stripHtml(html).slice(0, maxLength);