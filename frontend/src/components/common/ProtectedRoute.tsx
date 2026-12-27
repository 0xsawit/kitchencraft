import { Navigate, Outlet } from "react-router";
import { useUser } from "../../context/userContext";

export default function ProtectedRoute() {
  const { isLogged } = useUser();

  if (isLogged === null) {
    return (
      <main
        className="bg-bg flex min-h-svh items-center justify-center"
        role="status"
        aria-live="polite"
      >
        <div className="border-primary/20 border-t-primary h-10 w-10 animate-spin rounded-full border-4" />
        <span className="sr-only">Memeriksa sesi pengguna...</span>
      </main>
    );
  }

  if (!isLogged) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
