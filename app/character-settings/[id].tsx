import {
  View, Text, StyleSheet, ScrollView, Pressable, TextInput,
  Image, Platform, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useState, useRef, useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Audio } from 'expo-av';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { FAMILY_MEMBERS, DIALECT_STRINGS } from '../../constants/data';
import { useUserStore } from '../../store/userStore';
import { useCharacterStore, type CharacterTone, type ChatStyle } from '../../store/characterStore';

// ─── Data ────────────────────────────────────────────────────────────────────

const AVATAR_EMOJIS = [
  '👩‍🦳','👩‍🦱','👩‍🦰','👩','👩‍🦲',
  '👨‍🦳','👨‍🦱','👨‍🦰','👨','👨‍🦲',
  '👵','👴','🧓','👩‍💼','👨‍💼',
  '🧕','👲','🤶','🎅','🧑',
];

const TONE_OPTIONS: { value: CharacterTone; label: string; desc: string; emoji: string }[] = [
  { value: 'warm',   label: 'حنون جداً',    desc: 'دايماً يدلعك ويطمن عليك',   emoji: '🥰' },
  { value: 'normal', label: 'طبيعي',        desc: 'محبة وحكمة بتوازن',          emoji: '🙂' },
  { value: 'strict', label: 'صارم نوعاً',   desc: 'حنان مع نصايح جادة',        emoji: '🧐' },
];

const STYLE_OPTIONS: { value: ChatStyle; label: string; desc: string; emoji: string }[] = [
  { value: 'chatty', label: 'كلامجي',   desc: 'يحب يحكي ويطول الكلام', emoji: '💬' },
  { value: 'normal', label: 'عادي',     desc: 'ردود متوسطة ومناسبة',   emoji: '🗨️' },
  { value: 'brief',  label: 'مختصر',   desc: 'جملة أو جملتين وكفى',   emoji: '📌' },
];

const TOPIC_OPTIONS = [
  { key: 'food',     label: 'أكل وطبخ',    emoji: '🍲' },
  { key: 'advice',   label: 'نصايح',        emoji: '💡' },
  { key: 'religion', label: 'دين ودعاء',   emoji: '🤲' },
  { key: 'health',   label: 'صحة',          emoji: '💊' },
  { key: 'sports',   label: 'رياضة',        emoji: '⚽' },
  { key: 'news',     label: 'أخبار',        emoji: '📰' },
  { key: 'memories', label: 'ذكريات',       emoji: '📸' },
  { key: 'humor',    label: 'نكت وضحك',    emoji: '😂' },
];

// ─── Component ───────────────────────────────────────────────────────────────

