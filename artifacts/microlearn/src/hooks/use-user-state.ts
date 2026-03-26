import { useState, useEffect } from 'react';
import { generateUUID } from '@/lib/utils';
import { useGetMicrolearnUser, useUpdateMicrolearnUser } from '@workspace/api-client-react';

const USER_ID_KEY = 'microlearn_user_id';

export function useUserState() {
  const [localUserId, setLocalUserId] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const storedId = localStorage.getItem(USER_ID_KEY);
    if (storedId) {
      setLocalUserId(storedId);
    }
    setIsInitializing(false);
  }, []);

  const loginOrSignup = (id: string) => {
    localStorage.setItem(USER_ID_KEY, id);
    setLocalUserId(id);
  };

  const logout = () => {
    localStorage.removeItem(USER_ID_KEY);
    setLocalUserId(null);
  };

  // Fetch from backend if we have a local ID
  const { 
    data: userProfile, 
    isLoading: isProfileLoading,
    error: profileError,
    refetch 
  } = useGetMicrolearnUser(localUserId || '', {
    query: {
      enabled: !!localUserId,
      retry: false // Don't retry if 404, we'll handle it
    }
  });

  const updateMutation = useUpdateMicrolearnUser();

  const updateUser = async (data: { username?: string, level?: 'beginner' | 'intermediate' | 'advanced' }) => {
    if (!localUserId) return;
    await updateMutation.mutateAsync({ userId: localUserId, data });
    refetch();
  };

  const createInitialUser = async (username?: string, level?: 'beginner' | 'intermediate' | 'advanced') => {
    const newId = generateUUID();
    loginOrSignup(newId);
    // API uses PUT to update or create - pass all user data in single call
    await updateMutation.mutateAsync({ 
      userId: newId, 
      data: { 
        username: username || ('Learner_' + Math.floor(Math.random()*1000)), 
        level: level || 'beginner' 
      } 
    });
    return newId;
  };

  const isOnboarded = !!userProfile;
  // Needs onboarding if: done initializing and either no userId stored, or userId exists but 404 from backend
  const needsOnboarding = !isInitializing && (!localUserId || (!!localUserId && !isProfileLoading && !!profileError));

  return {
    userId: localUserId,
    user: userProfile,
    isLoading: isInitializing || (!!localUserId && isProfileLoading),
    isOnboarded,
    needsOnboarding,
    updateUser,
    createInitialUser,
    logout,
    refetchUser: refetch
  };
}
