import "./CardSkeleton.scss";

const CardSkeleton = ({ className = "" }) => (
  <div
    className={`card-skeleton ${className}`.trim()}
    aria-hidden="true"
  >
    <div className="card-skeleton__img" />
    <div className="card-skeleton__body">
      <div className="card-skeleton__line" />
      <div className="card-skeleton__line card-skeleton__line--short" />
    </div>
  </div>
);

export default CardSkeleton;
