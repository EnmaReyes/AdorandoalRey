import React from "react";
import ReactDOM from "react-dom/client";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import App from "./App.jsx";
import "./style.scss";
import { UserProvider } from "./context/UserProvider.jsx";
import { PostsProvider } from "./context/PostsProvider.jsx";
import AuthGate from "./components/auth/AuthGate.jsx";

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <UserProvider>
      <AuthGate>
        <PostsProvider>
          <App />
          <ToastContainer />
        </PostsProvider>
      </AuthGate>
    </UserProvider>
  </React.StrictMode>,
);
