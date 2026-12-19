import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/userContext.js";
import "./Register.scss";
import logo from "../assets/logoblanco.png";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import { getApiErrorMessage } from "../lib/normalize.js";

const Register = () => {
  const [inputs, setInputs] = useState({
    email: "",
    username: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [focus, setFocus] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const hadleFocus = () => {
    setFocus(true);
  };

  const handleBlur = () => {
    setFocus(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prevShowPassword) => !prevShowPassword);
  };

  const handlechange = (event) => {
    setInputs((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handlesubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) return;

    if (!inputs.email || !inputs.password || !inputs.username) {
      setError("Complete todos los campos.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputs.email)) {
      setError("Ingrese un correo válido.");
      return;
    }

    if (inputs.password.length < 6) {
      setError("Incluir al menos 6 caracteres en la Contraseña.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await register(inputs);
      navigate("/login");
    } catch (err) {
      setError(
        getApiErrorMessage(err, "No se pudo completar el registro."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="register-contain">
      <div className="registro-box">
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
          <div className="info-register">
            <h1>Registrarse</h1>
            <form onSubmit={handlesubmit}>
              <input
                required
                type="email"
                placeholder="Email"
                name="email"
                onChange={handlechange}
                onFocus={hadleFocus}
                onBlur={handleBlur}
              />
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
                {isSubmitting ? "Registrando..." : "Registrar"}
              </button>
              {error && <p className="error">{error}</p>}
              <span>
                ¿Posees cuenta? <Link to="/login">Iniciar Sesión</Link>
              </span>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;