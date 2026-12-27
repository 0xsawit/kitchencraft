import {
  createContext,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router";
import { useUser } from "../../context/userContext";
import { logoutAdmin } from "../../services/adminApi";
import { api, getErrorMessage } from "../../services/api";
import LoadingOverlay from "../common/LoadingOverlay";

interface ModalProfileContextValue {
  toggle: boolean;
  setToggle: Dispatch<SetStateAction<boolean>>;
}

const ModalProfileContext = createContext<ModalProfileContextValue | null>(
  null,
);

export function useModalProfile(): ModalProfileContextValue {
  const context = useContext(ModalProfileContext);
  if (!context) {
    throw new Error("useModalProfile must be used within ModalProfileProvider");
  }
  return context;
}

function ModalProfileProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [toggle, setToggle] = useState(false);
  const { setIsLogged, setUser, user } = useUser();
  const [loading, setLoading] = useState(false);
  const value = useMemo(() => ({ toggle, setToggle }), [toggle]);

  const isAdmin = user?.role === "admin";

  const logout = async () => {
    try {
      setLoading(true);
      if (isAdmin) {
        await logoutAdmin();
      } else {
        await api.post("/auth/logout");
      }
      toast.success("Berhasil Logout");
      setIsLogged(false);
      setUser(null);
      setToggle(false);
    } catch (error) {
      toast.error(getErrorMessage(error, "Gagal logout"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalProfileContext.Provider value={value}>
      {children}
      <div
        className={`bg-bg/30 fixed top-0 right-0 z-50 h-svh w-full cursor-default backdrop-blur-[2px] transition-all ${toggle ? "opacity-100" : "invisible opacity-0"}`}
        onClick={() => setToggle(false)}
      >
        <div
          className="mx-auto mt-20 h-7 min-w-[360px] px-10 select-none lg:max-w-[1080px] lg:px-0"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="bg-bg ml-auto flex h-fit w-44 flex-col items-start gap-2 rounded-md border p-5 shadow-sm">
            {isAdmin ? (
              <>
                <p className="text-xs font-medium text-gray-500">
                  Admin (@{user?.username})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/admin");
                    setToggle(false);
                  }}
                  className="text-primary hover:text-primary/60 flex w-full justify-start font-medium"
                >
                  Dashboard Admin
                </button>
                <hr className="border-primary/20 w-full border" />
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    if (user) navigate(`/profile/${user.username}`);
                    setToggle(false);
                  }}
                  className="text-primary hover:text-primary/60 flex w-full justify-start"
                >
                  Resep
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (user) navigate(`/profile/${user.username}?tab=saved`);
                    setToggle(false);
                  }}
                  className="text-primary hover:text-primary/60 flex w-full justify-start"
                >
                  Disimpan
                </button>
                <hr className="border-primary/20 w-full border" />
                <button
                  type="button"
                  onClick={() => {
                    navigate("/profile/edit");
                    setToggle(false);
                  }}
                  className="text-primary hover:text-primary/60 flex w-full justify-start"
                >
                  Pengaturan
                </button>
              </>
            )}
            <button
              type="button"
              className="text-accent-1 hover:text-accent-1/60 flex w-full justify-start"
              onClick={() => void logout()}
            >
              Keluar
            </button>
          </div>
        </div>
      </div>
      {loading && <LoadingOverlay />}
    </ModalProfileContext.Provider>
  );
}

export { ModalProfileProvider, ModalProfileContext };
