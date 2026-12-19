import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";
//? import rutas\\
import { Loading } from "./components/Loading/Loading.jsx";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import RequireAuth from "./components/auth/RequireAuth.jsx";
import RequireAdmin from "./components/auth/RequireAdmin.jsx";

// Carga diferida por ruta para reducir el bundle inicial
const Register = lazy(() => import("./pages/Register"));
const Single = lazy(() => import("./pages/Single"));
const Write = lazy(() => import("./pages/Write"));
const Login = lazy(() => import("./pages/Login"));
const Home = lazy(() => import("./pages/Home"));
const Blogs = lazy(() => import("./pages/Blogs"));
const Aboutme = lazy(() => import("./pages/Aboutme"));
const EditUser = lazy(() => import("./pages/EditUser"));

const withSuspense = (Component) => (
  <Suspense fallback={<Loading />}>
    <Component />
  </Suspense>
);

//! Rutas de las Paginas \\
const Layout = () => {
  return (
    <>
      <ScrollToTop />
      <NavBar />
      <Outlet />
      <Footer />
    </>
  );
};
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: withSuspense(Home),
      },
      {
        path: "/write",
        element: (
          <RequireAdmin>{withSuspense(Write)}</RequireAdmin>
        ),
      },
      {
        path: "/post/:id",
        element: withSuspense(Single),
      },
      {
        path: "/edit",
        element: (
          <RequireAuth>{withSuspense(EditUser)}</RequireAuth>
        ),
      },
      {
        path: "/blogs",
        element: withSuspense(Blogs),
      },
      {
        path: "/aboutme",
        element: withSuspense(Aboutme),
      },
    ],
  },
  {
    path: "/register",
    element: withSuspense(Register),
  },
  {
    path: "/login",
    element: withSuspense(Login),
  },
  //! Rutas de las Paginas \\
]);

function App() {
  return (
    <div className="app">
      <div className="container-app">
        <RouterProvider router={router} />
      </div>
    </div>
  );
}

export default App;
