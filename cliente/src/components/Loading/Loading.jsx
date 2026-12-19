import { useEffect, useState } from "react";
import "./Loading.scss";

export const Loading = () => {
  const [showLoader, setShowLoader] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowLoader(true);
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="loader-conteiner">
      {showLoader ? (
        <div className="bookshelf_wrapper">
          <ul className="books_list">
            <li className="book_item first"></li>
            <li className="book_item second"></li>
            <li className="book_item third"></li>
            <li className="book_item fourth"></li>
            <li className="book_item fifth"></li>
            <li className="book_item sixth"></li>
          </ul>
          <div className="shelf"></div>
        </div>
      ) : (
        <div></div>
      )}
    </div>
  );
};