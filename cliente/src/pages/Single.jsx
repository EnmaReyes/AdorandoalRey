import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Menu from "../components/Menu";
import Comment from "../components/Comments/Comment";
import { useAuth } from "../context/userContext.js";
import { usePost, usePosts } from "../context/postsContext.js";
import { sanitizeHtml, getApiErrorMessage } from "../lib/normalize.js";
import "./Single.scss";
import { toast } from "react-toastify";
import { toastpromise, notify } from "../components/toastConfig/toastconfigs.jsx";
import PostSkeleton from "../components/ui/PostSkeleton.jsx";
import Redirects from "../components/Singlepage/Redirects.jsx";
import SingleFooter from "../components/Singlepage/SingleFooter.jsx";

const Single = () => {
  const { id: postid } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { deletePost } = usePosts();
  const { post, status, error, isLoading, refetch } = usePost(postid);

  const [showCommentField, setShowCommentField] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // scroll del navbar
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleRetry = () => {
    refetch().catch(() => {});
  };

  // delete post
  const confirmDelete = () => {
    notify(async () => {
      if (isDeleting) return;

      setIsDeleting(true);

      try {
        await deletePost(postid);
        toast.success("Eliminado con Exito", toastpromise);
        navigate("/");
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, "No se pudo eliminar el artículo."),
          toastpromise,
        );
      } finally {
        setIsDeleting(false);
      }
    }, "¿Está seguro en eliminar el post?");
  };

  const toggleCommentField = () => {
    setShowCommentField((previous) => !previous);
  };

  if (isLoading) {
    return <PostSkeleton />;
  }

  if (status === "not_found" || (status === "error" && !post)) {
    return (
      <div className="single-contain">
        <div className="single-error">
          <h2>{status === "not_found" ? "Artículo no encontrado" : "Error"}</h2>
          <p>{error || "No se pudo cargar el artículo. Intenta nuevamente."}</p>
          <div className="single-error__actions">
            {status === "error" && (
              <button type="button" onClick={handleRetry}>
                Reintentar
              </button>
            )}
            <button type="button" onClick={() => navigate("/")}>
              Volver al inicio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="single-contain">
      <img
        className={`postImg ${scrolled ? "scroll" : ""}`}
        src={post.img}
        alt={post.title}
        loading="lazy"
      />
      <div className="single">
        <div className="content">
          <h1 className="titulo"> {post.title}</h1>
          <Redirects links={post.links} />
          <div className="box-parrafo">
            <article
              className="post-content"
              dangerouslySetInnerHTML={{
                __html: sanitizeHtml(post.desc),
              }}
            ></article>
          </div>
          <SingleFooter
            post={post}
            postid={postid}
            currentUser={currentUser}
            handleDelete={confirmDelete}
            toggleCommentField={toggleCommentField}
          />
          <Comment postId={postid} showCommentField={showCommentField} />
        </div>
        <aside className="menu">
          <Menu currentPostId={postid} />
        </aside>
      </div>
    </div>
  );
};

export default Single;
