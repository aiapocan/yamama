import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { FAMILY_MEMBERS, DIALECT_STRINGS } from '../../constants/data';
import { useUserStore } from '../../store/userStore';
import { useChatStore } from '../../store/chatStore';

export default function ChatsScreen() {
  const { dialect, isPremium } = useUserStore();
  const { histories } = useChatStore();
  const strings = DIALECT_STRINGS[dialect];

  // Show all members — locked ones are accessible in premium
  const members = FAMILY_MEMBERS.map((m) => ({
    ...m,
    locked: m.locked && !isPremium,
  }));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>المحادثات</Text>
      </View>

      {!isPremium && (
        <Pressable style={styles.premiumBanner} onPress={() => router.push('/paywall')}>
          <Text style={styles.premiumBannerEmoji}>✨</Text>
          <Text style={styles.premiumBannerText}>فتّح سيدو، خالو وخالتو مع العضوية المميزة</Text>
          <Text style={styles.premiumBannerArrow}>‹</Text>
        </Pressable>
      )}

      <FlatList
        data={members}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const label = strings[item.role as keyof typeof strings];
          const displayLabel = typeof label === 'function' ? item.id : (label as string);

          const history = histories[item.id] ?? [];
          const lastMsg = history.length > 0 ? history[history.length - 1] : null;
          const preview = lastMsg?.text || item.lastMessage;
          const time = lastMsg?.time || item.lastMessageTime;
          const lastUserIdx = [...history].reverse().findIndex((m) => m.isUser);
          const unreadCount = lastUserIdx > 0 ? lastUserIdx : history.length === 0 ? item.unread : 0;

          if (item.locked) {
            return (
              <Pressable
                style={styles.rowLocked}
                onPress={() => router.push('/paywall')}
              >
                <View style={styles.rowLeft}>
                  <Text style={styles.lockIcon}>🔒</Text>
                </View>
                <View style={styles.rowCenter}>
                  <Text style={styles.nameLocked}>{displayLabel}</Text>
                  <Text style={styles.previewLocked}>يتطلب العضوية المميزة ✨</Text>
                </View>
                <View style={[styles.avatar, styles.avatarLocked]}>
                  <Text style={styles.avatarEmoji}>{item.emoji}</Text>
                </View>
              </Pressable>
            );
          }

          return (
            <Pressable
              style={styles.row}
              onPress={() => router.push(`/chat/${item.id}`)}
            >
              <View style={styles.rowLeft}>
                {unreadCount > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{unreadCount}</Text>
                  </View>
                )}
                <Text style={styles.time}>{time}</Text>
              </View>
              <View style={styles.rowCenter}>
                <Text style={[styles.name, unreadCount > 0 && styles.nameUnread]}>{displayLabel}</Text>
                <Text style={styles.preview} numberOfLines={1}>{preview}</Text>
              </View>
              <View style={[styles.avatar, { backgroundColor: item.bgColor, borderColor: item.color }]}>
                <Text style={styles.avatarEmoji}>{item.emoji}</Text>
              </View>
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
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
  },
  title: { fontFamily: Fonts.bold, fontSize: 24, color: Colors.charcoal, textAlign: 'right' },

  premiumBanner: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: '#FFF5F0',
    borderBottomWidth: 1,
    borderBottomColor: '#F0D0C0',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  premiumBannerEmoji: { fontSize: 16 },
  premiumBannerText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.terracotta,
    textAlign: 'right',
  },
  premiumBannerArrow: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.terracotta },

  list: { paddingVertical: Spacing.sm },

  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.white,
    gap: Spacing.md,
  },
  rowLocked: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.white,
    gap: Spacing.md,
    opacity: 0.65,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
  },
  avatarLocked: {
    backgroundColor: Colors.creamDark,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  avatarEmoji: { fontSize: 28 },

  rowCenter: { flex: 1, alignItems: 'flex-end', gap: 2 },
  name: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.charcoal, textAlign: 'right' },
  nameUnread: { fontFamily: Fonts.bold, color: Colors.terracotta },
  nameLocked: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.locked, textAlign: 'right' },
  preview: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.brownLight, textAlign: 'right' },
  previewLocked: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.terracotta, textAlign: 'right' },

  rowLeft: { alignItems: 'center', gap: Spacing.xs, minWidth: 36 },
  time: { fontFamily: Fonts.regular, fontSize: 12, color: Colors.brownLight, textAlign: 'center' },
  lockIcon: { fontSize: 18 },
  badge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.unread,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontFamily: Fonts.bold, fontSize: 11, color: Colors.white },
  separator: { height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.lg },
});
