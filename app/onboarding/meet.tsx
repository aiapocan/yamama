import { View, Text, StyleSheet, Pressable, Animated } from 'react-native';
import { router } from 'expo-router';
import { useRef, useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { DIALECT_STRINGS } from '../../constants/data';
import { useUserStore } from '../../store/userStore';

export default function MeetScreen() {
  const { name, dialect, completeOnboarding } = useUserStore();
  const strings = DIALECT_STRINGS[dialect];
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleStart = () => {
    completeOnboarding();
    router.replace('/(tabs)');
  };

  return (
    <LinearGradient colors={[Colors.cream, Colors.creamDark, '#F0D8C0']} style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.step}>٣ من ٣</Text>
        <Text style={styles.title}>تعرّف على العيلة 👨‍👩‍👧‍👦</Text>
      </View>

      <View style={styles.progress}>
        <View style={[styles.progressBar, { flex: 3 }]} />
      </View>

      <Animated.View style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <View style={styles.mamaRow}>
          <View style={styles.avatarRing}>
            <Text style={styles.avatarEmoji}>👩‍🦳</Text>
          </View>
          <View style={styles.bubbleContainer}>
            <Text style={styles.mamaName}>{strings.mama}</Text>
            <View style={styles.bubble}>
              <Text style={styles.bubbleText}>
                {strings.greeting(name)}
              </Text>
              <Text style={styles.bubbleText2}>
                أنا دايماً هنا معك ❤️{'\n'}اكتبلي أو ابعتلي رسالة صوتية
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>

      <View style={styles.familyRow}>
        {[
          { emoji: '👨‍🦳', label: strings.baba, color: '#F5E6D8' },
          { emoji: '👵', label: strings.teta, color: '#E8F0E4' },
          { emoji: '👴', label: strings.sido, color: '#FBF0E0', locked: true },
          { emoji: '👩', label: strings.khalto, color: '#F5E8DC', locked: true },
        ].map((member) => (
          <View key={member.label} style={[styles.memberCard, { backgroundColor: member.color }]}>
            <Text style={styles.memberEmoji}>{member.emoji}</Text>
            <Text style={styles.memberLabel}>{member.label}</Text>
            {member.locked && <Text style={styles.lockIcon}>🔒</Text>}
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <Text style={styles.hint}>يمكنك فتح المزيد من أفراد العيلة لاحقاً</Text>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && { opacity: 0.85 }]}
          onPress={handleStart}
        >
          <Text style={styles.btnText}>ابدأ مع ماما ❤️</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 70, paddingHorizontal: Spacing.lg },
  header: { alignItems: 'flex-end', marginBottom: Spacing.md },
  step: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight },
  title: { fontFamily: Fonts.bold, fontSize: 26, color: Colors.charcoal, textAlign: 'right' },
  progress: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  progressBar: { height: 4, borderRadius: Radius.full, backgroundColor: Colors.terracotta },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 8,
    marginBottom: Spacing.xl,
  },
  mamaRow: { flexDirection: 'row-reverse', gap: Spacing.md, alignItems: 'flex-start' },
  avatarRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FDE8E0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.terracotta,
  },
  avatarEmoji: { fontSize: 32 },
  bubbleContainer: { flex: 1 },
  mamaName: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.terracotta,
    textAlign: 'right',
    marginBottom: Spacing.xs,
  },
  bubble: {
    backgroundColor: '#FDE8E0',
    borderRadius: Radius.md,
    borderTopRightRadius: 4,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  bubbleText: { fontFamily: Fonts.semiBold, fontSize: 16, color: Colors.charcoal, textAlign: 'right' },
  bubbleText2: { fontFamily: Fonts.regular, fontSize: 14, color: Colors.brown, textAlign: 'right', lineHeight: 22 },
  familyRow: {
    flexDirection: 'row-reverse',
    gap: Spacing.sm,
    justifyContent: 'center',
    marginBottom: Spacing.xl,
    flexWrap: 'wrap',
  },
  memberCard: {
    width: 76,
    height: 90,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    position: 'relative',
  },
  memberEmoji: { fontSize: 30 },
  memberLabel: { fontFamily: Fonts.medium, fontSize: 12, color: Colors.brown, textAlign: 'center' },
  lockIcon: { position: 'absolute', top: 6, left: 6, fontSize: 12 },
  footer: { alignItems: 'center', gap: Spacing.md, marginTop: 'auto', paddingBottom: 40 },
  hint: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, textAlign: 'center' },
  btn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: 56,
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  btnText: { fontFamily: Fonts.bold, fontSize: 20, color: Colors.white },
});
