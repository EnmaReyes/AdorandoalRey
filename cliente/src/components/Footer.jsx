import logo2 from "../assets/logoblanco.png";
import "./Footer.scss";
import podimoIcon from "../assets/podimoIcon.png";

const SOCIAL_LINKS = [
  {
    href: "https://www.facebook.com/Adorandoalrey365/",
    label: "Facebook",
    icon: "fab fa-facebook-f icon",
  },
  {
    href: "https://www.youtube.com/@adorandoalreyconyasmira1736",
    label: "YouTube",
    icon: "fab fa-youtube icon",
  },
  {
    href: "https://www.instagram.com/adorandoal_rey/",
    label: "Instagram",
    icon: "fab fa-instagram icon",
  },
  {
    href: "https://open.spotify.com/show/27rB0iFIKYLERvJYfCCRc3",
    label: "Spotify",
    icon: "fab fa-spotify icon",
  },
];

const Footer = () => {
  return (
    <footer>
      <div className="grupo1">
        <div className="box">
          <img src={logo2} alt="logo2" />
        </div>

        <div className="box2">
          <h2>SIGUENOS</h2>
          <div className="icon">
            <ul>
              {SOCIAL_LINKS.map(({ href, label, icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                  >
                    <i className={icon}></i>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="https://podimo.es/adorandoalreyconyasmira"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Podimo"
                  title="Podimo"
                >
                  <img
                    src={podimoIcon}
                    alt="Podimo"
                    className="icon icon-podimo"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="grupo2">
          <small>
            {" "}
            © 2023 <b>Adorando al rey</b>- Todos Los Derechos Reservados.
          </small>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
