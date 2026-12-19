import { useState } from "react";
import { FaHeart } from "react-icons/fa";
import { toast } from "react-toastify";
import "./Likes.scss";
import { usePosts } from "../../context/postsContext.js";
import { getApiErrorMessage } from "../../lib/normalize.js";
import { toastComments } from "../toastConfig/toastconfigs.jsx";

const Likes = ({ postid, currentUser }) => {
  const { postsById, posts, toggleLike } = usePosts();
  const [isProcessingHeart, setIsProcessingHeart] = useState(false);

  const post = postsById[postid] ?? posts.find((item) => item.id === postid);
  const hearts = post?.hearts ?? [];
  const liked = hearts.some(
    (heart) => heart.userHearts?.id === currentUser?.id,
  );
  const countHearts = hearts.length;

  const handleHeart = async () => {
    if (!currentUser || isProcessingHeart) return;

    try {
      setIsProcessingHeart(true);
      await toggleLike(postid);
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "No se pudo actualizar el me gusta."),
        toastComments,
      );
    } finally {
      setIsProcessingHeart(false);
    }
  };

  return (
    <div className="likes">
      {countHearts >= 1 && (
        <span className="counter" aria-label={`${countHearts} me gusta`}>
          <span className="count">{countHearts}</span>
        </span>
      )}
      <button
        type="button"
        className="like-button"
        onClick={handleHeart}
        disabled={isProcessingHeart}
        aria-pressed={liked}
        aria-label={liked ? "Quitar me gusta" : "Me gusta"}
      >
        <FaHeart className={liked ? "heart" : "icon-chat"} />
      </button>
    </div>
  );
};

export default Likes;
