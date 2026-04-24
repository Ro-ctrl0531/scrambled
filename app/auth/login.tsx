import { StyleSheet, View, Text, SafeAreaView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Lock, User, Flame } from 'lucide-react-native';

import { Theme } from '@/constants/Theme';
import { loginPlayer } from '@/lib/auth';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    
    setLoading(true);
    try {
      await loginPlayer(email, password);
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        <View style={styles.logoContainer}>
          <View style={styles.logoIcon}>
            <Flame size={28} color={Theme.colors.primary} />
          </View>
          <Text style={styles.logoTitle}>WordScramble</Text>
          <Text style={styles.logoSubtitle}>UNSCRAMBLE TO WIN</Text>
        </View>

        <Text style={styles.welcomeText}>Welcome back</Text>

        <View style={styles.form}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputContainer}>
            <User size={18} color={Theme.colors.textDim} />
            <TextInput 
              style={styles.input}
              placeholder="player@wordscramble.io"
              placeholderTextColor={Theme.colors.textDim}
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <Text style={styles.label}>PASSWORD</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={Theme.colors.textDim} />
            <TextInput 
              style={styles.input}
              placeholder="••••••••••••••"
              placeholderTextColor={Theme.colors.textDim}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity style={styles.forgotButton}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Text>
          </TouchableOpacity>

          <Text style={styles.altAuthText}>Or continue with</Text>
          <View style={styles.altAuthRow}>
            <TouchableOpacity style={styles.altButton}>
              <Text style={styles.altButtonText}>Google</Text>
            </TouchableOpacity>
          </View>
          
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don&apos;t have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/auth/signup')}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  content: {
    flex: 1,
    padding: Theme.spacing.l,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: Theme.spacing.xl,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: `${Theme.colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.s,
  },
  logoTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 28,
    color: Theme.colors.text,
    marginBottom: 4,
  },
  logoSubtitle: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.primary,
    letterSpacing: 2,
  },
  welcomeText: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 22,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.xl,
  },
  form: {
    width: '100%',
  },
  label: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.textDim,
    letterSpacing: 1,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderWidth: 1.5,
    borderColor: Theme.colors.surfaceHighlight,
    borderRadius: Theme.rounding.md,
    paddingHorizontal: Theme.spacing.m,
    height: 54,
    marginBottom: Theme.spacing.l,
    gap: 12,
    ...Theme.shadow.card,
  },
  input: {
    flex: 1,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 16,
    color: Theme.colors.text,
  },
  forgotButton: {
    alignSelf: 'flex-end',
    marginBottom: Theme.spacing.xl,
  },
  forgotText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 13,
    color: Theme.colors.primary,
  },
  primaryButton: {
    backgroundColor: Theme.colors.primary,
    height: 56,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.xl,
    ...Theme.shadow.elevated,
  },
  primaryButtonText: {
    fontFamily: Theme.fonts.headline,
    color: '#FFFFFF',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  altAuthText: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 13,
    color: Theme.colors.textDim,
    textAlign: 'center',
    marginBottom: Theme.spacing.m,
  },
  altAuthRow: {
    flexDirection: 'row',
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.xl,
  },
  altButton: {
    flex: 1,
    height: 50,
    backgroundColor: Theme.colors.surface,
    borderWidth: 1.5,
    borderColor: Theme.colors.surfaceHighlight,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    justifyContent: 'center',
    ...Theme.shadow.card,
  },
  altButtonText: {
    fontFamily: Theme.fonts.bodyBold,
    color: Theme.colors.text,
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: Theme.spacing.xl,
  },
  footerText: {
    fontFamily: Theme.fonts.body,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
  footerLink: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 14,
    color: Theme.colors.primary,
  },
});
