import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import logoblanco from "../assets/logoblanco.png";
import { useAuth } from "../context/userContext.js";
import Search from "../components/SearchBar/Search.jsx";
import "./NavBar.scss";
import DropDown from "./DropDownProfile/DropDown.jsx";
import Burguer from "./Burgericon/Burguer.jsx";

const PUBLIC_LINKS = [
  { to: "/", label: "Inicio" },
  { to: "/blogs", label: "Blogs" },
  { to: "/Aboutme", label: "Sobre mí" },
];

const AUTH_LINKS = [
  { to: "/login", label: "Iniciar sesión" },
  { to: "/register", label: "Registrate" },
];

const NavBar = () => {
  const { user: currentUser } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  // Handler universal para cerrar menú al navegar
  const handleNavClick = () => setMenuOpen(false);

  return (
    <div id="navbar">
      <div className="container-navbar">
        {/* Botón hamburguesa */}
        <div className="burguer">
          <Burguer
            clicked={menuOpen}
            handleClick={() => setMenuOpen(!menuOpen)}
          />
        </div>

        {/* Logo */}
        <div className="logo">
          <Link to="/" className="link">
            <img src={logoblanco} alt="logo" />
          </Link>
        </div>

        {/* Buscador */}
        <div className="search-bar">
          <Search />
        </div>

        {/* Links */}
        <div className={`links ${menuOpen ? "active" : ""}`}>
          {/* Link solo para admin */}
          {currentUser?.admin && (
            <Link className="link" to="/write" onClick={handleNavClick}>
              Escribir
            </Link>
          )}

          {/* Links públicos */}
          {PUBLIC_LINKS.map(({ to, label }) => (
            <Link key={to} className="link" to={to} onClick={handleNavClick}>
              {label}
            </Link>
          ))}

          {/* Si no hay usuario → login + registro */}
          {!currentUser &&
            AUTH_LINKS.map(({ to, label }) => (
              <Link key={to} className="link" to={to} onClick={handleNavClick}>
                {label}
              </Link>
            ))}
        </div>

        {/* Dropdown usuario */}
        {currentUser && (
          <div className="user-menu" ref={userMenuRef}>
            <button
              type="button"
              className="custom-select-navbar"
              onClick={() => setDropdownOpen((previous) => !previous)}
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
            >
              <span>{currentUser.username}</span>

              {currentUser.image && (
                <img className="imgUSer" src={currentUser.image} alt="user" />
              )}
            </button>

            {dropdownOpen && (
              <DropDown onNavigate={() => setDropdownOpen(false)} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NavBar;
