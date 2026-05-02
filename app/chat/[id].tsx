import {
  View, Text, StyleSheet, FlatList, Pressable,
  TextInput, KeyboardAvoidingView, Platform, ActivityIndicator, Image, Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useRef, useCallback, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { FAMILY_MEMBERS, DIALECT_STRINGS, type ChatMessage } from '../../constants/data';
import { useUserStore } from '../../store/userStore';
import { useChatStore } from '../../store/chatStore';
import { streamChat, type MemberId, type Dialect } from '../../services/api';
import { useVoiceRecorder } from '../../hooks/useVoiceRecorder';
import { useSpeech } from '../../hooks/useSpeech';
import { useCharacterStore } from '../../store/characterStore';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dialect, name: userName } = useUserStore();
  const { addMessage, updateLastMessage, getHistory } = useChatStore();
  const { getSettings, generalInstructions } = useCharacterStore();

  const strings = DIALECT_STRINGS[dialect];
  const member = FAMILY_MEMBERS.find((m) => m.id === id) ?? FAMILY_MEMBERS[0];

  const memberId = member.id;
  const charSettings = getSettings(memberId);

  // Seed welcome message on first visit
  useEffect(() => {
    if (getHistory(memberId).length === 0) {
      addMessage(memberId, {
        id: 'welcome',
        text: strings.greeting(userName || 'حبيبي'),
        isUser: false,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memberId]);

  const messages = useChatStore((s) => s.histories[memberId] ?? []);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatError, setChatError] = useState('');
  const [lastSubmittedText, setLastSubmittedText] = useState('');
  const listRef = useRef<FlatList>(null);
  const streamingIdRef = useRef<string | null>(null);
  const isVoiceInputAvailable = Platform.OS === 'web';

  const { speaking, speak, stop: stopSpeech } = useSpeech();

  const { state: voiceState, recordingDuration, startRecording, stopRecording } = useVoiceRecorder({
    onTranscript: (text) => {
      if (text) setInput(text);
    },
    onError: (message) => {
      Alert.alert('ميزة قيد التجهيز', message);
    },
  });

  const memberLabel = strings[member.role as keyof typeof strings];
  const baseLabel = typeof memberLabel === 'function' ? member.id : (memberLabel as string);
  const displayLabel = charSettings.nickname || baseLabel;
  const displayEmoji = charSettings.emoji || member.emoji;

  const scrollToBottom = useCallback(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isStreaming) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      text,
      isUser: true,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };

    const replyId = (Date.now() + 1).toString();
    streamingIdRef.current = replyId;

    const replyMsg: ChatMessage = {
      id: replyId,
      text: '',
      isUser: false,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };

    addMessage(memberId, userMsg);
    addMessage(memberId, replyMsg);
    setInput('');
    setChatError('');
    setLastSubmittedText(text);
    setIsStreaming(true);
    scrollToBottom();

    // Build API history from persisted messages (exclude the empty streaming bubble)
    const history = getHistory(memberId)
      .filter((m) => m.text.length > 0)
      .map((m) => ({ role: m.isUser ? ('user' as const) : ('assistant' as const), content: m.text }));
    history.push({ role: 'user', content: text });

    let accumulated = '';

    // Build overrides: pull actingNotes + generalInstructions from store
    const overrides = {
      tone: charSettings.tone,
      chatStyle: charSettings.chatStyle,
      topics: charSettings.topics,
      actingNotes: charSettings.actingNotes,
      generalInstructions,
    };

    await streamChat(
      memberId as MemberId,
      dialect as Dialect,
      userName || 'حبيبي',
      history,
      overrides,
      (chunk) => {
        accumulated += chunk;
        updateLastMessage(memberId, accumulated);
        scrollToBottom();
      },
      () => {
        setIsStreaming(false);
        setChatError('');
        streamingIdRef.current = null;
        scrollToBottom();
        // Auto-speak the reply — use recorded voice if set, else TTS
        const finalText = accumulated;
        if (finalText) speak(finalText, dialect as Dialect, charSettings.voiceUri || undefined);
      },
      (err) => {
        updateLastMessage(memberId, err);
        setChatError(err);
        setIsStreaming(false);
        streamingIdRef.current = null;
      },
    );
  }, [input, isStreaming, memberId, dialect, userName, addMessage, updateLastMessage, getHistory, scrollToBottom, charSettings, generalInstructions, speak]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.headerAvatar, { backgroundColor: member.bgColor, borderColor: member.color }]}>
            {charSettings.photoUri ? (
              <Image
                source={{ uri: charSettings.photoUri }}
                style={styles.headerPhoto}
              />
            ) : (
              <Text style={styles.headerEmoji}>{displayEmoji}</Text>
            )}
          </View>
          <View>
            <Text style={styles.headerName}>{displayLabel}</Text>
            <Text style={styles.headerStatus}>
              {isStreaming ? 'يكتب...' : 'متصل الآن ●'}
            </Text>
          </View>
        </View>
        <Pressable
          style={styles.callBtn}
          onPress={() => router.push(`/character-settings/${memberId}`)}
        >
          <Text style={styles.callEmoji}>⚙️</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              member={member}
              isStreaming={isStreaming && item.id === streamingIdRef.current}
              onSpeak={() => {
                if (speaking) { stopSpeech(); return; }
                if (!item.isUser && item.text)
                  speak(item.text, dialect as Dialect, charSettings.voiceUri || undefined);
              }}
            />
          )}
        />

        {!!chatError && !isStreaming && (
          <View style={styles.errorBanner}>
            <Pressable
              style={styles.retryBtn}
              onPress={() => setInput(lastSubmittedText)}
            >
              <Text style={styles.retryBtnText}>إعادة المحاولة</Text>
            </Pressable>
            <Text style={styles.errorBannerText}>{chatError}</Text>
          </View>
        )}

        {/* Recording overlay */}
        {voiceState === 'recording' && (
          <View style={styles.recordingOverlay}>
            <Text style={styles.recordingEmoji}>🎙️</Text>
            <Text style={styles.recordingText}>
              {recordingDuration}ث • ارفع إصبعك للإرسال
            </Text>
            <View style={styles.recordingDots}>
              <Text style={styles.recordingWave}>〰️〰️〰️〰️〰️</Text>
            </View>
          </View>
        )}

        {/* Input bar */}
        <View style={styles.inputBar}>
          <Pressable
            style={[
              styles.voiceBtn,
              voiceState === 'recording' && styles.voiceBtnActive,
              !isVoiceInputAvailable && styles.voiceBtnDisabled,
            ]}
            onPressIn={startRecording}
            onPressOut={stopRecording}
            delayLongPress={100}
          >
            {voiceState === 'processing' ? (
              <ActivityIndicator size="small" color={Colors.terracotta} />
            ) : (
              <Text style={styles.voiceBtnEmoji}>
                {voiceState === 'recording' ? '⏺️' : speaking ? '🔊' : '🎙️'}
              </Text>
            )}
          </Pressable>
          <TextInput
            style={styles.input}
            placeholder={strings.typeHint}
            placeholderTextColor={Colors.brownLight}
            value={input}
            onChangeText={setInput}
            textAlign="right"
            multiline
            maxLength={500}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
            editable={!isStreaming}
          />
          <Pressable
            style={[styles.sendBtn, (!input.trim() || isStreaming) && styles.sendBtnDisabled]}
            onPress={sendMessage}
            disabled={!input.trim() || isStreaming}
          >
            {isStreaming ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.sendBtnText}>↑</Text>
            )}
          </Pressable>
        </View>
        {!isVoiceInputAvailable && (
          <Text style={styles.voiceHintInline}>الإملاء الصوتي متاح على الويب حالياً</Text>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function MessageBubble({
  message,
  member,
  isStreaming,
  onSpeak,
}: {
  message: ChatMessage;
  member: (typeof FAMILY_MEMBERS)[0];
  isStreaming: boolean;
  onSpeak?: () => void;
}) {
  if (message.isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.text}</Text>
          <Text style={styles.msgTime}>{message.time}</Text>
        </View>
      </View>
    );
  }

  if (message.isVoice) {
    return (
      <View style={styles.mamaRow}>
        <Text style={styles.mamaAvatarSmall}>{member.emoji}</Text>
        <Pressable style={[styles.voiceBubble, { backgroundColor: member.bgColor, borderColor: member.color }]}>
          <Text style={styles.playIcon}>▶</Text>
          <Text style={styles.waveform}>〰️〰️〰️〰️〰️</Text>
          <Text style={styles.voiceTime}>{message.duration}</Text>
        </Pressable>
      </View>
    );
  }

  const isEmpty = message.text.length === 0;

  return (
    <View style={styles.mamaRow}>
      <Text style={styles.mamaAvatarSmall}>{member.emoji}</Text>
      <Pressable
        style={[styles.mamaBubble, { backgroundColor: member.bgColor }]}
        onLongPress={onSpeak}
      >
        {isEmpty ? (
          <View style={styles.typingDots}>
            <Text style={styles.typingDotsText}>• • •</Text>
          </View>
        ) : (
          <>
            <Text style={styles.mamaText}>
              {message.text}
              {isStreaming ? <Text style={styles.cursor}>|</Text> : null}
            </Text>
            <View style={styles.msgFooter}>
              <Text style={styles.msgTime}>{message.time}</Text>
              {!isStreaming && message.text && (
                <Text style={styles.speakHint}>اضغط مطولاً للاستماع 🔊</Text>
              )}
            </View>
          </>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  flex: { flex: 1 },

  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 4,
  },
  backBtn: { padding: Spacing.sm },
  backText: { fontFamily: Fonts.bold, fontSize: 28, color: Colors.terracotta },
  headerCenter: {
    flex: 1,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  headerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  headerEmoji: { fontSize: 22 },
  headerPhoto: { width: 40, height: 40, borderRadius: 20 },
  headerName: { fontFamily: Fonts.bold, fontSize: 17, color: Colors.charcoal, textAlign: 'right' },
  headerStatus: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.green, textAlign: 'right' },
  callBtn: { padding: Spacing.sm },
  callEmoji: { fontSize: 22 },

  messageList: { padding: Spacing.md, gap: Spacing.md, paddingBottom: Spacing.sm },

  userRow: { alignItems: 'flex-start', marginBottom: Spacing.sm },
  userBubble: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.lg,
    borderBottomLeftRadius: 4,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    maxWidth: '78%',
  },
  userText: { fontFamily: Fonts.medium, fontSize: 16, color: Colors.white, textAlign: 'right', lineHeight: 24 },

  mamaRow: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: Spacing.sm, marginBottom: Spacing.sm },
  mamaAvatarSmall: { fontSize: 28 },
  mamaBubble: {
    borderRadius: Radius.lg,
    borderBottomRightRadius: 4,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    maxWidth: '78%',
    minWidth: 60,
    minHeight: 40,
  },
  mamaText: { fontFamily: Fonts.medium, fontSize: 16, color: Colors.charcoal, textAlign: 'right', lineHeight: 24 },
  cursor: { color: Colors.terracotta, fontFamily: Fonts.bold },
  msgTime: { fontFamily: Fonts.regular, fontSize: 11, color: Colors.brownLight, textAlign: 'left', marginTop: 4 },

  typingDots: { alignItems: 'center', justifyContent: 'center', minWidth: 50 },
  typingDotsText: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.brownLight, letterSpacing: 4 },
  msgFooter: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  speakHint: { fontFamily: Fonts.regular, fontSize: 10, color: Colors.brownLight },

  recordingOverlay: {
    backgroundColor: 'rgba(196, 84, 46, 0.95)',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  recordingEmoji: { fontSize: 32 },
  recordingText: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.white, textAlign: 'center' },
  recordingWave: { fontSize: 18 },
  recordingDots: {},
  voiceBtnActive: { backgroundColor: Colors.terracotta },
  voiceBtnDisabled: { opacity: 0.7 },

  errorBanner: {
    backgroundColor: '#FFF1EC',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0D0C0',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorBannerText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.brown,
    textAlign: 'right',
  },
  retryBtn: {
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#F0D0C0',
  },
  retryBtnText: { fontFamily: Fonts.semiBold, fontSize: 12, color: Colors.terracotta },

  voiceBubble: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderWidth: 1.5,
  },
  playIcon: { fontSize: 16, color: Colors.terracotta },
  waveform: { fontSize: 14 },
  voiceTime: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.brown },

  inputBar: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  voiceBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.creamDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceBtnEmoji: { fontSize: 22 },
  input: {
    flex: 1,
    backgroundColor: Colors.creamDark,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    fontFamily: Fonts.medium,
    color: Colors.charcoal,
    maxHeight: 120,
    minHeight: 44,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 4,
  },
  sendBtnDisabled: { backgroundColor: Colors.border, shadowOpacity: 0 },
  sendBtnText: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.white },
  voiceHintInline: {
    backgroundColor: Colors.white,
    color: Colors.brownLight,
    fontFamily: Fonts.regular,
    fontSize: 12,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
    textAlign: 'right',
  },
});
