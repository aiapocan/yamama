import {
  View, Text, StyleSheet, ScrollView, Pressable, Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { useUserStore } from '../../store/userStore';
import { useChatStore } from '../../store/chatStore';
import { useCharacterStore } from '../../store/characterStore';
import { DIALECT_STRINGS, FAMILY_MEMBERS } from '../../constants/data';

export default function DashboardScreen() {
  const { name, dialect, country, isPremium } = useUserStore();
  const { histories } = useChatStore();
  const { getSettings } = useCharacterStore();
  const strings = DIALECT_STRINGS[dialect];

  const now = new Date();
  const hour = now.getHours();
  const greeting =
    hour < 12 ? strings.morningGreeting(name) :
    hour < 17 ? `أهلاً ${name} ❤️` :
    `مساء الخير يا ${name}`;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.countryBadge}>
            <Text style={styles.countryFlag}>{country?.flag ?? '🌍'}</Text>
            <Text style={styles.countryCode}>{country?.code ?? 'AR'}</Text>
          </Pressable>
          <View style={styles.headerRight}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.date}>{formatArabicDate(now)}</Text>
          </View>
        </View>

        {/* Family Row */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>عيلتك</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.familyRow}
            style={styles.familyScroll}
          >
            {FAMILY_MEMBERS.map((member) => {
              const label = strings[member.role as keyof typeof strings];
              const charSettings = getSettings(member.id);
              const displayLabel = charSettings.nickname || (typeof label === 'function' ? member.id : (label as string));
              const displayEmoji = charSettings.emoji || member.emoji;
              const photoUri = charSettings.photoUri;
              return (
                <Pressable
                  key={member.id}
                  style={styles.memberWrap}
                  onPress={() => {
                    const isLocked = member.locked && !isPremium;
                    if (isLocked) { router.push('/paywall'); return; }
                    router.push(`/chat/${member.id}`);
                  }}
                >
                  {(member.locked && !isPremium) ? (
                    <View style={[styles.avatarLocked]}>
                      {photoUri ? (
                        <Image source={{ uri: photoUri }} style={styles.avatarPhoto} />
                      ) : (
                        <Text style={styles.avatarEmoji}>{displayEmoji}</Text>
                      )}
                      <View style={styles.lockOverlay}>
                        <Text style={styles.lockText}>+</Text>
                      </View>
                    </View>
                  ) : (() => {
                    const hist = histories[member.id] ?? [];
                    const lastUserIdx = [...hist].reverse().findIndex((m) => m.isUser);
                    const unread = lastUserIdx > 0 ? lastUserIdx : hist.length === 0 ? member.unread : 0;
                    return (
                      <View style={[styles.avatarActive, { backgroundColor: member.bgColor, borderColor: member.color }]}>
                        {photoUri ? (
                          <Image source={{ uri: photoUri }} style={styles.avatarPhoto} />
                        ) : (
                          <Text style={styles.avatarEmoji}>{displayEmoji}</Text>
                        )}
                        {unread > 0 && (
                          <View style={styles.badge}>
                            <Text style={styles.badgeText}>{unread}</Text>
                          </View>
                        )}
                      </View>
                    );
                  })()}
                  <Text style={[styles.memberName, (member.locked && !isPremium) && styles.memberNameLocked]}>
                    {displayLabel}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Today Feed */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>اليوم</Text>
          <View style={styles.feed}>
            {FAMILY_MEMBERS.filter((m) => !m.locked || isPremium).map((member) => {
              const label = strings[member.role as keyof typeof strings];
              const charSettings = getSettings(member.id);
              const displayLabel = charSettings.nickname || (typeof label === 'function' ? member.id : (label as string));
              const displayEmoji = charSettings.emoji || member.emoji;
              const history = histories[member.id] ?? [];
              const lastMsg = history.length > 0 ? history[history.length - 1] : null;
              const preview = lastMsg?.text || member.lastMessage;
              const time = lastMsg?.time || member.lastMessageTime;
              const lastUserIdx = [...history].reverse().findIndex((m) => m.isUser);
              const unread = lastUserIdx > 0 ? lastUserIdx : history.length === 0 ? member.unread : 0;

              return (
                <Pressable
                  key={member.id}
                  style={unread > 0 ? styles.feedCardUnread : styles.feedCard}
                  onPress={() => router.push(`/chat/${member.id}`)}
                >
                  <View style={styles.feedHeader}>
                    <Text style={styles.feedTime}>{time}</Text>
                    <View style={styles.feedWho}>
                      {unread > 0 && <View style={styles.unreadDot} />}
                      <Text style={styles.feedName}>{displayLabel}</Text>
                      <Text style={styles.feedEmoji}>{displayEmoji}</Text>
                    </View>
                  </View>
                  {preview ? <Text style={styles.feedMsg} numberOfLines={2}>{preview}</Text> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Memories teaser */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ذكرياتك</Text>
          <View style={styles.memoriesCard}>
            <Text style={styles.memoriesEmoji}>📸</Text>
            <View style={styles.memoriesText}>
              <Text style={styles.memoriesTitle}>ماما باعتلك رسالة عيد ميلاد 🎂</Text>
              <Text style={styles.memoriesDate}>٣ أبريل ٢٠٢٦</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function formatArabicDate(date: Date): string {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return `${days[date.getDay()]}، ${date.getDate()} ${months[date.getMonth()]}`;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  scroll: { flex: 1 },
  content: { paddingBottom: 32 },

  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerRight: { alignItems: 'flex-end', flex: 1 },
  greeting: { fontFamily: Fonts.bold, fontSize: 22, color: Colors.charcoal, textAlign: 'right' },
  date: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, textAlign: 'right', marginTop: 2 },
  countryBadge: {
    backgroundColor: Colors.white,
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  countryFlag: { fontSize: 18 },
  countryCode: { fontFamily: Fonts.bold, fontSize: 13, color: Colors.brown },

  section: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.xl },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.charcoal, textAlign: 'right', marginBottom: Spacing.md },

  familyScroll: { marginHorizontal: -Spacing.lg },
  familyRow: { paddingHorizontal: Spacing.lg, gap: Spacing.md },
  memberWrap: { alignItems: 'center', gap: Spacing.xs },
  avatarActive: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    position: 'relative',
  },
  avatarLocked: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.creamDark,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    position: 'relative',
  },
  avatarEmoji: { fontSize: 34 },
  avatarPhoto: { width: 62, height: 62, borderRadius: 31 },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.unread,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.cream,
  },
  badgeText: { fontFamily: Fonts.bold, fontSize: 10, color: Colors.white },
  lockOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 34,
    backgroundColor: 'rgba(200,190,180,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockText: { fontFamily: Fonts.bold, fontSize: 24, color: Colors.white },
  memberName: { fontFamily: Fonts.semiBold, fontSize: 13, color: Colors.brown, textAlign: 'center' },
  memberNameLocked: { color: Colors.locked },

  feed: { gap: Spacing.md },
  feedCardUnread: {
    backgroundColor: '#FFF5F0',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.terracotta,
    gap: Spacing.sm,
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  feedCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  feedHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  feedWho: { flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.xs },
  feedEmoji: { fontSize: 20 },
  feedName: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.charcoal },
  feedTime: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.terracotta },
  feedMsg: { fontFamily: Fonts.regular, fontSize: 15, color: Colors.brown, textAlign: 'right', lineHeight: 22 },
  voicePill: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.terracottaLight,
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    alignSelf: 'flex-start',
  },
  voiceWave: { fontSize: 12, color: Colors.white },
  voiceDuration: { fontFamily: Fonts.medium, fontSize: 13, color: Colors.white },

  memoriesCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  memoriesEmoji: { fontSize: 36 },
  memoriesText: { flex: 1, alignItems: 'flex-end' },
  memoriesTitle: { fontFamily: Fonts.semiBold, fontSize: 15, color: Colors.charcoal, textAlign: 'right' },
  memoriesDate: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, marginTop: 2 },
});
