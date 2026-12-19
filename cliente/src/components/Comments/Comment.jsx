import { useState } from "react";
import { useAuth } from "../../context/userContext.js";
import { Link } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPaperPlane,
  faReply,
  faTrash,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { parseISO, formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import Responses from "./Responses.jsx";
import "./Comment.scss";
import { toast } from "react-toastify";
import { toastComments } from "../toastConfig/toastconfigs.jsx";
import { usePosts } from "../../context/postsContext.js";
import { getApiErrorMessage } from "../../lib/normalize.js";
import CommentsSkeleton from "../ui/CommentsSkeleton.jsx";

const Comment = ({ postId, showCommentField }) => {
  const { user: currentUser } = useAuth();
  const {
    postsById,
    posts,
    postStatus,
    addComment,
    deleteComment,
    deleteReply,
  } = usePosts();
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openViewRes, setOpenViewRes] = useState(false);
  const [selectedCommentId, setSelectedCommentId] = useState(null);

  const post = postsById[postId] ?? posts.find((item) => item.id === postId);
  const comments = post?.comments ?? [];
  const isLoadingComments =
    comments.length === 0 &&
    ["idle", "loading"].includes(postStatus[postId] ?? "idle");

  //! post comments \\
  const submitComment = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await addComment(postId, commentText);
      toast.success("Enviado Correctamente", toastComments);
      setCommentText("");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "No se pudo enviar el comentario."),
        toastComments,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  //! delete comments\\
  const handleDelete = async (commentId) => {
    try {
      await deleteComment(postId, commentId);
      toast.success("Eliminado con Exito", toastComments);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "No se pudo eliminar el comentario."),
        toastComments,
      );
    }
  };

  //! delete repley\\
  const handleRepleyDelete = async (replyID) => {
    try {
      await deleteReply(postId, replyID);
      toast.success("Eliminado con Exito", toastComments);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "No se pudo eliminar la respuesta."),
        toastComments,
      );
    }
  };

  const handleOpenRes = (commentId) => {
    setOpenViewRes(commentId === selectedCommentId ? !openViewRes : true);
    setSelectedCommentId(commentId);
  };

  return (
    <div>
      {showCommentField && (
        <div className="commentContainer">
          {isLoadingComments && <CommentsSkeleton />}

          {!isLoadingComments && comments.length === 0 && (
            <p className="comment-empty">
              Todavía no hay comentarios. ¡Sé el primero en participar!
            </p>
          )}

          {comments.map((comment) => (
            <div key={comment?.id}>
              <div className="commentsbox">
                <div className="user">
                  {comment.commenter?.image ? (
                    <img
                      src={comment?.commenter?.image}
                      alt={comment?.commenter.username}
                    />
                  ) : (
                    <FontAwesomeIcon className="nonimg" icon={faUser} />
                  )}
                </div>
                <div className="box">
                  <div className="data-box">
                    <p className="name">{comment.commenter?.username}</p>
                    <p className="estado">
                      {comment.updatedAt &&
                        formatDistanceToNow(parseISO(comment.updatedAt), {
                          addSuffix: true,
                          locale: es,
                        })}
                    </p>
                  </div>
                  <div className="comments">
                    <p>{comment.comments}</p>
                    <div className="editIcon">
                      <span
                        className="responder"
                        onClick={() => handleOpenRes(comment.id)}
                      >
                        Responder
                        <FontAwesomeIcon
                          className="faReply"
                          icon={faReply}
                          flip="horizontal"
                        />
                      </span>
                      {currentUser?.admin === true ||
                      currentUser?.username === comment.commenter?.username ? (
                        <p onClick={() => handleDelete(comment.id)}>
                          <FontAwesomeIcon icon={faTrash} />
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>

              {openViewRes &&
                comment.id === selectedCommentId &&
                (comment.replies || []).map((reply) => (
                  <div key={reply.id}>
                    <div className="replies">
                      <div className="user-replies">
                        {reply.userComments?.image ? (
                          <img
                            src={reply.userComments?.image}
                            alt={reply.userComments?.username}
                          />
                        ) : (
                          <FontAwesomeIcon
                            className="icon-replies"
                            icon={faUser}
                          />
                        )}
                      </div>
                      <div className="box-replies">
                        <div className="name-replies">
                          <p>{reply.userComments?.username}</p>
                          <p>
                            {reply.updatedAt &&
                              formatDistanceToNow(parseISO(reply.updatedAt), {
                                addSuffix: true,
                                locale: es,
                              })}
                          </p>
                        </div>
                        <div className="comments-replies">
                          <p>{reply?.comments}</p>
                          {currentUser?.admin === true ||
                          currentUser?.username ===
                            reply.userComments?.username ? (
                            <div className="editIcon-replies">
                              <p onClick={() => handleRepleyDelete(reply.id)}>
                                <FontAwesomeIcon icon={faTrash} />
                              </p>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              {openViewRes && comment.id === selectedCommentId && (
                <div className="resposes">
                  <Responses
                    postId={postId}
                    selectedCommentId={selectedCommentId}
                  />
                </div>
              )}
            </div>
          ))}

          {currentUser ? (
            <div className="input">
              <textarea
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Escribir..."
                value={commentText}
              />
              <div className="barra-inferior">
                <button
                  type="button"
                  onClick={submitComment}
                  disabled={!commentText.trim() || isSubmitting}
                  className={
                    commentText.trim() && !isSubmitting ? "button" : "disabled"
                  }
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
                </button>
              </div>
            </div>
          ) : (
            <div className="login">
              <span>Para comentar debes</span>
              <Link to="/login" className="link">
                <b>Iniciar sesión</b>
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Comment;
