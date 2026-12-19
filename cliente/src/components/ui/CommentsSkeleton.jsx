import "./CommentsSkeleton.scss";

const CommentsSkeleton = ({ count = 3 }) => (
  <div className="comments-skeleton" aria-hidden="true">
    {Array.from({ length: count }).map((_, index) => (
      <div className="comments-skeleton__row" key={index}>
        <div className="comments-skeleton__avatar" />
        <div className="comments-skeleton__body">
          <div className="comments-skeleton__name" />
          <div className="comments-skeleton__line" />
        </div>
      </div>
    ))}
  </div>
);

export default CommentsSkeleton;
