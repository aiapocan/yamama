import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Fonts, Spacing, Radius } from '../../constants/theme';
import { COUNTRIES, type Country } from '../../constants/data';
import { useUserStore } from '../../store/userStore';

export default function CountryScreen() {
  const [selected, setSelected] = useState<Country | null>(null);
  const setCountry = useUserStore((s) => s.setCountry);

  const handleNext = () => {
    if (!selected) return;
    setCountry(selected);
    router.push('/onboarding/name');
  };

  return (
    <LinearGradient colors={[Colors.cream, Colors.creamDark]} style={styles.container}>
      <Pressable style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>‹ رجوع</Text>
      </Pressable>

      <View style={styles.header}>
        <Text style={styles.step}>١ من ٣</Text>
        <Text style={styles.title}>اختار بلدك</Text>
        <Text style={styles.subtitle}>عشان نحكي بهجتك وثقافتك</Text>
      </View>

      <View style={styles.progress}>
        <View style={[styles.progressBar, { flex: 1 }]} />
        <View style={[styles.progressBar, { flex: 2, backgroundColor: Colors.border }]} />
      </View>

      <FlatList
        data={COUNTRIES}
        keyExtractor={(item) => item.code}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, selected?.code === item.code && styles.cardSelected]}
            onPress={() => setSelected(item)}
          >
            <Text style={styles.flag}>{item.flag}</Text>
            <Text style={[styles.name, selected?.code === item.code && styles.nameSelected]}>
              {item.nameAr}
            </Text>
            {selected?.code === item.code && (
              <View style={styles.check}>
                <Text style={styles.checkText}>✓</Text>
              </View>
            )}
          </Pressable>
        )}
      />

      <View style={styles.footer}>
        <Pressable
          style={[styles.btn, !selected && styles.btnDisabled]}
          onPress={handleNext}
          disabled={!selected}
        >
          <Text style={styles.btnText}>التالي ←</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  back: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },
  backText: {
    fontFamily: Fonts.medium,
    fontSize: 16,
    color: Colors.brownLight,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    alignItems: 'flex-end',
  },
  step: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.brownLight,
    marginBottom: Spacing.xs,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    color: Colors.charcoal,
    textAlign: 'right',
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.brownLight,
    textAlign: 'right',
  },
  progress: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  progressBar: {
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.terracotta,
  },
  grid: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  card: {
    width: '47%',
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
    gap: Spacing.xs,
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardSelected: {
    borderColor: Colors.terracotta,
    backgroundColor: '#FFF8F5',
  },
  flag: { fontSize: 36 },
  name: {
    fontFamily: Fonts.semiBold,
    fontSize: 16,
    color: Colors.charcoal,
    textAlign: 'center',
  },
  nameSelected: { color: Colors.terracotta },
  check: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: Colors.white, fontSize: 12, fontFamily: Fonts.bold },
  footer: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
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
  btnText: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.white,
  },
});
