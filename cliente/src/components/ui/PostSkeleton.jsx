import "./PostSkeleton.scss";

const PostSkeleton = () => (
  <div className="post-skeleton" aria-hidden="true">
    <div className="post-skeleton__img" />
    <div className="post-skeleton__content">
      <div className="post-skeleton__title" />
      <div className="post-skeleton__line" />
      <div className="post-skeleton__line" />
      <div className="post-skeleton__line post-skeleton__line--short" />
    </div>
  </div>
);

export default PostSkeleton;
