import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { FAMILY_MEMBERS, DIALECT_STRINGS } from '../../constants/data';
import { useUserStore } from '../../store/userStore';
import { useChatStore } from '../../store/chatStore';

// Milestone emojis based on message content keywords
function getMemoryEmoji(text: string): string {
  if (/عيد|ميلاد|مبروك/.test(text)) return '🎂';
  if (/تخرج|شهادة|نجح/.test(text)) return '🎓';
  if (/جدو|جدة|رحمة|فقد/.test(text)) return '💔';
  if (/رمضان|صيام|إفطار/.test(text)) return '🌙';
  if (/عيان|مريض|دكتور/.test(text)) return '🏥';
  if (/سفر|طيارة|رحلة/.test(text)) return '✈️';
  if (/شغل|وظيفة|ترقية/.test(text)) return '💼';
  if (/عيد الأضحى|عيد الفطر/.test(text)) return '🌟';
  if (/أحبك|حبيبي|قلبي/.test(text)) return '❤️';
  if (/صباح|يوم جديد/.test(text)) return '🌅';
  return '✨';
}

const STATIC_MEMORIES = [
  { id: 's1', emoji: '🎂', title: 'أول محادثة مع ماما', date: 'اليوم', member: '👩‍🦳', color: '#FDE8E0', memberId: 'mama' },
  { id: 's2', emoji: '☕', title: 'بابا سألك عن يومك', date: 'أمس', member: '👨‍🦳', color: '#F5E6D8', memberId: 'baba' },
  { id: 's3', emoji: '🫶', title: 'تيتا بعتلك دعواتها', date: 'هذا الأسبوع', member: '👵', color: '#E8F0E4', memberId: 'teta' },
];

export default function MemoriesScreen() {
  const { dialect } = useUserStore();
  const { histories } = useChatStore();
  const strings = DIALECT_STRINGS[dialect];

  // Build dynamic memories from real chat history
  const dynamicMemories: {
    id: string; emoji: string; title: string; date: string;
    member: string; color: string; memberId: string;
  }[] = [];

  FAMILY_MEMBERS.filter((m) => !m.locked).forEach((member) => {
    const history = histories[member.id] ?? [];
    const aiMessages = history.filter((msg) => !msg.isUser && msg.text.length > 20);

    // Pick the most meaningful AI messages as memories (first + last + a middle one)
    const picks: typeof aiMessages = [];
    if (aiMessages.length > 0) picks.push(aiMessages[0]);
    if (aiMessages.length > 2) picks.push(aiMessages[Math.floor(aiMessages.length / 2)]);
    if (aiMessages.length > 1) picks.push(aiMessages[aiMessages.length - 1]);

    const label = strings[member.role as keyof typeof strings];
    const displayLabel = typeof label === 'function' ? member.id : (label as string);

    picks.forEach((msg, i) => {
      const snippet = msg.text.slice(0, 40).replace(/\n/g, ' ');
      dynamicMemories.push({
        id: `${member.id}-${i}`,
        emoji: getMemoryEmoji(msg.text),
        title: `${displayLabel} قالت: "${snippet}..."`,
        date: msg.time,
        member: member.emoji,
        color: member.bgColor,
        memberId: member.id,
      });
    });
  });

  // Show dynamic memories if we have them, else show static
  const memories = dynamicMemories.length > 0 ? dynamicMemories : STATIC_MEMORIES;
  const totalConversations = FAMILY_MEMBERS.filter((m) => !m.locked)
    .reduce((sum, m) => sum + (histories[m.id]?.filter((msg) => msg.isUser)?.length ?? 0), 0);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>الذكريات 📸</Text>
        <Text style={styles.subtitle}>لحظات لا تُنسى مع عيلتك</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{totalConversations}</Text>
            <Text style={styles.statLabel}>رسالة أرسلتها</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>
              {FAMILY_MEMBERS.filter((m) => !m.locked && (histories[m.id]?.length ?? 0) > 0).length}
            </Text>
            <Text style={styles.statLabel}>محادثات نشطة</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{memories.length}</Text>
            <Text style={styles.statLabel}>ذكرى محفوظة</Text>
          </View>
        </View>

        {/* Memories list */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>لحظاتك ✨</Text>
          <View style={styles.list}>
            {memories.map((memory) => (
              <Pressable
                key={memory.id}
                style={[styles.card, { backgroundColor: memory.color }]}
                onPress={() => router.push(`/chat/${memory.memberId}`)}
              >
                <View style={styles.cardLeft}>
                  <View style={styles.memberAvatarWrap}>
                    <Text style={styles.memberEmoji}>{memory.member}</Text>
                  </View>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.memEmoji}>{memory.emoji}</Text>
                  <View style={styles.cardText}>
                    <Text style={styles.memTitle} numberOfLines={2}>{memory.title}</Text>
                    <Text style={styles.memDate}>{memory.date}</Text>
                  </View>
                </View>
                <Text style={styles.cardArrow}>‹</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Encouragement */}
        {totalConversations === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>💬</Text>
            <Text style={styles.emptyTitle}>ابدأ أول محادثة!</Text>
            <Text style={styles.emptyText}>
              كل كلمة تقولها لعيلتك تصبح ذكرى خالدة هنا
            </Text>
            <Pressable style={styles.startBtn} onPress={() => router.push('/chat/mama')}>
              <Text style={styles.startBtnText}>ابدأ مع ماما 👩‍🦳</Text>
            </Pressable>
          </View>
        )}

        {totalConversations > 0 && (
          <View style={styles.emptyHint}>
            <Text style={styles.emptyEmoji}>✨</Text>
            <Text style={styles.emptyText}>كلما تحدثت مع عيلتك، كلما تراكمت ذكرياتك</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.cream },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'flex-end',
  },
  title: { fontFamily: Fonts.bold, fontSize: 24, color: Colors.charcoal },
  subtitle: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.brownLight, marginTop: 2 },

  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 40 },

  statsRow: {
    flexDirection: 'row-reverse',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 2,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 2,
  },
  statNumber: { fontFamily: Fonts.bold, fontSize: 26, color: Colors.terracotta },
  statLabel: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight, textAlign: 'center' },

  section: { gap: Spacing.md },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.charcoal, textAlign: 'right' },
  list: { gap: Spacing.md },

  card: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLeft: {},
  memberAvatarWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberEmoji: { fontSize: 26 },
  cardBody: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.md },
  memEmoji: { fontSize: 26 },
  cardText: { flex: 1, alignItems: 'flex-end' },
  memTitle: { fontFamily: Fonts.semiBold, fontSize: 14, color: Colors.charcoal, textAlign: 'right', lineHeight: 20 },
  memDate: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight, marginTop: 2 },
  cardArrow: { fontFamily: Fonts.bold, fontSize: 22, color: Colors.brownLight },

  emptyState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.charcoal },
  emptyText: {
    fontFamily: Fonts.regular, fontSize: 14, color: Colors.brownLight,
    textAlign: 'center', lineHeight: 22, maxWidth: 240,
  },
  startBtn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
  },
  startBtnText: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.white },

  emptyHint: { alignItems: 'center', marginTop: Spacing.sm, gap: Spacing.sm },
});
