import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import ReactPaginate from "react-paginate";
import "./Blogs.scss";
import img from "../assets/background/006.png";
import { usePosts } from "../context/postsContext.js";
import { getExcerpt } from "../lib/normalize.js";
import CardSkeleton from "../components/ui/CardSkeleton.jsx";
import StateMessage from "../components/ui/StateMessage.jsx";

const POSTS_PER_PAGE = 12;
const SKELETON_CARDS = Array.from({ length: 6 });

const Blogs = () => {
  const { postsByDate, status, error, fetchPosts } = usePosts();
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    fetchPosts().catch(() => {});
  }, [fetchPosts]);

  useEffect(() => {
    setCurrentPage(0);
  }, [postsByDate]);

  const indexLastPost = (currentPage + 1) * POSTS_PER_PAGE;
  const indexFirstPost = indexLastPost - POSTS_PER_PAGE;
  const currentPosts = postsByDate.slice(indexFirstPost, indexLastPost);

  const handlePageClick = (data) => {
    setCurrentPage(data.selected);
  };

  const handleRetry = () => {
    fetchPosts({ force: true }).catch(() => {});
  };

  const isEmpty = postsByDate.length === 0;
  const isInitialLoading =
    isEmpty && (status === "idle" || status === "loading");

  return (
    <div className="blogs">
      <div className="img-inicio">
        <img src={img} alt="" />
      </div>
      <div className="blogs-container">
        <h1>Blogs</h1>

        {isInitialLoading && (
          <div className="blogs-box blogs-box--skeleton">
            {SKELETON_CARDS.map((_, index) => (
              <CardSkeleton key={index} />
            ))}
          </div>
        )}

        {!isInitialLoading && isEmpty && status === "error" && (
          <StateMessage
            title="No pudimos cargar los blogs"
            message={error}
            onRetry={handleRetry}
          />
        )}

        {!isInitialLoading && isEmpty && status === "success" && (
          <StateMessage
            title="Todavía no hay blogs"
            message="Cuando publiquemos nuevos artículos aparecerán aquí."
          />
        )}

        {!isEmpty && (
          <>
            <div className="blogs-box">
              {currentPosts.map((post) => (
                <div className="blog" key={post.id}>
                  <div className="img-blog">
                    <Link className="link" to={`/post/${post.id}`}>
                      <img src={post.img} alt={post.title} loading="lazy" />
                    </Link>
                  </div>
                  <div className="blog-info">
                    <h2 className="blog-titulo">{post.title}</h2>
                    <p className="parrafo">{getExcerpt(post.desc)}</p>
                  </div>
                </div>
              ))}
            </div>

            {postsByDate.length > POSTS_PER_PAGE && (
              <ReactPaginate
                previousLabel={<FontAwesomeIcon icon={faChevronLeft} />}
                nextLabel={<FontAwesomeIcon icon={faChevronRight} />}
                breakLabel={"..."}
                pageCount={Math.ceil(postsByDate.length / POSTS_PER_PAGE)}
                marginPagesDisplayed={2}
                pageRangeDisplayed={5}
                onPageChange={handlePageClick}
                forcePage={currentPage}
                containerClassName={"pagination"}
                activeClassName={"active"}
                className="paginacion"
                previousClassName={"prev-button"}
                nextClassName={"next-button"}
                pageClassName={"page-item"}
                pageLinkClassName={"page-link"}
                disabledClassName={"disabled"}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Blogs;
