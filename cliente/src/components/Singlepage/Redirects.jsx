import { FaSpotify, FaYoutube } from "react-icons/fa";
import podimo from "../../assets/podimoIcon.png";
import { safeParseLinks } from "../../lib/normalize.js";

const Redirects = ({ links }) => {
  const safeLinks = safeParseLinks(links);

  return (
    <div className="box-icon">
      <div className="icon">
        <ul>
          {safeLinks.spotify && (
            <li title="Escucha en Spotify">
              <a
                href={safeLinks.spotify}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escucha en Spotify"
              >
                <FaSpotify className="icon" />
              </a>
            </li>
          )}
          {safeLinks.youtobe && (
            <li title="Ve en YouTube">
              <a
                href={safeLinks.youtobe}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ve en YouTube"
              >
                <FaYoutube className="icon" />
              </a>
            </li>
          )}
          {safeLinks.podimo && (
            <li title="Escucha en Podimo">
              <a
                href={safeLinks.podimo}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escucha en Podimo"
              >
                <img src={podimo} alt="Podimo" className="icon icon-podimo" />
              </a>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default Redirects;
