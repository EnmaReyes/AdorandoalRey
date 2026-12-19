import "./DropDown.scss";
import { useAuth } from "../../context/userContext.js";
import { notify } from "../toastConfig/toastconfigs";
import { useNavigate } from "react-router-dom";

const DropDown = ({ onNavigate }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const goToEdit = () => {
    onNavigate?.();
    navigate("/edit");
  };

  const handleLogout = async () => {
    onNavigate?.();
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="list-container" role="menu">
      <ul className="ul-container">
        <li role="menuitem" onClick={goToEdit}>
          Editar
        </li>
        <li
          role="menuitem"
          onClick={() => notify(handleLogout, "¿Está seguro en salir?")}
        >
          Salir
        </li>
      </ul>
    </div>
  );
};

export default DropDown;
