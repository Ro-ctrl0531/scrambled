import { StyleSheet, View, Text, SafeAreaView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { User, Lock, Mail, Flame } from 'lucide-react-native';

import { Theme } from '@/constants/Theme';
import { registerPlayer } from '@/lib/auth';

export default function SignupScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!username || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    try {
      await registerPlayer(email, password, username);
      Alert.alert('Success', 'Account created!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') }
      ]);
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'Could not create account');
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

        <Text style={styles.welcomeText}>Create your profile</Text>

        <View style={styles.form}>
          <Text style={styles.label}>USERNAME</Text>
          <View style={styles.inputContainer}>
            <User size={18} color={Theme.colors.textDim} />
            <TextInput 
              style={styles.input}
              placeholder="WordNinja"
              placeholderTextColor={Theme.colors.textDim}
              autoCapitalize="none"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <View style={styles.inputContainer}>
            <Mail size={18} color={Theme.colors.textDim} />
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

          <Text style={styles.label}>CONFIRM PASSWORD</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={Theme.colors.textDim} />
            <TextInput 
              style={styles.input}
              placeholder="••••••••••••••"
              placeholderTextColor={Theme.colors.textDim}
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
          </View>

          <TouchableOpacity 
            style={[styles.primaryButton, loading && styles.buttonDisabled]}
            onPress={handleSignup}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              {loading ? 'Creating...' : 'Create Account'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace('/auth/login')}>
            <Text style={styles.footerLink}>Login</Text>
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
  primaryButton: {
    backgroundColor: Theme.colors.primary,
    height: 56,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Theme.spacing.m,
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
