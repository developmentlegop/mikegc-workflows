'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_PROFILE, Profile, loadProfile } from '../../lib/profile';

export function useProfile(): [Profile, boolean] {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setProfile(loadProfile());
    sync();
    setReady(true);
    window.addEventListener('legop-profile', sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('legop-profile', sync); window.removeEventListener('storage', sync); };
  }, []);
  return [profile, ready];
}
