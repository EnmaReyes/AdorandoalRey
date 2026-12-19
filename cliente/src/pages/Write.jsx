import { useEffect, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { useNavigate, useLocation } from "react-router-dom";
import "./Write.scss";
import { UploadImg } from "../firebase/config.js";
import { toast } from "react-toastify";
import {
  notify,
  toastpromise,
} from "../components/toastConfig/toastconfigs.jsx";
import inicio from "../assets/logoblanco.png";
import podimo from "../assets/podimoIcon.png";
import { FaPlus, FaImage, FaSpotify, FaYoutube } from "react-icons/fa";
import ButtonLoader from "../components/ui/ButtonLoader.jsx";
import { usePosts } from "../context/postsContext.js";
import { safeParseLinks, getApiErrorMessage } from "../lib/normalize.js";

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    [{ color: [] }, { background: [] }],
    ["bold", "italic", "underline"],
    [{ align: [] }],
    ["link", "image", "video"],
    ["clean"],
  ],
};

const Write = () => {
  const navigate = useNavigate();
  const state = useLocation().state;
  const { createPost, updatePost } = usePosts();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState(state?.title || "");
  const [description, setDescription] = useState(state?.desc || "");
  const [fileImg, setFileImg] = useState(state?.img || "");
  const [previewUrl, setPreviewUrl] = useState(null); // <- Vista previa segura
  const [date, setDate] = useState(state?.date || "");
  const [socialLinks, setSocialLinks] = useState(() =>
    safeParseLinks(state?.links),
  );

  const updateSocial = (key, value) =>
    setSocialLinks((prev) => ({ ...prev, [key]: value }));

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (selected instanceof File) {
      setFileImg(selected);
    } else {
      setFileImg(null);
    }
  };

  // ---- MANEJO SEGURO DE VISTA PREVIA ----
  useEffect(() => {
    if (!fileImg) {
      setPreviewUrl(null);
      return undefined;
    }

    if (!(fileImg instanceof File)) {
      setPreviewUrl(fileImg); // URL o string previa (editar post)
      return undefined;
    }

    const globalURL = window.URL || window.webkitURL;
    if (!globalURL?.createObjectURL) {
      setPreviewUrl(null);
      return undefined;
    }

    const objectUrl = globalURL.createObjectURL(fileImg);
    setPreviewUrl(objectUrl);

    return () => {
      globalURL.revokeObjectURL(objectUrl);
    };
  }, [fileImg]);

  // ---- PUBLICAR O ACTUALIZAR ----
  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!title.trim() || !description.trim() || !date) {
      toast.error("Falta información para subir el Blog!!!", toastpromise);
      return;
    }

    setIsSubmitting(true);

    try {
      const imgUrl =
        fileImg instanceof File ? await UploadImg(fileImg) : fileImg;

      const postData = {
        title: title.trim(),
        desc: description,
        img: imgUrl,
        links: safeParseLinks(socialLinks),
        date,
      };

      if (state?.id) {
        await updatePost(state.id, postData);
      } else {
        await createPost(postData);
      }

      toast.success(`${postData.title} subido exitosamente`, toastpromise);
      navigate("/");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Error al subir el Blog"),
        toastpromise,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="write">
      <div className="inicio-bg">
        <img className="inicio-img" src={inicio} alt="Logo" />
      </div>

      <div className="content">
        <div className="content-data">
          {/* Imagen */}
          <div className="img-loader">
            {previewUrl && (
              <img className="img-blog" src={previewUrl} alt="Blog" />
            )}

            <div className="add-img">
              <input
                id="file"
                type="file"
                style={{ display: "none" }}
                onChange={handleFileChange}
              />

              <label htmlFor="file" className="file">
                <span className="add-image">
                  <FaImage />
                </span>
                <span className="add-buton">
                  <FaPlus />
                </span>
              </label>
            </div>
          </div>

          {/* Título */}
          <input
            className="titulacion"
            type="text"
            placeholder="Titulo"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          {/* Editor */}
          <div className="editorContainer">
            <ReactQuill
              className="editor"
              theme="snow"
              value={description}
              onChange={setDescription}
              modules={QUILL_MODULES}
            />
          </div>

          {/* Redes y Fecha */}
          <div className="menu-write">
            <div className="item-write">
              <div className="spotify">
                <FaSpotify size="2x" />
                <input
                  type="text"
                  placeholder="https://spotify.com"
                  value={socialLinks.spotify}
                  onChange={(e) => updateSocial("spotify", e.target.value)}
                />
              </div>

              <div className="youtobe">
                <FaYoutube size="2x" />
                <input
                  type="text"
                  placeholder="https://youtube.com"
                  value={socialLinks.youtobe}
                  onChange={(e) => updateSocial("youtobe", e.target.value)}
                />
              </div>

              <div className="podimo">
                <img src={podimo} alt="podimo" className="podimo-icon-img" />
                <input
                  type="text"
                  placeholder="https://podimo.com"
                  value={socialLinks.podimo}
                  onChange={(e) => updateSocial("podimo", e.target.value)}
                />
              </div>

              <div className="date">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </div>

            {/* Botón publicar */}
            <div className="publicar-btn">
              <button
                type="button"
                className="btn-publish"
                disabled={isSubmitting}
                onClick={() => {
                  if (isSubmitting) return;
                  notify(handleSubmit, "¿Está seguro en subir el post?");
                }}
              >
                {isSubmitting ? <ButtonLoader /> : "Publicar"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Write;
