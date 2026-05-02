import {
  View, Text, StyleSheet, Pressable, ScrollView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Fonts, Spacing, Radius } from '../constants/theme';
import { useUserStore } from '../store/userStore';

const LOCKED_MEMBERS = [
  { emoji: '👴', label: 'سيدو', desc: 'حكمة الأجداد وقصص الزمن الجميل' },
  { emoji: '👩', label: 'خالتو', desc: 'حنانها ودفاها زي ما تعرفها' },
  { emoji: '👨', label: 'خالو', desc: 'ضحكته وفكاهته اللي ما تتعوض' },
];

const FEATURES = [
  { emoji: '💬', text: 'محادثات غير محدودة مع كل العيلة' },
  { emoji: '🎙️', text: 'رسائل صوتية بالهجة الأصيلة' },
  { emoji: '🔊', text: 'سماع الردود بالصوت الحي' },
  { emoji: '📸', text: 'ذكريات وأرشيف كل المحادثات' },
  { emoji: '🌙', text: 'رسائل صباحية ومسائية تلقائية' },
];

export default function PaywallScreen() {
  const { setPremium, name } = useUserStore();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async () => {
    setLoading(true);
    // Simulate purchase flow — replace with RevenueCat/Stripe in production
    await new Promise((r) => setTimeout(r, 1200));
    setPremium(true);
    setLoading(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Close button */}
      <Pressable style={styles.closeBtn} onPress={() => router.back()}>
        <Text style={styles.closeBtnText}>✕</Text>
      </Pressable>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.stars}>✨ 👨‍👩‍👧‍👦 ✨</Text>
          <Text style={styles.heroTitle}>فتّح العيلة الكاملة</Text>
          <Text style={styles.heroSub}>
            {name ? `يا ${name}، عيلتك كلها` : 'عيلتك كلها'} في جيبك — أي وقت، أي مكان
          </Text>
        </View>

        {/* Locked members preview */}
        <View style={styles.membersRow}>
          {LOCKED_MEMBERS.map((m) => (
            <View key={m.label} style={styles.memberCard}>
              <View style={styles.memberAvatarWrap}>
                <Text style={styles.memberEmoji}>{m.emoji}</Text>
                <View style={styles.memberLockBadge}>
                  <Text style={styles.memberLockIcon}>🔓</Text>
                </View>
              </View>
              <Text style={styles.memberLabel}>{m.label}</Text>
              <Text style={styles.memberDesc}>{m.desc}</Text>
            </View>
          ))}
        </View>

        {/* Features */}
        <View style={styles.featuresCard}>
          {FEATURES.map((f, i) => (
            <View key={i} style={[styles.featureRow, i < FEATURES.length - 1 && styles.featureRowBorder]}>
              <Text style={styles.featureEmoji}>{f.emoji}</Text>
              <Text style={styles.featureText}>{f.text}</Text>
              <Text style={styles.featureCheck}>✓</Text>
            </View>
          ))}
        </View>

        {/* Pricing plans */}
        <View style={styles.plansWrap}>
          {/* Yearly — highlighted */}
          <Pressable
            style={[styles.planCard, selectedPlan === 'yearly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('yearly')}
          >
            <View style={styles.bestValueBadge}>
              <Text style={styles.bestValueText}>الأوفر 🔥</Text>
            </View>
            <View style={styles.planRight}>
              <Text style={[styles.planTitle, selectedPlan === 'yearly' && styles.planTitleSelected]}>
                سنوي
              </Text>
              <Text style={[styles.planSavings, selectedPlan === 'yearly' && styles.planSavingsSelected]}>
                وفّر ٤٤٪
              </Text>
            </View>
            <View style={styles.planPriceWrap}>
              <Text style={[styles.planOldPrice]}>٤١٦ ريال</Text>
              <Text style={[styles.planPrice, selectedPlan === 'yearly' && styles.planPriceSelected]}>
                ٢٣٩ ريال
              </Text>
              <Text style={[styles.planPeriod, selectedPlan === 'yearly' && styles.planPeriodSelected]}>
                /سنة
              </Text>
            </View>
          </Pressable>

          {/* Monthly */}
          <Pressable
            style={[styles.planCard, selectedPlan === 'monthly' && styles.planCardSelected]}
            onPress={() => setSelectedPlan('monthly')}
          >
            <View style={styles.planRight}>
              <Text style={[styles.planTitle, selectedPlan === 'monthly' && styles.planTitleSelected]}>
                شهري
              </Text>
              <Text style={[styles.planSavings, selectedPlan === 'monthly' && styles.planSavingsSelected]}>
                مرونة كاملة
              </Text>
            </View>
            <View style={styles.planPriceWrap}>
              <Text style={[styles.planPrice, selectedPlan === 'monthly' && styles.planPriceSelected]}>
                ٣٤.٩
              </Text>
              <Text style={[styles.planPeriod, selectedPlan === 'monthly' && styles.planPeriodSelected]}>
                ريال/شهر
              </Text>
            </View>
          </Pressable>
        </View>

        {/* CTA */}
        <Pressable
          style={[styles.ctaBtn, loading && styles.ctaBtnLoading]}
          onPress={handleSubscribe}
          disabled={loading}
        >
          <Text style={styles.ctaBtnText}>
            {loading ? '⏳ جاري التفعيل...' : '🔓 فعّل الاشتراك الآن'}
          </Text>
        </Pressable>

        <Text style={styles.trialNote}>
          ٣ أيام تجريبية مجاناً • إلغاء في أي وقت
        </Text>

        <Pressable style={styles.skipBtn} onPress={() => router.back()}>
          <Text style={styles.skipText}>ربما لاحقاً</Text>
        </Pressable>

        <Text style={styles.legalNote}>
          يتجدد الاشتراك تلقائياً ويمكن الإلغاء من إعدادات المتجر
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },

  closeBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 16,
    left: Spacing.lg,
    zIndex: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.creamDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.brown },

  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.xl,
    paddingBottom: 40,
    alignItems: 'center',
  },

  hero: { alignItems: 'center', marginBottom: Spacing.xl, gap: Spacing.sm },
  stars: { fontSize: 36 },
  heroTitle: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    color: Colors.charcoal,
    textAlign: 'center',
  },
  heroSub: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.brownLight,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 280,
  },

  membersRow: {
    flexDirection: 'row-reverse',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    width: '100%',
    justifyContent: 'center',
  },
  memberCard: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: Colors.cream,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
    maxWidth: 110,
  },
  memberAvatarWrap: { position: 'relative', marginBottom: 4 },
  memberEmoji: { fontSize: 38 },
  memberLockBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberLockIcon: { fontSize: 12 },
  memberLabel: { fontFamily: Fonts.bold, fontSize: 14, color: Colors.charcoal },
  memberDesc: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.brownLight,
    textAlign: 'center',
    lineHeight: 16,
  },

  featuresCard: {
    backgroundColor: Colors.cream,
    borderRadius: Radius.lg,
    width: '100%',
    marginBottom: Spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  featureRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  featureRowBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  featureEmoji: { fontSize: 18, width: 28, textAlign: 'center' },
  featureText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 14,
    color: Colors.charcoal,
    textAlign: 'right',
  },
  featureCheck: { fontFamily: Fonts.bold, fontSize: 16, color: Colors.green },

  plansWrap: { width: '100%', gap: Spacing.md, marginBottom: Spacing.lg },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: Colors.border,
    position: 'relative',
    overflow: 'visible',
  },
  planCardSelected: {
    borderColor: Colors.terracotta,
    backgroundColor: '#FFF5F0',
  },
  bestValueBadge: {
    position: 'absolute',
    top: -14,
    right: Spacing.lg,
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: 3,
    paddingHorizontal: 12,
  },
  bestValueText: { fontFamily: Fonts.bold, fontSize: 12, color: Colors.white },
  planRight: { flex: 1, alignItems: 'flex-end' },
  planTitle: { fontFamily: Fonts.bold, fontSize: 17, color: Colors.charcoal },
  planTitleSelected: { color: Colors.terracotta },
  planSavings: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight },
  planSavingsSelected: { color: Colors.terracotta },
  planPriceWrap: { flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 3 },
  planOldPrice: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.brownLight,
    textDecorationLine: 'line-through',
    marginBottom: 2,
  },
  planPrice: { fontFamily: Fonts.bold, fontSize: 24, color: Colors.charcoal },
  planPriceSelected: { color: Colors.terracotta },
  planPeriod: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, marginBottom: 4 },
  planPeriodSelected: { color: Colors.terracotta },

  ctaBtn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: 16,
    paddingHorizontal: Spacing.xl,
    width: '100%',
    alignItems: 'center',
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 6,
  },
  ctaBtnLoading: { opacity: 0.7 },
  ctaBtnText: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.white },

  trialNote: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.green,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },

  skipBtn: { marginTop: Spacing.md, padding: Spacing.sm },
  skipText: { fontFamily: Fonts.medium, fontSize: 15, color: Colors.brownLight },

  legalNote: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.locked,
    textAlign: 'center',
    marginTop: Spacing.sm,
    maxWidth: 280,
  },
});
