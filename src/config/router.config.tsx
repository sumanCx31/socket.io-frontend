import { createBrowserRouter, RouterProvider } from "react-router-dom";
import AuthLayout from "../component/authLayout";
import Login from "../component/loginForm";
import Register from "../component/registerForm";
import { AuthProvider } from "../context/auth.context";
import Chat from "../page/chat";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AuthLayout />,
    children: [
      { index: true, element: <Login /> },
      { path: "register", element: <Register /> },
    ],
  },
  { path: "/chat", element: <Chat /> }
]);

const RouterConfig = () => {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
};

export default RouterConfig;