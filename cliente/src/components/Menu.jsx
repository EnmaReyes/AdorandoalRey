import { useMemo } from "react";
import { Link } from "react-router-dom";
import "./Menu.scss";
import { usePosts } from "../context/postsContext.js";

const Menu = ({ currentPostId }) => {
  const { relatedPosts } = usePosts();

  const selectedPosts = useMemo(
    () => relatedPosts(currentPostId, 6),
    [relatedPosts, currentPostId],
  );

  return (
    <div className="menu">
      <h1>Temas Relacionados</h1>
      <div className="blogs">
        {selectedPosts.length === 0 ? (
          <p className="menu-empty">
            No hay temas relacionados disponibles.
          </p>
        ) : (
          selectedPosts.map((post) => (
            <div className="blog" key={post?.id}>
              <Link className="link" to={`/post/${post?.id}`}>
                <div className="post">
                  <img src={post?.img} alt={post?.title} loading="lazy" />
                  <h2 className="hiden">{post?.title}</h2>
                </div>
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Menu;
