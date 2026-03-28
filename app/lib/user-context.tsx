import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { getSessionUser, logoutUser } from '~/server/session';

interface UserContextValue {
  userId: number | null;
  userName: string | null;
  userPicture: string | null;
  hydrated: boolean;
  clearUser: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<number | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userPicture, setUserPicture] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    getSessionUser()
      .then((user) => {
        if (user) {
          setUserId(user.id);
          setUserName(user.name);
          setUserPicture(user.picture ?? null);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        setHydrated(true);
      });
  }, []);

  async function clearUser() {
    await logoutUser();
    setUserId(null);
    setUserName(null);
    setUserPicture(null);
  }

  return (
    <UserContext.Provider value={{ userId, userName, userPicture, hydrated, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
