import { useEffect } from "react";
import { Link } from "react-router-dom";

// Swiper
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";

// Styles
import "./Blogcards.scss";

// Icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHeart } from "@fortawesome/free-solid-svg-icons";

import { usePosts } from "../../context/postsContext.js";
import StateMessage from "../ui/StateMessage.jsx";

const Blogcards = () => {
  const { latestPosts, fetchPosts } = usePosts();

  useEffect(() => {
    fetchPosts().catch(() => {});
  }, [fetchPosts]);

  return (
    <section className="card-container">
      <h1 className="section-name">
        <Link to="/blogs" className="link">
          Blogs
        </Link>
      </h1>

      {latestPosts.length === 0 ? (
        <StateMessage
          title="Sin blogs por ahora"
          message="Vuelve pronto para descubrir nuevos artículos."
        />
      ) : (
        <Swiper
          effect="coverflow"
          grabCursor
          centeredSlides
          navigation
          slidesPerView="auto"
          pagination={{ clickable: true }}
          breakpoints={{
            640: { slidesPerView: 1 },
            768: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
          }}
          coverflowEffect={{
            rotate: 50,
            stretch: 0,
            depth: 100,
            modifier: 1,
            slideShadows: false,
          }}
          modules={[EffectCoverflow, Pagination, Navigation]}
          className="mySwiper"
        >
          {latestPosts.map(({ id, img, title, hearts }) => (
            <SwiperSlide key={id}>
              <Link className="link card" to={`/post/${id}`}>
                <div className="img-card">
                  <img src={img} alt={title} loading="lazy" />
                </div>

                <div className="data">
                  <h2 className="text-card">{title}</h2>

                  <div className="likes">
                    {hearts?.length > 0 && (
                      <span className="count">{hearts.length}</span>
                    )}
                    <FontAwesomeIcon icon={faHeart} />
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
};

export default Blogcards;
