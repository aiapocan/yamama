import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getStorage } from './storage';
import type { Country, Dialect } from '../constants/data';

interface UserStore {
  name: string;
  country: Country | null;
  dialect: Dialect;
  onboardingComplete: boolean;
  isPremium: boolean;
  notificationsEnabled: boolean;
  morningMessagesEnabled: boolean;
  nightMessagesEnabled: boolean;
  setName: (name: string) => void;
  setCountry: (country: Country) => void;
  setDialect: (dialect: Dialect) => void;
  completeOnboarding: () => void;
  setPremium: (val: boolean) => void;
  setNotificationsEnabled: (val: boolean) => void;
  setMorningMessagesEnabled: (val: boolean) => void;
  setNightMessagesEnabled: (val: boolean) => void;
  reset: () => void;
}

const defaults = {
  name: '',
  country: null,
  dialect: 'egyptian' as Dialect,
  onboardingComplete: false,
  isPremium: false,
  notificationsEnabled: true,
  morningMessagesEnabled: true,
  nightMessagesEnabled: true,
};

export const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      ...defaults,
      setName: (name) => set({ name }),
      setCountry: (country) => set({ country, dialect: country.dialect }),
      setDialect: (dialect) => set({ dialect }),
      completeOnboarding: () => set({ onboardingComplete: true }),
      setPremium: (val) => set({ isPremium: val }),
      setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled }),
      setMorningMessagesEnabled: (morningMessagesEnabled) => set({ morningMessagesEnabled }),
      setNightMessagesEnabled: (nightMessagesEnabled) => set({ nightMessagesEnabled }),
      reset: () => set(defaults),
    }),
    {
      name: 'yamama-user',
      storage: createJSONStorage(() => getStorage()),
    },
  ),
);
