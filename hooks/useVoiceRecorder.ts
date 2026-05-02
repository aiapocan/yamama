import { useState, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';
import { Platform } from 'react-native';
import { transcribeAudioFile, transcribeText } from '../services/api';

export type RecordingState = 'idle' | 'recording' | 'processing';

interface UseVoiceRecorderOptions {
  onTranscript: (text: string) => void;
  onError?: (message: string) => void;
}

export function useVoiceRecorder({ onTranscript, onError }: UseVoiceRecorderOptions) {
  const [state, setState] = useState<RecordingState>('idle');
  const [recordingDuration, setRecordingDuration] = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(async () => {
    if (Platform.OS === 'web') {
      // Web: use SpeechRecognition API
      startWebSpeech(onTranscript, onError);
      return;
    }

    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) {
        onError?.('نحتاج إذن الميكروفون لتسجيل الرسائل الصوتية.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );

      recordingRef.current = recording;
      setState('recording');
      setRecordingDuration(0);

      timerRef.current = setInterval(() => {
        setRecordingDuration((d) => d + 1);
      }, 1000);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'تعذر بدء التسجيل.');
    }
  }, [onError, onTranscript]);

  const stopRecording = useCallback(async () => {
    if (Platform.OS === 'web') return;

    if (timerRef.current) clearInterval(timerRef.current);

    const recording = recordingRef.current;
    if (!recording) return;

    setState('processing');
    try {
      await recording.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      const uri = recording.getURI();
      recordingRef.current = null;

      if (!uri) {
        onError?.('لم نتمكن من قراءة التسجيل.');
        return;
      }

      const filePayload = await readUriAsBase64(uri);
      const transcript = await transcribeAudioFile(
        filePayload.audioBase64,
        filePayload.mimeType,
        filePayload.fileName,
      );
      if (transcript) onTranscript(transcript);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'تعذر تحويل الصوت إلى نص.');
    } finally {
      setState('idle');
      setRecordingDuration(0);
    }
  }, [onError, onTranscript]);

  return { state, recordingDuration, startRecording, stopRecording };
}

// Web Speech Recognition
function startWebSpeech(
  onTranscript: (text: string) => void,
  onError?: (message: string) => void,
) {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    onError?.('الإملاء الصوتي غير مدعوم في هذا المتصفح.');
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'ar';
  recognition.continuous = false;
  recognition.interimResults = false;

  recognition.onresult = async (event: any) => {
    const transcript = event.results[0]?.[0]?.transcript;
    if (!transcript) return;

    try {
      const normalized = await transcribeText(transcript);
      if (normalized) onTranscript(normalized);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'تعذر تحويل الكلام إلى نص.');
    }
  };

  recognition.onerror = () => onError?.('تعذر التقاط الكلام. حاول مرة أخرى.');
  recognition.start();
}

async function readUriAsBase64(uri: string): Promise<{
  audioBase64: string;
  mimeType?: string;
  fileName: string;
}> {
  const response = await fetch(uri);
  const blob = await response.blob();
  const fileName = getFileNameFromUri(uri, blob.type);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Failed to encode audio payload.'));
        return;
      }

      const [, base64 = ''] = result.split(',');
      resolve({
        audioBase64: base64,
        mimeType: blob.type || undefined,
        fileName,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read recorded audio.'));
    reader.readAsDataURL(blob);
  });
}

function getFileNameFromUri(uri: string, mimeType?: string): string {
  const lastSegment = uri.split('/').pop()?.split('?')[0];
  if (lastSegment && /\.[a-z0-9]+$/i.test(lastSegment)) {
    return lastSegment;
  }

  const extension = getExtensionFromMimeType(mimeType);
  return `recording.${extension}`;
}

function getExtensionFromMimeType(mimeType?: string): string {
  switch (mimeType) {
    case 'audio/mp4':
    case 'audio/m4a':
      return 'm4a';
    case 'audio/mpeg':
      return 'mp3';
    case 'audio/wav':
    case 'audio/x-wav':
      return 'wav';
    case 'audio/webm':
      return 'webm';
    case 'audio/ogg':
      return 'ogg';
    default:
      return 'm4a';
  }
}
