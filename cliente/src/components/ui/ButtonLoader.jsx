import "./ButtonLoader.scss";

const ButtonLoader = () => (
  <span className="button-loader" role="status" aria-label="Cargando">
    <span className="button-loader__spinner" />
  </span>
);

export default ButtonLoader;
