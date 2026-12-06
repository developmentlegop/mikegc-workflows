'use client';

import { useEffect, useState } from 'react';
import { DEFAULT_PROFILE, Profile, loadProfile, PROFILE_EVENT } from '../../lib/profile';

export function useProfile(): [Profile, boolean] {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setProfile(loadProfile());
    sync();
    setReady(true);
    window.addEventListener(PROFILE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(PROFILE_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return [profile, ready];
}
