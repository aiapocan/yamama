import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';

const { height } = Dimensions.get('window');

export default function WelcomeScreen() {
  return (
    <LinearGradient
      colors={[Colors.cream, Colors.creamDark, '#F0E0C8']}
      style={styles.container}
    >
      <View style={styles.decorTop}>
        <Text style={styles.decorCircle}>❀</Text>
        <Text style={styles.decorCircle2}>✦</Text>
      </View>

      <View style={styles.hero}>
        <View style={styles.emojiRing}>
          <Text style={styles.heroEmoji}>👩‍🦳</Text>
        </View>
        <Text style={styles.appName}>يا ماما</Text>
        <Text style={styles.tagline}>عيلتك دايماً موجودة</Text>
      </View>

      <View style={styles.features}>
        <Feature emoji="💬" text="محادثات بالهجة بتاعتك" />
        <Feature emoji="🎙️" text="رسائل صوتية بأصوات طبيعية" />
        <Feature emoji="❤️" text="اشتغل بدون إنترنت في أي وقت" />
      </View>

      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed]}
          onPress={() => router.push('/onboarding/country')}
        >
          <Text style={styles.btnText}>ابدأ</Text>
        </Pressable>
        <Text style={styles.terms}>
          بالاستمرار توافق على{' '}
          <Text style={styles.link}>شروط الاستخدام</Text>
        </Text>
      </View>

      <View style={styles.decorBottom}>
        <Text style={styles.arabicOrnament}>﷽</Text>
      </View>
    </LinearGradient>
  );
}

function Feature({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={styles.feature}>
      <Text style={styles.featureEmoji}>{emoji}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: 40,
  },
  decorTop: {
    position: 'absolute',
    top: 50,
    left: 20,
    flexDirection: 'row',
    gap: 12,
  },
  decorCircle: {
    fontSize: 32,
    color: Colors.gold,
    opacity: 0.4,
  },
  decorCircle2: {
    fontSize: 24,
    color: Colors.terracotta,
    opacity: 0.3,
  },
  hero: {
    alignItems: 'center',
    marginTop: height * 0.06,
    marginBottom: Spacing.xl,
  },
  emojiRing: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 10,
    marginBottom: Spacing.lg,
  },
  heroEmoji: {
    fontSize: 56,
  },
  appName: {
    fontFamily: Fonts.bold,
    fontSize: 42,
    color: Colors.terracotta,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: Fonts.medium,
    fontSize: 18,
    color: Colors.brownLight,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  features: {
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  feature: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  featureEmoji: {
    fontSize: 24,
  },
  featureText: {
    fontFamily: Fonts.medium,
    fontSize: 16,
    color: Colors.charcoal,
    flex: 1,
    textAlign: 'right',
  },
  footer: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  btn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: 64,
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  btnPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.97 }],
  },
  btnText: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.white,
    textAlign: 'center',
  },
  terms: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.brownLight,
    textAlign: 'center',
  },
  link: {
    color: Colors.terracotta,
    fontFamily: Fonts.medium,
  },
  decorBottom: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  arabicOrnament: {
    fontSize: 14,
    color: Colors.gold,
    opacity: 0.3,
    fontFamily: Fonts.regular,
  },
});
