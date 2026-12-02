import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { useProfileData } from "@/Store/useProfileData";
import type { ProfileCompletionData } from "@/Store/Redux/Slice/profileSlice";

export type { ProfileCompletionData };

interface ProfileCompletionContextValue {
  completion: ProfileCompletionData | null;
  loading: boolean;
  error: string | null;
  refreshCompletion: () => Promise<ProfileCompletionData | null>;
}

export const ProfileCompletionContext =
  createContext<ProfileCompletionContextValue | null>(null);

interface ProfileCompletionProviderProps {
  children: ReactNode;
  userId?: string;
}

export function ProfileCompletionProvider({
  children,
  userId,
}: ProfileCompletionProviderProps) {
  const { completion, loading, error, refreshCompletion } =
    useProfileData(userId);

  const value = useMemo(
    () => ({
      completion,
      loading,
      error,
      refreshCompletion: async () => {
        const res = await refreshCompletion();
        return res as ProfileCompletionData | null;
      },
    }),
    [completion, loading, error, refreshCompletion]
  );

  return (
    <ProfileCompletionContext.Provider value={value}>
      {children}
    </ProfileCompletionContext.Provider>
  );
}

export function useProfileCompletionContext() {
  const context = useContext(ProfileCompletionContext);

  if (!context) {
    throw new Error(
      "useProfileCompletionContext must be used inside ProfileCompletionProvider"
    );
  }

  return context;
}

export default ProfileCompletionContext;