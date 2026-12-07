'use client';
import { useEffect, useState } from 'react';
import { COMPANY_EVENT, Company, DEFAULT_COMPANY, loadCompany } from '../../lib/company';

export function useCompany(): Company {
  const [c, setC] = useState<Company>(DEFAULT_COMPANY);
  useEffect(() => {
    const sync = () => setC(loadCompany());
    sync();
    window.addEventListener(COMPANY_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(COMPANY_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);
  return c;
}
