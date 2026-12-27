import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../../context/userContext";

export default function AdminRoute() {
  const { isLogged, user } = useUser();
  const location = useLocation();

  if (isLogged === null) {
    return (
      <main
        className="bg-bg flex min-h-svh items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <div className="border-primary/20 border-t-primary h-10 w-10 animate-spin rounded-full border-4" />
        <span className="sr-only">Memeriksa sesi admin...</span>
      </main>
    );
  }

  if (!isLogged || user?.role !== "admin") {
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  }

  return <Outlet />;
}
