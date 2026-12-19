import "./SearchResults.scss";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { getExcerpt } from "../../lib/normalize.js";

const SearchResults = ({
  searchResult = [],
  isLoading = false,
  error = null,
  isValidQuery = false,
  visible = false,
  onSelect,
}) => {
  if (!visible || !isValidQuery) {
    return null;
  }

  if (error) {
    return (
      <div
        className="search-results-container"
        role="alert"
        aria-label="Resultados de búsqueda"
      >
        <div className="empty-state">
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        className="search-results-container"
        role="region"
        aria-label="Resultados de búsqueda"
      >
        <div className="empty-state">
          <p>Buscando artículos...</p>
        </div>
      </div>
    );
  }

  if (searchResult.length === 0) {
    return (
      <div
        className="search-results-container"
        role="region"
        aria-label="Resultados de búsqueda"
      >
        <div className="empty-state">
          <p>No se encontraron resultados.</p>
        </div>
      </div>
    );
  }

  // Limitar a 8 resultados
  const displayResults = searchResult.slice(0, 8);
  const hasMore = searchResult.length > 8;

  return (
    <div
      className="search-results-container"
      role="region"
      aria-label="Resultados de búsqueda"
    >
      <div className="results-header">
        <span className="result-count">
          {searchResult.length}{" "}
          {searchResult.length === 1 ? "resultado" : "resultados"}
        </span>
      </div>

      <div className="results-list">
        {displayResults.map((result, index) => (
          <Link
            key={result.id}
            className="result-item"
            to={`/post/${result.id}`}
            style={{ "--delay": `${index * 0.05}s` }}
            onClick={onSelect}
          >
            <div className="result-content">
              <div className="result-info">
                <h3 className="result-title">{result.title}</h3>
                <p className="result-excerpt">
                  {result.excerpt || getExcerpt(result.desc, 140)}
                </p>
                {result.date && (
                  <div className="result-meta">
                    <time>
                      {new Date(result.date).toLocaleDateString("es-ES")}
                    </time>
                  </div>
                )}
              </div>
              <div className="result-arrow">
                <FontAwesomeIcon icon={faArrowRight} />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {hasMore && (
        <div className="results-footer">
          <p className="more-results">
            Ver los {searchResult.length - 8} resultados restantes
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchResults;
