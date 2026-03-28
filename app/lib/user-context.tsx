import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

interface UserContextValue {
  userId: number | null;
  userName: string | null;
  hydrated: boolean;
  setUser: (id: number, name: string) => void;
  clearUser: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

const STORAGE_KEY = "htdp_user";

export function UserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { id: number; name: string };
        setUserId(parsed.id);
        setUserName(parsed.name);
      }
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  function setUser(id: number, name: string) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ id, name }));
    setUserId(id);
    setUserName(name);
  }

  function clearUser() {
    localStorage.removeItem(STORAGE_KEY);
    setUserId(null);
    setUserName(null);
  }

  return (
    <UserContext.Provider
      value={{ userId, userName, hydrated, setUser, clearUser }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
