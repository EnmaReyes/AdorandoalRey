import { useState } from "react";
import { LuTrash } from "react-icons/lu";
import { TbEdit } from "react-icons/tb";
import { FaShare, FaComment } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { formatDistanceToNow, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import Likes from "../Likes/Likes.jsx";
import Share from "../Share.jsx";
import { notifytologin } from "../toastConfig/toastconfigs.jsx";

const SingleFooter = ({
  post,
  postid,
  currentUser,
  handleDelete,
  toggleCommentField,
}) => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <div>
      {post && (
        <div className="barra-contain">
          <div className="barra-data">
            <div className="user">
              {post?.user?.image && (
                <img
                  className="imgUser"
                  src={post.user?.image}
                  alt={post?.user.username}
                />
              )}
              <div className="info">
                <span className="name"> {post.user?.username}</span>
                <time className="date-info">
                  {post.date &&
                    formatDistanceToNow(parseISO(post.date), {
                      addSuffix: true,
                      locale: es,
                    })}
                </time>
              </div>
              {currentUser?.admin === true && (
                <div className="edit">
                  <Link className="link" to={`/write?edit=2`} state={post}>
                    <button
                      className="editar"
                      title="Editar post"
                      aria-label="Editar post"
                    >
                      <TbEdit />
                    </button>
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="delete"
                    title="Eliminar post"
                    aria-label="Eliminar post"
                  >
                    <LuTrash />
                  </button>
                </div>
              )}
            </div>
            <div className="social-icon">
              <div className="icons">
                <ul>
                  <li
                    onClick={() =>
                      !currentUser &&
                      notifytologin(
                        navigate,
                        "Inicia sesión para apoyarnos con tu corazón",
                      )
                    }
                    title="Me gusta"
                  >
                    <Likes postid={postid} currentUser={currentUser} />
                  </li>
                  <li onClick={toggleCommentField} title="Comentar">
                    <button className="social-btn" aria-label="Comentar">
                      <FaComment />
                    </button>
                  </li>
                  <li title="Compartir">
                    <button
                      className="social-btn"
                      aria-label="Compartir"
                      onClick={() => setOpen(!open)}
                    >
                      <FaShare />
                    </button>
                    {open && <Share post={post} />}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SingleFooter;
