import { useEffect, useState } from "react";
import { FaImage, FaUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./EditUser.scss";
import gbEdit from "../assets/background/bg-editing.jfif";
import { useAuth } from "../context/userContext.js";
import { getCurrentUser } from "../api/users.js";
import { isCanceledError } from "../api/client.js";
import { UploadUserImg } from "../firebase/config.js";
import {
  notify,
  toastpromise,
} from "../components/toastConfig/toastconfigs.jsx";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "../lib/normalize.js";
import ButtonLoader from "../components/ui/ButtonLoader.jsx";
import StateMessage from "../components/ui/StateMessage.jsx";

const EMPTY_FORM = {
  username: "",
  email: "",
  name: "",
  lastName: "",
  image: "",
};

const EditUser = () => {
  const { updateUser } = useAuth();
  const navigate = useNavigate();
  const [userImg, setUserImg] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [originalValues, setOriginalValues] = useState(EMPTY_FORM);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  //! Obtener datos del usuario
  useEffect(() => {
    let active = true;

    const fetchData = async () => {
      setIsLoading(true);
      setLoadError(null);

      try {
        const currentUser = await getCurrentUser();
        if (!active) return;

        const values = {
          username: currentUser?.username ?? "",
          email: currentUser?.email ?? "",
          name: currentUser?.name ?? "",
          lastName: currentUser?.lastName ?? "",
          image: currentUser?.image ?? "",
        };

        setOriginalValues(values);
        setFormData(values);
      } catch (err) {
        if (!active || isCanceledError(err)) return;
        setLoadError(
          getApiErrorMessage(err, "No se pudo cargar tu perfil."),
        );
      } finally {
        if (active) setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // Vista previa de la nueva imagen con revocación de object URL
  useEffect(() => {
    if (!(userImg instanceof File)) {
      setPreviewUrl(null);
      return undefined;
    }

    const globalURL = window.URL || window.webkitURL;
    if (!globalURL?.createObjectURL) {
      setPreviewUrl(null);
      return undefined;
    }

    const objectUrl = globalURL.createObjectURL(userImg);
    setPreviewUrl(objectUrl);

    return () => {
      globalURL.revokeObjectURL(objectUrl);
    };
  }, [userImg]);

  //* Manejar selección de imagen
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    setUserImg(selectedFile instanceof File ? selectedFile : null);
  };

  //* Restaurar valores originales
  const handleDelete = () => {
    setUserImg(null);
    setFormData({ ...originalValues });
  };

  //* Manejar la actualización de datos del usuario
  const handleClick = async () => {
    if (isSubmitting) return;

    try {
      setIsSubmitting(true);
      let imgUrl = formData.image;

      if (userImg instanceof File) {
        imgUrl = await UploadUserImg(userImg);
      }

      const result = await updateUser({
        image: imgUrl,
        email: formData.email,
        name: formData.name,
        lastName: formData.lastName,
      });

      toast.success(result?.message || "Cambios exitosos", toastpromise);
      navigate("/");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Error al actualizar los datos"),
        toastpromise,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="contenedor">
        <div className="edit-state">
          <p>Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="contenedor">
        <div className="edit-state">
          <StateMessage
            title="No pudimos cargar tu perfil"
            message={loadError}
            onRetry={() => setReloadKey((previous) => previous + 1)}
          />
        </div>
      </div>
    );
  }

  const imageSrc = previewUrl || formData.image;

  return (
    <div className="contenedor">
      <img className="gbEdit" src={gbEdit} alt="" />
      <div className="edit-box">
        <div className="caja-left">
          <div className="photo">
            <div className="preview-change">
              <input
                style={{ display: "none" }}
                type="file"
                id="file"
                onChange={handleFileChange}
              />
              <label className="submit" htmlFor="file">
                <FaImage className="icon" />
              </label>
            </div>

            {/* Mostrar la imagen seleccionada o la imagen original */}
            {imageSrc ? (
              <div className="preview-img">
                <img src={imageSrc} alt="User" />
              </div>
            ) : (
              <div className="preview-undifined">
                <FaUser className="icon" />
              </div>
            )}

            <h1>{formData.username}</h1>
          </div>

          <div className="info-box">
            <h1>{formData.name}</h1>
            <h1>{formData.lastName}</h1>
            <h1>{formData.email}</h1>
          </div>
        </div>

        <div className="caja-rigth">
          <div className="form-box">
            <div className="formulario">
              <div className="input-group">
                <input
                  type="text"
                  id="username"
                  name="username"
                  className="input-group__input"
                  value={formData.username}
                  readOnly
                />
                <label htmlFor="username" className="input-group__label">
                  Usuario
                </label>
              </div>
              <div className="input-group">
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  className="input-group__input"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      name: e.target.value,
                    }))
                  }
                />
                <label htmlFor="nombre" className="input-group__label">
                  Nombre
                </label>
              </div>
              <div className="input-group">
                <input
                  type="text"
                  id="apellido"
                  name="apellido"
                  className="input-group__input"
                  required
                  value={formData.lastName}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      lastName: e.target.value,
                    }))
                  }
                />
                <label htmlFor="apellido" className="input-group__label">
                  Apellido
                </label>
              </div>
              <div className="input-group">
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="input-group__input"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prevData) => ({
                      ...prevData,
                      email: e.target.value,
                    }))
                  }
                />
                <label htmlFor="email" className="input-group__label">
                  Email
                </label>
              </div>
            </div>
          </div>

          <div className="buttons">
            <button
              type="button"
              className="upload"
              disabled={isSubmitting}
              onClick={() => {
                if (isSubmitting) return;
                notify(handleClick, "¿Está seguro en actualizar sus datos?");
              }}
            >
              {isSubmitting ? <ButtonLoader /> : "Actualizar"}
            </button>
            <button
              type="button"
              className="delete"
              disabled={isSubmitting}
              onClick={handleDelete}
            >
              Reiniciar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditUser;
