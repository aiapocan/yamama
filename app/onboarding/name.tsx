import { View, Text, StyleSheet, TextInput, Pressable, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { useUserStore } from '../../store/userStore';

export default function NameScreen() {
  const [name, setName] = useState('');
  const setStoreName = useUserStore((s) => s.setName);

  const handleNext = () => {
    if (!name.trim()) return;
    setStoreName(name.trim());
    router.push('/onboarding/meet');
  };

  return (
    <LinearGradient colors={[Colors.cream, Colors.creamDark]} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.inner}
      >
        <Pressable style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ رجوع</Text>
        </Pressable>

        <View style={styles.header}>
          <Text style={styles.step}>٢ من ٣</Text>
          <Text style={styles.title}>ما اسمك؟</Text>
          <Text style={styles.subtitle}>ماما تحب تناديك باسمك ❤️</Text>
        </View>

        <View style={styles.progress}>
          <View style={[styles.progressBar, { flex: 2 }]} />
          <View style={[styles.progressBar, { flex: 1, backgroundColor: Colors.border }]} />
        </View>

        <View style={styles.inputContainer}>
          <View style={styles.mamaHint}>
            <Text style={styles.mamaEmoji}>👩‍🦳</Text>
            <View style={styles.bubble}>
              <Text style={styles.bubbleText}>شو اسمك حبيبي؟</Text>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="اكتب اسمك هنا..."
            placeholderTextColor={Colors.brownLight}
            value={name}
            onChangeText={setName}
            textAlign="right"
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleNext}
            maxLength={30}
          />
        </View>

        <View style={styles.footer}>
          <Pressable
            style={[styles.btn, !name.trim() && styles.btnDisabled]}
            onPress={handleNext}
            disabled={!name.trim()}
          >
            <Text style={styles.btnText}>تعرّف على العيلة ←</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1, paddingTop: 60 },
  back: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  backText: { fontFamily: Fonts.medium, fontSize: 16, color: Colors.brownLight },
  header: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.md, alignItems: 'flex-end' },
  step: { fontFamily: Fonts.regular, fontSize: 13, color: Colors.brownLight, marginBottom: Spacing.xs },
  title: { fontFamily: Fonts.bold, fontSize: 28, color: Colors.charcoal, textAlign: 'right' },
  subtitle: { fontFamily: Fonts.regular, fontSize: 15, color: Colors.brownLight, textAlign: 'right' },
  progress: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  progressBar: { height: 4, borderRadius: Radius.full, backgroundColor: Colors.terracotta },
  inputContainer: { flex: 1, paddingHorizontal: Spacing.lg },
  mamaHint: {
    flexDirection: 'row-reverse',
    alignItems: 'flex-end',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  mamaEmoji: { fontSize: 48 },
  bubble: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderBottomRightRadius: 4,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
    maxWidth: '75%',
  },
  bubbleText: { fontFamily: Fonts.semiBold, fontSize: 18, color: Colors.charcoal, textAlign: 'right' },
  input: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    fontSize: 20,
    fontFamily: Fonts.medium,
    color: Colors.charcoal,
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  footer: { padding: Spacing.lg, paddingBottom: 40 },
  btn: {
    backgroundColor: Colors.terracotta,
    borderRadius: Radius.full,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    shadowColor: Colors.terracotta,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
  btnDisabled: { backgroundColor: Colors.border, shadowOpacity: 0 },
  btnText: { fontFamily: Fonts.bold, fontSize: 18, color: Colors.white },
});
