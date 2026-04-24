import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, Alert, Image, Modal, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Flame, LogOut, ChevronRight, User, Bell, Palette, Edit3, Award, Star, Zap, Target } from 'lucide-react-native';
import { useEffect, useState } from 'react';

import { Theme } from '@/constants/Theme';
import { getTier } from '@/contexts/GameContext';
import { auth, getPlayerProfile, PlayerProfile, logoutPlayer, updatePlayerAvatar } from '@/lib/auth';
import { goOffline } from '@/lib/presence';
import { AVATARS, AvatarId } from '@/constants/Avatars';

export default function ProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [isAvatarModalVisible, setIsAvatarModalVisible] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (auth.currentUser) {
        const data = await getPlayerProfile(auth.currentUser.uid);
        setProfile(data);
      }
    };
    loadProfile();
  }, []);

  const tier = profile ? getTier(profile.rating) : getTier(1000);
  const rating = profile?.rating || 1000;

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Logout', 
        style: 'destructive',
        onPress: async () => {
          if (auth.currentUser) {
            goOffline(auth.currentUser.uid);
          }
          await logoutPlayer();
          router.replace('/auth/login');
        } 
      },
    ]);
  };

  const handleSelectAvatar = async (avatarId: string) => {
    if (auth.currentUser && profile) {
      setProfile({ ...profile, avatar: avatarId });
      setIsAvatarModalVisible(false);
      try {
        await updatePlayerAvatar(auth.currentUser.uid, avatarId);
      } catch (error) {
        console.error('Failed to update avatar', error);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Flame size={22} color={Theme.colors.primary} />
            <Text style={styles.logoText}>WordScramble</Text>
          </View>
          <View style={styles.eloBadge}>
            <Text style={styles.eloText}>{rating}</Text>
            <Flame size={14} color={Theme.colors.primary} />
          </View>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <TouchableOpacity 
            onPress={() => setIsAvatarModalVisible(true)}
            style={styles.avatarContainer}
          >
            <View style={[styles.avatarCircle, { borderColor: Theme.colors.accent }]}>
              {profile?.avatar && AVATARS[profile.avatar as AvatarId] ? (
                <Image 
                  source={AVATARS[profile.avatar as AvatarId]} 
                  style={{ width: '100%', height: '100%', borderRadius: 48 }}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {profile?.username?.charAt(0).toUpperCase() || 'U'}
                </Text>
              )}
            </View>
            <View style={styles.editBadge}>
              <Edit3 size={12} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          
          <Text style={styles.username}>{profile?.username || 'Unknown'}</Text>
          <View style={styles.tierBadge}>
            <Text style={styles.tierText}>{tier.name.toUpperCase()} WORDSMITH</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${Theme.colors.primary}15` }]}>
              <Trophy size={18} color={Theme.colors.primary} />
            </View>
            <Text style={styles.statLabel}>GAMES WON</Text>
            <Text style={styles.statValue}>{profile?.wins || 0}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${Theme.colors.warning}15` }]}>
              <Zap size={18} color={Theme.colors.warning} />
            </View>
            <Text style={styles.statLabel}>STREAK</Text>
            <Text style={styles.statValue}>{profile?.currentStreak || 0} Days</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIconBg, { backgroundColor: `${Theme.colors.secondary}15` }]}>
              <Target size={18} color={Theme.colors.secondary} />
            </View>
            <Text style={styles.statLabel}>MASTERY</Text>
            <Text style={styles.statValue}>{rating.toLocaleString()}</Text>
          </View>
        </View>

        {/* Badges Earned */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Badges Earned</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.badgesRow}>
          <View style={styles.badgeItem}>
            <View style={[styles.badgeCircle, { backgroundColor: `${Theme.colors.primary}15` }]}>
              <Award size={22} color={Theme.colors.primary} />
            </View>
            <Text style={styles.badgeLabel}>Scramble King</Text>
          </View>
          <View style={styles.badgeItem}>
            <View style={[styles.badgeCircle, { backgroundColor: `${Theme.colors.secondary}15` }]}>
              <Star size={22} color={Theme.colors.secondary} />
            </View>
            <Text style={styles.badgeLabel}>First Plays</Text>
          </View>
          <View style={styles.badgeItem}>
            <View style={[styles.badgeCircle, { backgroundColor: `${Theme.colors.accent}15` }]}>
              <Zap size={22} color={Theme.colors.accent} />
            </View>
            <Text style={styles.badgeLabel}>Perfect Win</Text>
          </View>
        </View>

        {/* Account Settings */}
        <Text style={styles.settingsLabel}>ACCOUNT SETTINGS</Text>

        <View style={styles.settingsCard}>
          <TouchableOpacity style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: `${Theme.colors.primary}15` }]}>
              <User size={18} color={Theme.colors.primary} />
            </View>
            <Text style={styles.settingsText}>Edit Profile</Text>
            <ChevronRight size={18} color={Theme.colors.textDim} />
          </TouchableOpacity>

          <View style={styles.settingsDivider} />

          <TouchableOpacity style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: `${Theme.colors.danger}15` }]}>
              <Bell size={18} color={Theme.colors.danger} />
            </View>
            <Text style={styles.settingsText}>Notifications</Text>
            <View style={styles.settingsRight}>
              <Text style={styles.settingsRightText}>On</Text>
              <ChevronRight size={18} color={Theme.colors.textDim} />
            </View>
          </TouchableOpacity>

          <View style={styles.settingsDivider} />

          <TouchableOpacity style={styles.settingsItem}>
            <View style={[styles.settingsIcon, { backgroundColor: `${Theme.colors.secondary}15` }]}>
              <Palette size={18} color={Theme.colors.secondary} />
            </View>
            <Text style={styles.settingsText}>Game Theme</Text>
            <ChevronRight size={18} color={Theme.colors.textDim} />
          </TouchableOpacity>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={18} color={Theme.colors.primary} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Avatar Modal */}
      <Modal
        visible={isAvatarModalVisible}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Avatar</Text>
            <View style={styles.avatarGrid}>
              {Object.entries(AVATARS).map(([id, source]) => (
                <TouchableOpacity
                  key={id}
                  style={[
                    styles.avatarOption,
                    profile?.avatar === id && styles.avatarOptionSelected
                  ]}
                  onPress={() => handleSelectAvatar(id)}
                >
                  <Image source={source} style={styles.avatarImage} />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setIsAvatarModalVisible(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// Trophy icon imported inline for stats
function Trophy({ size, color }: { size: number; color: string }) {
  return <Award size={size} color={color} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.l,
    paddingTop: Theme.spacing.m,
    paddingBottom: Theme.spacing.s,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 20,
    color: Theme.colors.text,
  },
  eloBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${Theme.colors.primary}15`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.rounding.pill,
  },
  eloText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 13,
    color: Theme.colors.primary,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
    paddingHorizontal: Theme.spacing.m,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: Theme.spacing.m,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    borderWidth: 3,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 36,
    color: Theme.colors.textDim,
  },
  editBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Theme.colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Theme.colors.background,
  },
  username: {
    fontFamily: Theme.fonts.headline,
    fontSize: 22,
    color: Theme.colors.text,
    marginBottom: 6,
  },
  tierBadge: {
    backgroundColor: `${Theme.colors.accent}15`,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: Theme.rounding.pill,
  },
  tierText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.accent,
    letterSpacing: 1,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.l,
    gap: Theme.spacing.s,
    marginBottom: Theme.spacing.l,
  },
  statCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.m,
    borderRadius: Theme.rounding.lg,
    alignItems: 'center',
    ...Theme.shadow.card,
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 9,
    color: Theme.colors.textDim,
    letterSpacing: 0.5,
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontFamily: Theme.fonts.headline,
    fontSize: 18,
    color: Theme.colors.text,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.l,
    marginBottom: Theme.spacing.m,
  },
  sectionTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 16,
    color: Theme.colors.text,
  },
  viewAll: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 13,
    color: Theme.colors.primary,
  },
  badgesRow: {
    flexDirection: 'row',
    paddingHorizontal: Theme.spacing.l,
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.xl,
  },
  badgeItem: {
    alignItems: 'center',
    gap: 6,
  },
  badgeCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeLabel: {
    fontFamily: Theme.fonts.body,
    fontSize: 10,
    color: Theme.colors.textDim,
    textAlign: 'center',
    maxWidth: 70,
  },
  settingsLabel: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.textDim,
    letterSpacing: 1.5,
    paddingHorizontal: Theme.spacing.l,
    marginBottom: Theme.spacing.m,
  },
  settingsCard: {
    backgroundColor: Theme.colors.surface,
    marginHorizontal: Theme.spacing.l,
    borderRadius: Theme.rounding.lg,
    ...Theme.shadow.card,
    marginBottom: Theme.spacing.l,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Theme.spacing.m,
    gap: 12,
  },
  settingsIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsText: {
    flex: 1,
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 15,
    color: Theme.colors.text,
  },
  settingsRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  settingsRightText: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 13,
    color: Theme.colors.secondary,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Theme.colors.surfaceHighlight,
    marginHorizontal: Theme.spacing.m,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Theme.spacing.l,
    paddingVertical: 14,
    borderRadius: Theme.rounding.md,
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
    gap: 8,
  },
  logoutText: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 15,
    color: Theme.colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 27, 14, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.xl,
    borderRadius: Theme.rounding.xl,
    width: '80%',
    alignItems: 'center',
    ...Theme.shadow.elevated,
  },
  modalTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 20,
    color: Theme.colors.text,
    marginBottom: Theme.spacing.l,
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.xl,
  },
  avatarOption: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: Theme.colors.surfaceHighlight,
    overflow: 'hidden',
  },
  avatarOptionSelected: {
    borderColor: Theme.colors.primary,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  modalCloseButton: {
    paddingVertical: Theme.spacing.s,
    paddingHorizontal: Theme.spacing.xl,
  },
  modalCloseText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 16,
    color: Theme.colors.textDim,
  },
});
