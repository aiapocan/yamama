import { useCallback, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import { Audio } from 'expo-av';

type Dialect = 'egyptian' | 'shami' | 'khaleeji';

const DIALECT_LOCALE: Record<Dialect, string> = {
  egyptian: 'ar-EG',
  shami: 'ar-LB',
  khaleeji: 'ar-SA',
};

/**
 * useSpeech — speaks AI replies aloud.
 *
 * If a `voiceUri` is supplied (the character's recorded voice sample), we play
 * that audio clip instead of the system TTS. This lets the character "speak" in
 * the user's real mama/baba voice.
 *
 * Usage:
 *   const { speaking, speak, stop } = useSpeech();
 *   speak(text, dialect);           // TTS
 *   speak(text, dialect, voiceUri); // plays recorded voice
 */
export function useSpeech() {
  const [speaking, setSpeaking] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const webAudioRef = useRef<HTMLAudioElement | null>(null);
  const nativeSoundRef = useRef<Audio.Sound | null>(null);

  const stop = useCallback(() => {
    // Stop TTS
    if (Platform.OS === 'web') {
      window.speechSynthesis?.cancel();
      // Stop recorded voice
      if (webAudioRef.current) {
        webAudioRef.current.pause();
        webAudioRef.current.currentTime = 0;
        webAudioRef.current = null;
      }
    } else {
      Speech.stop();
      // Stop native Sound
      if (nativeSoundRef.current) {
        nativeSoundRef.current.stopAsync().catch(() => {});
        nativeSoundRef.current.unloadAsync().catch(() => {});
        nativeSoundRef.current = null;
      }
    }
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, dialect: Dialect, voiceUri?: string) => {
      stop(); // cancel anything already playing

      // ── Recorded voice path ──────────────────────────────────────────────
      if (voiceUri) {
        setSpeaking(true);

        if (Platform.OS === 'web') {
          const audio = new window.Audio(voiceUri);
          webAudioRef.current = audio;
          audio.onended = () => {
            setSpeaking(false);
            webAudioRef.current = null;
          };
          audio.onerror = () => {
            setSpeaking(false);
            webAudioRef.current = null;
          };
          audio.play().catch(() => setSpeaking(false));
          return;
        }

        // Native: use expo-av Sound
        (async () => {
          try {
            const { sound } = await Audio.Sound.createAsync(
              { uri: voiceUri },
              { shouldPlay: true },
            );
            nativeSoundRef.current = sound;
            sound.setOnPlaybackStatusUpdate((status) => {
              if (status.isLoaded && status.didJustFinish) {
                setSpeaking(false);
                sound.unloadAsync().catch(() => {});
                nativeSoundRef.current = null;
              }
            });
          } catch {
            setSpeaking(false);
          }
        })();
        return;
      }

      // ── TTS path ─────────────────────────────────────────────────────────
      if (Platform.OS === 'web') {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;
        const utt = new SpeechSynthesisUtterance(text);
        utt.lang = DIALECT_LOCALE[dialect];
        utt.rate = 0.9;
        utt.pitch = 1.1;
        utt.onstart = () => setSpeaking(true);
        utt.onend = () => setSpeaking(false);
        utt.onerror = () => setSpeaking(false);
        utteranceRef.current = utt;
        window.speechSynthesis.speak(utt);
        return;
      }

      setSpeaking(true);
      Speech.speak(text, {
        language: DIALECT_LOCALE[dialect],
        rate: 0.85,
        pitch: 1.1,
        onDone: () => setSpeaking(false),
        onError: () => setSpeaking(false),
      });
    },
    [stop],
  );

  return { speaking, speak, stop };
}
