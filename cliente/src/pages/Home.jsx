import { useEffect } from "react";
import "./Home.scss";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import Banner from "../components/Banner";
import Blogcards from "../components/BlogCards/Blogcards";
import SocialCards from "../components/SocialCards/SocialCards";
import CardSkeleton from "../components/ui/CardSkeleton.jsx";
import StateMessage from "../components/ui/StateMessage.jsx";
import { usePosts } from "../context/postsContext.js";

const SKELETON_CARDS = Array.from({ length: 4 });

const Home = () => {
  const { posts, status, error, fetchPosts } = usePosts();

  useEffect(() => {
    fetchPosts().catch(() => {});
  }, [fetchPosts]);

  const isEmpty = posts.length === 0;
  const isInitialLoading =
    isEmpty && (status === "idle" || status === "loading");
  const hasError = isEmpty && status === "error";
  const hasEmptyResult = isEmpty && status === "success";

  const handleRetry = () => {
    fetchPosts({ force: true }).catch(() => {});
  };

  if (isInitialLoading) {
    return (
      <div className="home">
        <Banner />
        <div className="home-skeleton">
          {SKELETON_CARDS.map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="home">
        <Banner />
        <StateMessage
          title="No pudimos cargar los blogs"
          message={error}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  if (hasEmptyResult) {
    return (
      <div className="home">
        <Banner />
        <StateMessage
          title="Todavía no hay blogs"
          message="Cuando publiquemos nuevos artículos aparecerán aquí."
        />
      </div>
    );
  }

  return (
    <div className="home">
      <Banner />
      <div className="blogs-container">
        <Blogcards />
      </div>

      <div className="socials-cards">
        <SocialCards />
      </div>
    </div>
  );
};

export default Home;
