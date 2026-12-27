import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Toaster } from "react-hot-toast";
import { UserContextProvider } from "./context/userContext";
import { AdditionalInfoProvider } from "./context/additionalInfoContext";

// Pages & Components
import ProtectedRoute from "./components/common/ProtectedRoute";
import Footer from "./components/layouts/Footer";
import Navbar from "./components/layouts/Navbar";
const About = lazy(() => import("./pages/About"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const EditRecipe = lazy(() => import("./pages/EditRecipe"));
const Home = lazy(() => import("./pages/Home"));
const InputRecipe = lazy(() => import("./pages/InputRecipe"));
const KontakSaran = lazy(() => import("./pages/KontakSaran"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Privasi = lazy(() => import("./pages/Privasi"));
const Profile = lazy(() => import("./pages/Profile"));
const Recipe = lazy(() => import("./pages/Recipe"));
const Search = lazy(() => import("./pages/Search"));
const User = lazy(() => import("./pages/User"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout"));
const AdminRoute = lazy(() => import("./components/admin/AdminRoute"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminUserDetail = lazy(() => import("./pages/admin/AdminUserDetail"));
const AdminRecipes = lazy(() => import("./pages/admin/AdminRecipes"));
const AdminRecipeDetail = lazy(() => import("./pages/admin/AdminRecipeDetail"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));

function App() {
  const { pathname } = useLocation();
  const showNavFoot =
    pathname !== "/profile/edit" &&
    pathname !== "/recipe/input" &&
    !pathname.startsWith("/recipe/edit/") &&
    !pathname.startsWith("/admin");

  return (
    <UserContextProvider>
      <AdditionalInfoProvider>
        {showNavFoot && <Navbar />}
        <Toaster position="top-center" toastOptions={{ duration: 1600 }} />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/recipe/:id" element={<Recipe />} />
            <Route element={<ProtectedRoute />}>
              <Route path="/recipe/input" element={<InputRecipe />} />
              <Route path="/recipe/edit/:idRecipe" element={<EditRecipe />} />
              <Route path="/profile/edit" element={<EditProfile />} />
            </Route>
            <Route path="/about" element={<About />} />
            <Route path="/about/privasi" element={<Privasi />} />
            <Route path="/about/kontak-saran" element={<KontakSaran />} />
            <Route path="/user/:username" element={<User />} />
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<AdminUsers />} />
                <Route path="users/:id" element={<AdminUserDetail />} />
                <Route path="recipes" element={<AdminRecipes />} />
                <Route path="recipes/:id" element={<AdminRecipeDetail />} />
                <Route path="reports" element={<AdminReports />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
        {showNavFoot && <Footer />}
      </AdditionalInfoProvider>
    </UserContextProvider>
  );
}

function RouteFallback() {
  return (
    <main
      className="flex min-h-svh items-center justify-center"
      role="status"
      aria-live="polite"
    >
      <div className="border-primary/20 border-t-primary h-10 w-10 animate-spin rounded-full border-4" />
      <span className="sr-only">Memuat halaman...</span>
    </main>
  );
}

export default App;
