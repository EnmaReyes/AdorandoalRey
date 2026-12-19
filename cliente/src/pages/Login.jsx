import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/userContext.js";
import logo from "../assets/logoblanco.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { getApiErrorMessage } from "../lib/normalize.js";
import "./Login.scss";

const Login = () => {
  const [inputs, setInputs] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [focus, setFocus] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const handlechange = (event) => {
    setInputs((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const hadleFocus = () => {
    setFocus(true);
  };

  const handleBlur = () => {
    setFocus(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prevShowPassword) => !prevShowPassword);
  };

  const handlesubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    setError(null);
    setIsSubmitting(true);

    try {
      await login(inputs);
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          "No se pudo iniciar sesión. Revisa tus datos.",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-contain">
      <div className="login-box">
        <div className={`left ${focus ? "reduced-width" : ""}`}>
          <img src={logo} alt="Logo" />
          <Link className="inicio" to="/">
            <button type="button">
              <FontAwesomeIcon icon={faArrowLeft} />
              <span> Inicio</span>
            </button>
          </Link>
        </div>
        <div className="rigth">
          <div className="info">
            <h1>Iniciar Sesión</h1>
            <form onSubmit={handlesubmit}>
              <input
                required
                type="text"
                placeholder="Usuario"
                name="username"
                onChange={handlechange}
                onFocus={hadleFocus}
                onBlur={handleBlur}
              />
              <input
                required
                type={showPassword ? "text" : "password"}
                placeholder="Contraseña"
                name="password"
                onChange={handlechange}
                onFocus={hadleFocus}
              />
              <a onClick={togglePasswordVisibility} className="show-hide">
                {showPassword ? (
                  <FontAwesomeIcon icon={faEye} />
                ) : (
                  <FontAwesomeIcon icon={faEyeSlash} />
                )}
              </a>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Ingresando..." : "Ingresar"}
              </button>
              {error && <p className="error">{error}</p>}
              <span>
                ¿No posees cuenta?{" "}
                <Link className="register" to="/register">
                  Registrate
                </Link>
              </span>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;