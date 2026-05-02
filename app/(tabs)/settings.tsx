import { View, Text, StyleSheet, ScrollView, Pressable, Switch } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { type Dialect } from '../../constants/data';
import { useUserStore } from '../../store/userStore';

export default function SettingsScreen() {
  const {
    name,
    country,
    dialect,
    setDialect,
    isPremium,
    notificationsEnabled,
    morningMessagesEnabled,
    nightMessagesEnabled,
    setNotificationsEnabled,
    setMorningMessagesEnabled,
    setNightMessagesEnabled,
  } = useUserStore();

  const DIALECTS: { value: Dialect; label: string; flag: string }[] = [
    { value: 'egyptian', label: 'مصري', flag: '🇪🇬' },
    { value: 'shami', label: 'شامي', flag: '🇱🇧' },
    { value: 'khaleeji', label: 'خليجي', flag: '🇸🇦' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>الإعدادات</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <Text style={styles.profileEmoji}>👤</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{name || 'المستخدم'}</Text>
            <Text style={styles.profileCountry}>{country?.flag} {country?.nameAr}</Text>
          </View>
          <Pressable style={styles.editBtn}>
            <Text style={styles.editBtnText}>تعديل</Text>
          </Pressable>
        </View>

        {/* Subscription */}
        <View style={styles.subCard}>
          <View style={styles.subLeft}>
            <Text style={[styles.subBadge, isPremium && styles.subBadgePremium]}>
              {isPremium ? 'مميز ✨' : 'مجاني'}
            </Text>
          </View>
          <View style={styles.subInfo}>
            <Text style={styles.subTitle}>الاشتراك الحالي</Text>
            <Text style={styles.subDesc}>
              {isPremium ? 'العيلة الكاملة مفتوحة 🎉' : 'ماما + بابا + تيتا متاحين'}
            </Text>
          </View>
          <Text style={styles.subEmoji}>{isPremium ? '👨‍👩‍👧‍👦' : '⭐'}</Text>
        </View>
        {!isPremium && (
          <Pressable style={styles.upgradeBtn} onPress={() => router.push('/paywall')}>
            <Text style={styles.upgradeBtnText}>🔓 فتح العيلة الكاملة — ٣٤.٩ ريال/شهر</Text>
          </Pressable>
        )}

        {/* Dialect */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الهجة</Text>
          <View style={styles.dialectRow}>
            {DIALECTS.map((d) => (
              <Pressable
                key={d.value}
                style={[styles.dialectBtn, dialect === d.value && styles.dialectBtnActive]}
                onPress={() => setDialect(d.value)}
              >
                <Text style={styles.dialectFlag}>{d.flag}</Text>
                <Text style={[styles.dialectLabel, dialect === d.value && styles.dialectLabelActive]}>
                  {d.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>الإشعارات</Text>
          <View style={styles.settingsList}>
            <SettingRow
              label="الإشعارات العامة"
              emoji="🔔"
              value={notificationsEnabled}
              onChange={setNotificationsEnabled}
            />
            <SettingRow
              label="رسالة الصباح"
              emoji="🌅"
              value={morningMessagesEnabled}
              onChange={setMorningMessagesEnabled}
            />
            <SettingRow
              label="رسالة الليل"
              emoji="🌙"
              value={nightMessagesEnabled}
              onChange={setNightMessagesEnabled}
            />
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>عن التطبيق</Text>
          <View style={styles.settingsList}>
            <LinkRow label="شروط الاستخدام" emoji="📄" />
            <LinkRow label="سياسة الخصوصية" emoji="🔒" />
            <LinkRow label="تواصل معنا" emoji="💌" />
          </View>
        </View>

        <Text style={styles.version}>يا ماما v1.0.0 — صنع بـ ❤️ للعرب</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingRow({
  label, emoji, value, onChange,
}: {
  label: string; emoji: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: Colors.terracottaLight }}
        thumbColor={Colors.white}
      />
      <View style={styles.rowLabel}>
        <Text style={styles.rowText}>{label}</Text>
        <Text style={styles.rowEmoji}>{emoji}</Text>
      </View>
    </View>
  );
}

function LinkRow({ label, emoji }: { label: string; emoji: string }) {
  return (
    <Pressable style={styles.row}>
      <Text style={styles.chevron}>›</Text>
      <View style={styles.rowLabel}>
        <Text style={styles.rowText}>{label}</Text>
        <Text style={styles.rowEmoji}>{emoji}</Text>
      </View>
    </Pressable>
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
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 48 },

  profileCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.creamDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileEmoji: { fontSize: 28 },
  profileInfo: { flex: 1, alignItems: 'flex-end', gap: 2 },
  profileName: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.charcoal },
  profileCountry: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.brownLight },
  editBtn: {
    backgroundColor: Colors.creamDark,
    borderRadius: Radius.full,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  editBtnText: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.brown },

  subCard: {
    backgroundColor: '#FFF8F0',
    borderRadius: Radius.md,
    padding: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.goldLight,
  },
  subEmoji: { fontSize: 28 },
  subInfo: { flex: 1, alignItems: 'flex-end' },
  subTitle: { fontFamily: Fonts.bold, fontSize: 15, color: Colors.charcoal },
  subDesc: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight },
  subLeft: {},
  subBadge: {
    backgroundColor: Colors.gold,
    borderRadius: Radius.full,
    paddingVertical: 4,
    paddingHorizontal: 12,
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.white,
    overflow: 'hidden',
  },
  subBadgePremium: {
    backgroundColor: Colors.terracotta,
  },
  upgradeBtn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 5,
  },
  upgradeBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.white },

  section: { gap: Spacing.md },
  sectionTitle: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.brown, textAlign: 'right' },
  settingsList: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },

  dialectRow: { flexDirection: 'row-reverse', gap: Spacing.sm },
  dialectBtn: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  dialectBtnActive: { borderColor: Colors.terracotta, backgroundColor: '#FFF5F0' },
  dialectFlag: { fontSize: 24 },
  dialectLabel: { fontFamily: Fonts.medium, fontSize: 14, color: Colors.brown },
  dialectLabelActive: { color: Colors.terracotta, fontFamily: Fonts.bold },

  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLabel: { flex: 1, flexDirection: 'row-reverse', alignItems: 'center', gap: Spacing.sm },
  rowEmoji: { fontSize: 20 },
  rowText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.charcoal, flex: 1, textAlign: 'right' },
  chevron: { fontFamily: Fonts.bold, fontSize: 22, color: Colors.brownLight },

  version: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.brownLight,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
