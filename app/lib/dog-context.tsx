import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";

export interface DogOption {
  id: string;
  name: string;
  role: string;
}

type SetActiveDog =
  | DogOption
  | null
  | ((prev: DogOption | null) => DogOption | null);

interface DogContextValue {
  activeDog: DogOption | null;
  setActiveDog: (value: SetActiveDog) => void;
}

const DogContext = createContext<DogContextValue | null>(null);

const STORAGE_KEY = "htdp_active_dog";

export function DogProvider({ children }: { children: ReactNode }) {
  const [activeDog, setActiveDogState] = useState<DogOption | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        setActiveDogState(JSON.parse(raw) as DogOption);
      }
    } catch {
      // ignore
    }
  }, []);

  function setActiveDog(value: SetActiveDog) {
    setActiveDogState((prev) => {
      const next = typeof value === "function" ? value(prev) : value;
      if (next) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } else {
        sessionStorage.removeItem(STORAGE_KEY);
      }
      return next;
    });
  }

  return (
    <DogContext.Provider value={{ activeDog, setActiveDog }}>
      {children}
    </DogContext.Provider>
  );
}

export function useActiveDog() {
  const ctx = useContext(DogContext);
  if (!ctx) throw new Error("useActiveDog must be used within DogProvider");
  return ctx;
}
