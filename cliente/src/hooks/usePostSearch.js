import { useEffect, useRef, useState } from "react";
import { searchPosts } from "../api/posts.js";
import { isCanceledError } from "../api/client.js";
import { getApiErrorMessage } from "../lib/normalize.js";

const DEFAULT_DEBOUNCE_MS = 400;
const DEFAULT_MIN_LENGTH = 2;

export const usePostSearch = (
  query,
  { debounceMs = DEFAULT_DEBOUNCE_MS, minLength = DEFAULT_MIN_LENGTH } = {},
) => {
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const requestIdRef = useRef(0);

  const trimmedQuery = typeof query === "string" ? query.trim() : "";
  const isValidQuery = trimmedQuery.length >= minLength;

  useEffect(() => {
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;

    if (!isValidQuery) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      return undefined;
    }

    setIsLoading(true);
    setError(null);

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await searchPosts(trimmedQuery, {
          signal: controller.signal,
        });

        if (requestId !== requestIdRef.current || controller.signal.aborted) {
          return;
        }

        setResults(data);
        setIsLoading(false);
      } catch (err) {
        if (
          isCanceledError(err) ||
          requestId !== requestIdRef.current ||
          controller.signal.aborted
        ) {
          return;
        }

        setResults([]);
        setError(getApiErrorMessage(err));
        setIsLoading(false);
      }
    }, debounceMs);

    return () => {
      clearTimeout(timer);
      controller.abort();
      requestIdRef.current += 1;
    };
  }, [trimmedQuery, isValidQuery, debounceMs]);

  return {
    results,
    isLoading,
    error,
    isValidQuery,
    query: trimmedQuery,
  };
};
