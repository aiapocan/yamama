import { NativeModules } from 'react-native';

const DEFAULT_SERVER_PORT = '3001';

function getServerUrl(): string {
  const explicitUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (explicitUrl) {
    return explicitUrl.replace(/\/$/, '');
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:${DEFAULT_SERVER_PORT}`;
  }

  const scriptUrl: string | undefined = NativeModules?.SourceCode?.scriptURL;
  if (scriptUrl) {
    try {
      const { protocol, hostname } = new URL(scriptUrl);
      return `${protocol}//${hostname}:${DEFAULT_SERVER_PORT}`;
    } catch {
      // Ignore malformed dev URLs and fall through to localhost.
    }
  }

  return `http://localhost:${DEFAULT_SERVER_PORT}`;
}

const SERVER_URL = getServerUrl();

function normalizeApiError(err: unknown): string {
  if (err instanceof Error) {
    if (
      err.message.includes('Network request failed') ||
      err.message.includes('Failed to fetch') ||
      err.message.includes('Load failed')
    ) {
      return 'تعذر الاتصال بالخادم. تأكد من تشغيل السيرفر ثم حاول مرة أخرى.';
    }

    return err.message;
  }

  return 'حدث خطأ في الاتصال. حاول مرة أخرى.';
}

export type Dialect = 'egyptian' | 'shami' | 'khaleeji';
export type MemberId = 'mama' | 'baba' | 'teta' | 'sido' | 'khalto' | 'khalo';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CharacterOverrides {
  tone?: 'warm' | 'normal' | 'strict';
  chatStyle?: 'chatty' | 'normal' | 'brief';
  topics?: string[];
  actingNotes?: string;         // per-character acting/personality notes
  generalInstructions?: string; // global instructions for all characters
}

interface TranscriptionResponse {
  transcript: string;
  source?: string;
  error?: string;
  code?: string;
}

export interface AudioTranscriptionPayload {
  audioBase64: string;
  mimeType?: string;
  fileName?: string;
}

async function postJson<T>(path: string, body: object): Promise<T> {
  const response = await fetch(`${SERVER_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload && typeof payload.error === 'string' && payload.error) ||
      `Server error: ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}

export async function streamChat(
  memberId: MemberId,
  dialect: Dialect,
  userName: string,
  messages: ChatMessage[],
  characterOverrides: CharacterOverrides,
  onChunk: (text: string) => void,
  onDone: () => void,
  onError: (err: string) => void,
): Promise<void> {
  try {
    const response = await fetch(`${SERVER_URL}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, dialect, userName, messages, characterOverrides }),
    });

    if (!response.ok) {
      onError(`Server error: ${response.status}`);
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      onError('No response body');
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6).trim();
        if (payload === '[DONE]') {
          onDone();
          return;
        }
        try {
          const parsed = JSON.parse(payload) as { text?: string; error?: string };
          if (parsed.error) {
            onError(parsed.error);
            return;
          }
          if (parsed.text) onChunk(parsed.text);
        } catch {
          // ignore malformed lines
        }
      }
    }
    onDone();
  } catch (err) {
    onError(normalizeApiError(err));
  }
}

export class ApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface NotificationPreferences {
  general: boolean;
  morning: boolean;
  night: boolean;
}

export async function transcribeText(text: string): Promise<string> {
  const payload = await postJson<TranscriptionResponse>('/api/transcribe', { text });
  return payload.transcript;
}

export async function transcribeAudioBase64(payload: AudioTranscriptionPayload): Promise<string> {
  const result = await postJson<TranscriptionResponse>('/api/transcribe', payload);
  return result.transcript;
}

export async function transcribeAudioFile(
  audioBase64: string,
  mimeType?: string,
  fileName?: string,
): Promise<string> {
  const payload = await postJson<TranscriptionResponse>('/api/transcribe', {
    audioBase64,
    mimeType,
    fileName,
  });
  return payload.transcript;
}

export function getServerBaseUrl(): string {
  return SERVER_URL;
}
