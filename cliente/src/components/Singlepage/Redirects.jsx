import React from "react";
import { FaSpotify, FaYoutube } from "react-icons/fa";
import podimo from "../../assets/podimoIcon.png";

const Redirects = ({ links }) => {
  return (
    <div className="box-icon">
      <div className="icon">
        <ul>
          {links?.spotify && (
            <li title="Escucha en Spotify">
              <a
                href={links?.spotify}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escucha en Spotify"
              >
                <FaSpotify className="icon" />
              </a>
            </li>
          )}
          {links?.youtobe && (
            <li title="Ve en YouTube">
              <a
                href={links?.youtobe}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ve en YouTube"
              >
                <FaYoutube className="icon" />
              </a>
            </li>
          )}
          {links?.podimo && (
            <li title="Escucha en Podimo">
              <a
                href={links?.podimo}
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