export default function CharacterSettingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { dialect } = useUserStore();
  const { getSettings, updateSettings, resetSettings, generalInstructions, setGeneralInstructions } =
    useCharacterStore();

  const member    = FAMILY_MEMBERS.find((m) => m.id === id) ?? FAMILY_MEMBERS[0];
  const strings   = DIALECT_STRINGS[dialect];
  const label     = strings[member.role as keyof typeof strings];
  const baseLabel = typeof label === 'function' ? member.id : (label as string);

  const current = getSettings(id);

  // Form state
  const [nickname,      setNickname]      = useState(current.nickname);
  const [photoUri,      setPhotoUri]      = useState(current.photoUri);
  const [selectedEmoji, setSelectedEmoji] = useState(current.emoji || member.emoji);
  const [tone,          setTone]          = useState<CharacterTone>(current.tone);
  const [chatStyle,     setChatStyle]     = useState<ChatStyle>(current.chatStyle);
  const [topics,        setTopics]        = useState<string[]>(current.topics);
  const [actingNotes,   setActingNotes]   = useState(current.actingNotes);
  const [genInstr,      setGenInstr]      = useState(generalInstructions);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  // Voice recording state
  const [voiceUri,         setVoiceUri]         = useState(current.voiceUri);
  const [voiceDuration,    setVoiceDuration]     = useState(current.voiceDuration);
  const [recordingState,   setRecordingState]    = useState<'idle'|'recording'|'playing'|'processing'>('idle');
  const [recordingSeconds, setRecordingSeconds]  = useState(0);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const soundRef     = useRef<Audio.Sound | null>(null);
  const timerRef     = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => {
    soundRef.current?.unloadAsync();
    recordingRef.current?.stopAndUnloadAsync().catch(() => {});
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  // ── Photo picker ──────────────────────────────────────────────────────────

  const pickPhoto = async () => {
    if (Platform.OS === 'web') {
      // Web: trigger a hidden file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = () => {
        const file = input.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
          const uri = e.target?.result as string;
          if (uri) setPhotoUri(uri);
        };
        reader.readAsDataURL(file);
      };
      input.click();
      return;
    }
    const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const removePhoto = () => setPhotoUri('');

  // ── Voice recording ───────────────────────────────────────────────────────

  const startRecording = async () => {
    if (Platform.OS === 'web') {
      // Web: use MediaRecorder
      startWebRecording();
      return;
    }
    try {
      const { granted } = await Audio.requestPermissionsAsync();
      if (!granted) return;
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      recordingRef.current = recording;
      setRecordingState('recording');
      setRecordingSeconds(0);
      timerRef.current = setInterval(() => setRecordingSeconds((s) => s + 1), 1000);
    } catch (e) {
      console.error('Record start error', e);
    }
  };

  const stopRecording = async () => {
    if (Platform.OS === 'web') {
      stopWebRecording();
      return;
    }
    if (timerRef.current) clearInterval(timerRef.current);
    const rec = recordingRef.current;
    if (!rec) return;
    setRecordingState('processing');
    try {
      await rec.stopAndUnloadAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false });
      const uri = rec.getURI() ?? '';
      const status = await rec.getStatusAsync();
      const duration = Math.round((status as any).durationMillis / 1000) || recordingSeconds;
      recordingRef.current = null;
      setVoiceUri(uri);
      setVoiceDuration(duration);
    } catch (e) {
      console.error('Record stop error', e);
    } finally {
      setRecordingState('idle');
    }
  };

  const playVoice = async () => {
    if (!voiceUri) return;
    if (Platform.OS === 'web') {
      const audio = new window.Audio(voiceUri);
      setRecordingState('playing');
      audio.onended = () => setRecordingState('idle');
      audio.onerror = () => setRecordingState('idle');
      audio.play();
      return;
    }
    try {
      setRecordingState('playing');
      const { sound } = await Audio.Sound.createAsync({ uri: voiceUri });
      soundRef.current = sound;
      await sound.playAsync();
      sound.setOnPlaybackStatusUpdate((s) => {
        if ((s as any).didJustFinish) {
          setRecordingState('idle');
          sound.unloadAsync();
        }
      });
    } catch (e) {
      setRecordingState('idle');
    }
  };

  const stopPlaying = async () => {
    await soundRef.current?.stopAsync();
    setRecordingState('idle');
  };

  const deleteVoice = () => {
    setVoiceUri('');
    setVoiceDuration(0);
  };

  // Web MediaRecorder fallback
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startWebRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const dur = recordingSecondsRef.current;
        setVoiceUri(url);
        setVoiceDuration(dur);
        setRecordingState('idle');
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecordingState('recording');
      setRecordingSeconds(0);
      recordingSecondsRef.current = 0;
      timerRef.current = setInterval(() => {
        recordingSecondsRef.current += 1;
        setRecordingSeconds((s) => s + 1);
      }, 1000);
    } catch (e) {
      console.error('Web recording error', e);
    }
  };

  const recordingSecondsRef = useRef(0);

  const stopWebRecording = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRecordingState('processing');
    mediaRecorderRef.current?.stop();
  };

  // ── Save / reset ──────────────────────────────────────────────────────────

  const handleSave = () => {
    updateSettings(id, { nickname, photoUri, emoji: selectedEmoji, tone, chatStyle, topics, actingNotes, voiceUri, voiceDuration });
    setGeneralInstructions(genInstr);
    router.back();
  };

  const handleReset = () => {
    resetSettings(id);
    router.back();
  };

  const toggleTopic = (key: string) =>
    setTopics((prev) => prev.includes(key) ? prev.filter((t) => t !== key) : [...prev, key]);

  const displayName = nickname || baseLabel;

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>حفظ</Text>
        </Pressable>
        <Text style={styles.headerTitle}>إعدادات {displayName}</Text>
        <Pressable style={styles.closeBtn} onPress={() => router.back()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Avatar / Photo ── */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrap}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={[styles.avatarPhoto, { borderColor: member.color }]} />
            ) : (
              <View style={[styles.avatarEmojiBg, { backgroundColor: member.bgColor, borderColor: member.color }]}>
                <Text style={styles.avatarEmojiText}>{selectedEmoji}</Text>
              </View>
            )}
            {/* Edit pencil */}
            <Pressable style={styles.editBadge} onPress={() => !photoUri && setShowEmojiPicker(!showEmojiPicker)}>
              <Text style={styles.editBadgeText}>✎</Text>
            </Pressable>
          </View>

          {/* Photo buttons */}
          <View style={styles.photoActions}>
            <Pressable style={styles.photoBtn} onPress={pickPhoto}>
              <Text style={styles.photoBtnText}>📷 رفع صورة</Text>
            </Pressable>
            {photoUri && (
              <Pressable style={[styles.photoBtn, styles.photoBtnDanger]} onPress={removePhoto}>
                <Text style={[styles.photoBtnText, { color: Colors.terracotta }]}>🗑 حذف الصورة</Text>
              </Pressable>
            )}
          </View>
          <Text style={styles.avatarHint}>الصورة ستُعرض في المحادثة والشاشة الرئيسية — دائرية ١:١</Text>
        </View>

        {/* Emoji picker (shown when no photo) */}
        {showEmojiPicker && !photoUri && (
          <View style={styles.emojiPicker}>
            <Text style={styles.emojiPickerTitle}>اختر صورة رمزية</Text>
            <View style={styles.emojiGrid}>
              {AVATAR_EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  style={[styles.emojiOption, selectedEmoji === e && styles.emojiOptionSelected]}
                  onPress={() => { setSelectedEmoji(e); setShowEmojiPicker(false); }}
                >
                  <Text style={styles.emojiOptionText}>{e}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* ── Nickname ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الاسم المخصص</Text>
          <TextInput
            style={styles.input}
            value={nickname}
            onChangeText={setNickname}
            placeholder={`مثال: ${baseLabel} سهام`}
            placeholderTextColor={Colors.brownLight}
            textAlign="right"
            maxLength={20}
          />
          <Text style={styles.sectionHint}>اتركه فارغاً لاستخدام الاسم الافتراضي</Text>
        </View>

        {/* ── Voice sample ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎙️ صوت {displayName} الحقيقي</Text>
          <Text style={styles.sectionHint}>
            سجّل أو ارفع مقطع صوتي لـ{displayName} — سيُستخدم صوته في المحادثة والمكالمات
          </Text>

          {voiceUri ? (
            // Recorded voice preview
            <View style={styles.voicePreview}>
              <View style={styles.voicePreviewRight}>
                <Text style={styles.voicePreviewEmoji}>🔊</Text>
                <View>
                  <Text style={styles.voicePreviewName}>صوت {displayName}</Text>
                  <Text style={styles.voicePreviewDuration}>{voiceDuration}ث مسجّلة</Text>
                </View>
              </View>
              <View style={styles.voicePreviewActions}>
                {recordingState === 'playing' ? (
                  <Pressable style={styles.voiceActionBtn} onPress={stopPlaying}>
                    <Text style={styles.voiceActionBtnText}>⏹</Text>
                  </Pressable>
                ) : (
                  <Pressable style={styles.voiceActionBtn} onPress={playVoice}>
                    <Text style={styles.voiceActionBtnText}>▶</Text>
                  </Pressable>
                )}
                <Pressable style={[styles.voiceActionBtn, styles.voiceActionBtnDanger]} onPress={deleteVoice}>
                  <Text style={styles.voiceActionBtnText}>🗑</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* Record button */}
          <View style={styles.voiceRecordRow}>
            {recordingState === 'idle' && (
              <Pressable style={styles.recordBtn} onPress={startRecording}>
                <Text style={styles.recordBtnEmoji}>🎙️</Text>
                <Text style={styles.recordBtnText}>{voiceUri ? 'إعادة التسجيل' : 'ابدأ التسجيل'}</Text>
              </Pressable>
            )}

            {recordingState === 'recording' && (
              <Pressable style={[styles.recordBtn, styles.recordBtnActive]} onPress={stopRecording}>
                <View style={styles.recordingDot} />
                <Text style={[styles.recordBtnText, { color: Colors.white }]}>
                  ⏹ إيقاف ({recordingSeconds}ث)
                </Text>
              </Pressable>
            )}

            {recordingState === 'processing' && (
              <View style={[styles.recordBtn, { opacity: 0.7 }]}>
                <ActivityIndicator size="small" color={Colors.terracotta} />
                <Text style={styles.recordBtnText}>جاري المعالجة...</Text>
              </View>
            )}
          </View>

          <Text style={styles.voiceNote}>
            💡 سجّل {displayName} وهو يقول جملة أو جملتين — كلما كان المقطع أوضح كلما كان الصوت أدق
          </Text>
        </View>

        {/* ── Tone ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>طريقة التعامل</Text>
          <Text style={styles.sectionHint}>كيف يتحدث معك؟</Text>
          <View style={styles.optionsColumn}>
            {TONE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[styles.optionRow, tone === opt.value && styles.optionRowSelected]}
                onPress={() => setTone(opt.value)}
              >
                <View style={[styles.radio, tone === opt.value && styles.radioSelected]} />
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionLabel, tone === opt.value && styles.optionLabelSelected]}>
                    {opt.label}
                  </Text>
                  <Text style={styles.optionDesc}>{opt.desc}</Text>
                </View>
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── Chat style ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>أسلوب الكلام</Text>
          <Text style={styles.sectionHint}>طول الردود</Text>
          <View style={styles.optionsColumn}>
            {STYLE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                style={[styles.optionRow, chatStyle === opt.value && styles.optionRowSelected]}
                onPress={() => setChatStyle(opt.value)}
              >
                <View style={[styles.radio, chatStyle === opt.value && styles.radioSelected]} />
                <View style={styles.optionInfo}>
                  <Text style={[styles.optionLabel, chatStyle === opt.value && styles.optionLabelSelected]}>
                    {opt.label}
                  </Text>
                  <Text style={styles.optionDesc}>{opt.desc}</Text>
                </View>
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── Topics ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>المواضيع المفضلة</Text>
          <Text style={styles.sectionHint}>ايش يحب يتكلم فيه؟</Text>
          <View style={styles.topicsGrid}>
            {TOPIC_OPTIONS.map((t) => (
              <Pressable
                key={t.key}
                style={[styles.topicChip, topics.includes(t.key) && styles.topicChipSelected]}
                onPress={() => toggleTopic(t.key)}
              >
                <Text style={styles.topicEmoji}>{t.emoji}</Text>
                <Text style={[styles.topicLabel, topics.includes(t.key) && styles.topicLabelSelected]}>
                  {t.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* ── Acting notes (per character) ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎭 ملاحظات الشخصية</Text>
          <Text style={styles.sectionHint}>
            اكتب أي تفاصيل عن {displayName} — طريقة كلامه، عاداته، جملة يرددها، ذكرياتكم سوا
          </Text>
          <TextInput
            style={styles.notesInput}
            value={actingNotes}
            onChangeText={setActingNotes}
            placeholder={`مثال: ${baseLabel} دايماً تسأل عن الأكل أول شي، وبتقول "يا عيني عليك" كتير. تحب مسلسل نور وتذكره أحياناً...`}
            placeholderTextColor={Colors.brownLight}
            textAlign="right"
            multiline
            maxLength={500}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{actingNotes.length}/500</Text>
        </View>

        {/* ── General instructions (applies to all characters) ── */}
        <View style={[styles.section, styles.generalSection]}>
          <Text style={styles.sectionTitle}>📋 تعليمات عامة لكل العيلة</Text>
          <Text style={styles.sectionHint}>
            هذه التعليمات تُطبَّق على جميع أفراد العيلة — مثل لغة معينة، أو أشياء لا يذكرونها
          </Text>
          <TextInput
            style={styles.notesInput}
            value={genInstr}
            onChangeText={setGenInstr}
            placeholder="مثال: لا تذكر أبداً موضوع الطلاق. تكلم دايماً بالمصري. ما تسأل عن الشغل..."
            placeholderTextColor={Colors.brownLight}
            textAlign="right"
            multiline
            maxLength={400}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{genInstr.length}/400</Text>
        </View>

        {/* Reset */}
        <Pressable style={styles.resetBtn} onPress={handleReset}>
          <Text style={styles.resetBtnText}>إعادة الضبط الافتراضي لهذه الشخصية</Text>
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },

  header: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.charcoal },
  closeBtn: { padding: Spacing.sm },
  closeBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.brownLight },
  saveBtn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: 18,
  },
  saveBtnText: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.white },

  content: { padding: Spacing.lg, gap: Spacing.xl, paddingBottom: 60 },

  // Avatar
  avatarSection: { alignItems: 'center', gap: Spacing.md },
  avatarWrap: { position: 'relative' },
  avatarPhoto: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
  },
  avatarEmojiBg: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
  },
  avatarEmojiText: { fontSize: 56 },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    left: 2,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  editBadgeText: { fontSize: 14, color: Colors.white },
  photoActions: { flexDirection: 'row-reverse', gap: Spacing.sm },
  photoBtn: {
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  photoBtnDanger: { borderColor: Colors.terracotta },
  photoBtnText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.brown },
  avatarHint: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight, textAlign: 'center', maxWidth: 260 },

  // Emoji picker
  emojiPicker: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.md,
  },
  emojiPickerTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.charcoal, textAlign: 'right' },
  emojiGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: Spacing.sm },
  emojiOption: {
    width: 52, height: 52, borderRadius: Radius.md,
    backgroundColor: Colors.creamDark, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: 'transparent',
  },
  emojiOptionSelected: { borderColor: Colors.terracotta, backgroundColor: '#FFF0EB' },
  emojiOptionText: { fontSize: 28 },

  // Section
  section: { gap: Spacing.sm },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.charcoal, textAlign: 'right' },
  sectionHint: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, textAlign: 'right', lineHeight: 20 },

  input: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    fontFamily: Fonts.medium,
    color: Colors.charcoal,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },

  // Voice
  voicePreview: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: Colors.green,
  },
  voicePreviewRight: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  voicePreviewEmoji: { fontSize: 32 },
  voicePreviewName: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.charcoal, textAlign: 'right' },
  voicePreviewDuration: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight },
  voicePreviewActions: { flexDirection: 'row-reverse', gap: Spacing.sm },
  voiceActionBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.creamDark,
    alignItems: 'center', justifyContent: 'center',
  },
  voiceActionBtnDanger: { backgroundColor: '#FDEAE4' },
  voiceActionBtnText: { fontSize: 18 },

  voiceRecordRow: { alignItems: 'center' },
  recordBtn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.terracotta,
    width: '100%',
    justifyContent: 'center',
  },
  recordBtnActive: { backgroundColor: Colors.terracotta },
  recordBtnEmoji: { fontSize: 20 },
  recordBtnText: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.terracotta },
  recordingDot: {
    width: 12, height: 12, borderRadius: 6,
    backgroundColor: Colors.white,
  },
  voiceNote: {
    fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight,
    textAlign: 'right', lineHeight: 18,
    backgroundColor: '#FFFBF0',
    borderRadius: Radius.md,
    padding: Spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: Colors.gold,
  },

  // Options
  optionsColumn: { gap: Spacing.sm },
  optionRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: Colors.white, borderRadius: Radius.md,
    padding: Spacing.md, gap: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  optionRowSelected: { borderColor: Colors.terracotta, backgroundColor: '#FFF5F0' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: Colors.border },
  radioSelected: { borderColor: Colors.terracotta, backgroundColor: Colors.terracotta },
  optionInfo: { flex: 1, alignItems: 'flex-end', gap: 2 },
  optionLabel: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.charcoal },
  optionLabelSelected: { color: Colors.terracotta },
  optionDesc: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, textAlign: 'right' },
  optionEmoji: { fontSize: 24 },

  // Topics
  topicsGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: Spacing.sm },
  topicChip: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.xs,
    backgroundColor: Colors.white, borderRadius: Radius.full,
    paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  topicChipSelected: { borderColor: Colors.terracotta, backgroundColor: '#FFF5F0' },
  topicEmoji: { fontSize: 16 },
  topicLabel: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.brown },
  topicLabelSelected: { color: Colors.terracotta, fontFamily: Fonts.bold },

  // Notes
  notesInput: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    fontSize: 15,
    fontFamily: Fonts.medium,
    color: Colors.charcoal,
    borderWidth: 1.5,
    borderColor: Colors.border,
    minHeight: 120,
  },
  charCount: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight, textAlign: 'left' },

  generalSection: {
    backgroundColor: '#FFFBF0',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.goldLight,
  },

  // Reset
  resetBtn: {
    alignItems: 'center', paddingVertical: Spacing.md,
    borderRadius: Radius.full, borderWidth: 1, borderColor: Colors.border,
    backgroundColor: Colors.white,
  },
  resetBtnText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.brownLight },
});
