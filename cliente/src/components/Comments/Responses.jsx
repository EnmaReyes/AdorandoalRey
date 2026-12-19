import { useState } from "react";
import "./Responses.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPaperPlane } from "@fortawesome/free-solid-svg-icons";
import { toastComments } from "../toastConfig/toastconfigs.jsx";
import { toast } from "react-toastify";
import { usePosts } from "../../context/postsContext.js";
import { getApiErrorMessage } from "../../lib/normalize.js";

const Responses = ({ postId, selectedCommentId }) => {
  const { addReply } = usePosts();
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitReplies = async (e) => {
    e.preventDefault();

    if (!commentText.trim() || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await addReply(postId, selectedCommentId, commentText);
      toast.success("Enviado Correctamente", toastComments);
      setCommentText("");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "No se pudo enviar la respuesta."),
        toastComments,
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div>
        <div className="input-replies">
          <textarea
            className="textarea"
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Escribir..."
            value={commentText}
          />
          <div className="barra-inferior-replies">
            <button
              type="button"
              onClick={submitReplies}
              disabled={!commentText.trim() || isSubmitting}
              className={
                commentText.trim() && !isSubmitting
                  ? "button-replies"
                  : "disabled"
              }
            >
              <FontAwesomeIcon icon={faPaperPlane} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Responses;
