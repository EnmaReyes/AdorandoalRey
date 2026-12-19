import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import "./Search.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSearch,
  faTimes,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { usePostSearch } from "../../hooks/usePostSearch.js";
import SearchResults from "./SearchResults.jsx";

const Search = () => {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const inputRef = useRef(null);
  const { pathname } = useLocation();

  const { results, isLoading, error, isValidQuery } = usePostSearch(input);

  // Mantener visibles los resultados mientras la consulta sea válida
  useEffect(() => {
    setShowResults(isValidQuery);
  }, [isValidQuery]);

  // Toggle search input en mobile
  const toggleSearch = () => {
    const nextOpen = !open;
    setOpen(nextOpen);

    if (nextOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setShowResults(false);
    }
  };

  // Limpiar búsqueda
  const clearSearch = () => {
    setInput("");
    setShowResults(false);
    inputRef.current?.focus();
  };

  // Cerrar búsqueda y resultados al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".search-container")) {
        setOpen(false);
        setShowResults(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // Cerrar resultados al navegar
  useEffect(() => {
    setShowResults(false);
    setOpen(false);
    setInput("");
  }, [pathname]);

  const handleResultSelect = () => {
    setShowResults(false);
    setOpen(false);
  };

  return (
    <div className="search-container">
      <div className={`input-wrapper ${open ? "active" : ""}`}>
        <button
          type="button"
          className="search-btn"
          onMouseDown={(event) => event.preventDefault()}
          onClick={toggleSearch}
          title="Buscar"
          aria-label="Buscar"
        >
          <FontAwesomeIcon icon={faSearch} className="search-icon" />
        </button>
        <input
          ref={inputRef}
          className={`search-input ${open ? "open" : ""}`}
          placeholder="Buscar artículos..."
          type="text"
          value={input}
          onFocus={() => {
            if (input.trim().length >= 2) setShowResults(true);
          }}
          onChange={(event) => setInput(event.target.value)}
          aria-label="Campo de búsqueda"
        />
        {input && (
          <button
            type="button"
            className="clear-btn"
            onClick={clearSearch}
            onMouseDown={(event) => event.preventDefault()}
            title="Limpiar búsqueda"
            aria-label="Limpiar búsqueda"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        )}
        {isLoading && (
          <div className="loading-spinner">
            <FontAwesomeIcon icon={faSpinner} spin />
          </div>
        )}
      </div>
      {input && (
        <div className="search-hint">
          {isLoading
            ? "Buscando..."
            : input.trim().length < 2
              ? "Escribe al menos 2 caracteres"
              : ""}
        </div>
      )}
      <SearchResults
        searchResult={results}
        isLoading={isLoading}
        error={error}
        isValidQuery={isValidQuery}
        visible={showResults}
        onSelect={handleResultSelect}
      />
    </div>
  );
};

export default Search;
