import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getStorage } from './storage';
import type { ChatMessage } from '../constants/data';

type MemberId = string;

interface ChatStore {
  histories: Record<MemberId, ChatMessage[]>;
  addMessage: (memberId: MemberId, message: ChatMessage) => void;
  updateLastMessage: (memberId: MemberId, text: string) => void;
  clearHistory: (memberId: MemberId) => void;
  getHistory: (memberId: MemberId) => ChatMessage[];
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      histories: {},

      addMessage: (memberId, message) =>
        set((state) => ({
          histories: {
            ...state.histories,
            [memberId]: [...(state.histories[memberId] ?? []), message],
          },
        })),

      updateLastMessage: (memberId, text) =>
        set((state) => {
          const history = state.histories[memberId] ?? [];
          if (history.length === 0) return state;
          const updated = [...history];
          updated[updated.length - 1] = { ...updated[updated.length - 1], text };
          return { histories: { ...state.histories, [memberId]: updated } };
        }),

      clearHistory: (memberId) =>
        set((state) => ({
          histories: { ...state.histories, [memberId]: [] },
        })),

      getHistory: (memberId) => get().histories[memberId] ?? [],
    }),
    {
      name: 'yamama-chats',
      storage: createJSONStorage(() => getStorage()),
    },
  ),
);
