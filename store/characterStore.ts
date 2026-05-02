import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getStorage } from './storage';

export type CharacterTone = 'warm' | 'normal' | 'strict';
export type ChatStyle = 'chatty' | 'normal' | 'brief';

export interface CharacterSettings {
  nickname: string;
  emoji: string;
  photoUri: string;          // custom photo URI (local file or data URL on web)
  tone: CharacterTone;
  chatStyle: ChatStyle;
  topics: string[];
  actingNotes: string;       // per-character personality/acting notes → injected into system prompt
  voiceUri: string;          // recorded voice sample URI — played back for TTS responses
  voiceDuration: number;     // seconds of recorded sample
}

const DEFAULTS: CharacterSettings = {
  nickname: '',
  emoji: '',
  photoUri: '',
  tone: 'warm',
  chatStyle: 'normal',
  topics: ['food', 'advice'],
  actingNotes: '',
  voiceUri: '',
  voiceDuration: 0,
};

interface CharacterStore {
  settings: Record<string, CharacterSettings>;
  generalInstructions: string;   // global instruction applied to every character
  getSettings: (memberId: string) => CharacterSettings;
  updateSettings: (memberId: string, patch: Partial<CharacterSettings>) => void;
  setGeneralInstructions: (text: string) => void;
  resetSettings: (memberId: string) => void;
}

export const useCharacterStore = create<CharacterStore>()(
  persist(
    (set, get) => ({
      settings: {},
      generalInstructions: '',

      getSettings: (memberId) => get().settings[memberId] ?? { ...DEFAULTS },

      updateSettings: (memberId, patch) => {
        set((state) => ({
          settings: {
            ...state.settings,
            [memberId]: { ...(state.settings[memberId] ?? { ...DEFAULTS }), ...patch },
          },
        }));
      },

      setGeneralInstructions: (text) => set({ generalInstructions: text }),

      resetSettings: (memberId) => {
        set((state) => {
          const next = { ...state.settings };
          delete next[memberId];
          return { settings: next };
        });
      },
    }),
    {
      name: 'yamama-characters',
      storage: createJSONStorage(() => getStorage()),
    },
  ),
);
