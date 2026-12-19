import React, { useContext, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Menu from "../components/Menu";
import Comment from "../components/Comments/Comment";
import {
  notify,
  notifytologin,
} from "../components/toastConfig/toastconfigs.jsx";
import { AuthContext } from "../context/authContext";
import axios from "axios";
import "./Single.scss";
import { toast } from "react-toastify";
import { toastComments } from "../components/toastConfig/toastconfigs";
import { Loading } from "../components/Loading/Loading.jsx";
import { API_URL } from "../config.js";
import Redirects from "../components/Singlepage/Redirects.jsx";
import SingleFooter from "../components/Singlepage/SingleFooter.jsx";

const URL = API_URL;

const Single = () => {
  const [post, setPost] = useState(null);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const postid = location.pathname.split("/")[2];

  const { currentUser } = useContext(AuthContext);
  const [showCommentField, setShowCommentField] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // scroll del navbar
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await axios.get(`${URL}/api/posts/${postid}`);
        setPost(res.data);
        window.scrollTo(0, 0);
      } catch (err) {
        console.error("Error al obtener el post:", err);
        setError("No se pudo cargar el artículo. Intenta nuevamente.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [postid]);

  // delete post
  const handleDelete = async () => {
    try {
      await axios.delete(`${URL}/api/posts/${postid}`, {
        withCredentials: true,
      });
      toast.success("Eliminado con Exito", toastComments);
      navigate("/");
    } catch (error) {
      console.error("Error al eliminar el post:", error);
    }
  };

  // Comentarios
  const toggleCommentField = () => {
    setShowCommentField(!showCommentField);
  };

  const getText = (html) => {
    if (!html) return "";
    const tempElement = document.createElement("div");
    tempElement.innerHTML = html;
    return tempElement.innerHTML;
  };

  const links = post
    ? typeof post.links === "string"
      ? JSON.parse(post.links)
      : post.links
    : null;

  if (error) {
    return (
      <div className="single-error">
        <h2>Error</h2> <p> {error}</p>
        <button onClick={() => navigate("/")}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="single-contain">
      {isLoading && (
        <div className="loading">
          <Loading />
        </div>
      )}
      {post && (
        <img
          className={`postImg ${scrolled ? "scroll" : ""}`}
          src={post?.img}
          alt={post?.title}
          loading="lazy"
        />
      )}
      <div className="single">
        <div className="content">
          <h1 className="titulo"> {post?.title}</h1> <Redirects links={links} />
          {post && (
            <div className="box-parrafo">
              <article
                className="post-content"
                dangerouslySetInnerHTML={{
                  __html: getText(post.desc),
                }}
              ></article>
            </div>
          )}
          <SingleFooter
            post={post}
            postid={postid}
            currentUser={currentUser}
            handleDelete={handleDelete}
            toggleCommentField={toggleCommentField}
            showCommentField={showCommentField}
          />
          <Comment
            setShowCommentField={setShowCommentField}
            showCommentField={showCommentField}
          />
        </div>
        {post && (
          <aside className="menu">
            <Menu />
          </aside>
        )}
      </div>
    </div>
  );
};

export default Single;
