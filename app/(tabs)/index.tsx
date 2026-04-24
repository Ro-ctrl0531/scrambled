import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, Modal, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Flame, Bell, X, Check, Sword, Shuffle, Play, Swords, Trophy, Clock, ChevronRight, Plus } from 'lucide-react-native';

import { Theme } from '@/constants/Theme';
import { sendDuelInvite, subscribeToInvites, acceptDuelInvite, declineDuelInvite, DuelInvite } from '@/lib/duel';
import { getTier } from '@/contexts/GameContext';
import { auth, getPlayerProfile, PlayerProfile } from '@/lib/auth';
import { subscribeToPlayerList, PlayerInfo } from '@/lib/players';
import { AVATARS, AvatarId } from '@/constants/Avatars';

export default function ArenaLobbyScreen() {
  const router = useRouter();
  const [allPlayers, setAllPlayers] = useState<PlayerInfo[]>([]);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [pendingInvites, setPendingInvites] = useState<DuelInvite[]>([]);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteLoading, setInviteLoading] = useState<string | null>(null);

  useEffect(() => {
    const loadProfile = async () => {
      if (auth.currentUser) {
        const data = await getPlayerProfile(auth.currentUser.uid);
        setProfile(data);
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    console.log('Loading players...');
    const unsubscribe = subscribeToPlayerList((players) => {
      console.log('✅ Players loaded:', players.length);
      const currentUid = profile?.uid;
      if (currentUid) {
        const filtered = players.filter(p => p.uid !== currentUid);
        console.log('✅ After filter:', filtered.length);
        setAllPlayers(filtered);
      } else {
        setAllPlayers(players);
      }
    });
    return unsubscribe;
  }, [profile]);

  useEffect(() => {
    if (!auth.currentUser) return;

    const unsubscribe = subscribeToInvites(auth.currentUser.uid, (invites) => {
      const pending = invites.filter(inv => inv.status === 'pending');
      setPendingInvites(pending);
      
      if (pending.length > 0) {
        setShowInviteModal(true);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAcceptInvite = async (invite: DuelInvite) => {
    if (!invite.id) return;
    
    setInviteLoading(invite.id);
    try {
      const result = await acceptDuelInvite(invite.id);
      if (result && result.roomId) {
        setShowInviteModal(false);
        router.replace({
          pathname: '/match/quiz',
          params: { roomId: result.roomId, isRealDuel: 'true' }
        });
      }
    } catch {
      Alert.alert('Error', 'Failed to accept duel');
    } finally {
      setInviteLoading(null);
    }
  };

  const handleDeclineInvite = async (invite: DuelInvite) => {
    if (!invite.id) return;
    
    try {
      await declineDuelInvite(invite.id);
      setPendingInvites(prev => prev.filter(inv => inv.id !== invite.id));
      if (pendingInvites.length <= 1) {
        setShowInviteModal(false);
      }
    } catch {
      console.log('Failed to decline');
    }
  };

  const currentUser = profile || { uid: '', username: 'Guest', rating: 1000, avatar: undefined };
  const tier = getTier(currentUser.rating);

  const handleChallenge = async (player: PlayerInfo) => {
    if (!player.isOnline) return;
    
    try {
      const { roomId } = await sendDuelInvite(
        currentUser.uid,
        currentUser.username,
        currentUser.rating,
        player.uid,
        player.username
      );
      router.push({
        pathname: '/match/searching',
        params: { roomId: roomId, opponentUsername: player.username }
      });
    } catch (error) {
      console.log('Failed to send challenge:', error);
    }
  };

  const handlePlayNow = () => {
    router.push('/match/searching');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Flame size={22} color={Theme.colors.primary} />
            <Text style={styles.logoText}>WordScramble</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.bellButton}
              onPress={() => router.push('/match/invites')}
            >
              <Bell size={22} color={Theme.colors.text} />
              {pendingInvites.length > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{pendingInvites.length}</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.eloBadge}>
              <Text style={styles.eloText}>{currentUser.rating.toLocaleString()}</Text>
              <Flame size={14} color={Theme.colors.primary} />
            </View>
          </View>
        </View>

        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>READY TO WIN?</Text>
          <Text style={styles.heroTitle}>Unscramble &{'\n'}Conquer!</Text>
          <View style={styles.heroActions}>
            <TouchableOpacity style={styles.playButton} onPress={handlePlayNow}>
              <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.playButtonText}>Play Now</Text>
            </TouchableOpacity>
            <View style={styles.shuffleButton}>
              <Shuffle size={20} color={Theme.colors.surface} />
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.quickCard} onPress={handlePlayNow}>
            <View style={[styles.quickIcon, { backgroundColor: `${Theme.colors.secondary}15` }]}>
              <Swords size={20} color={Theme.colors.secondary} />
            </View>
            <Text style={styles.quickTitle}>Random{'\n'}Match</Text>
            <Text style={styles.quickSub}>Find a rival</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.quickCard} onPress={handlePlayNow}>
            <View style={[styles.quickIcon, { backgroundColor: `${Theme.colors.primary}15` }]}>
              <Trophy size={20} color={Theme.colors.primary} />
            </View>
            <Text style={styles.quickTitle}>Ranked</Text>
            <Text style={styles.quickSub}>Climb the ladder</Text>
          </TouchableOpacity>
        </View>

        {/* Daily Challenges */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daily Challenges</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.challengeBanner}>
          <View style={styles.challengeInfo}>
            <View style={styles.challengeTimerBadge}>
              <Clock size={10} color={Theme.colors.primary} />
              <Text style={styles.challengeTimerText}>Expires in 4h</Text>
            </View>
            <Text style={styles.challengeName}>The &quot;Lexicon&quot; Sprint</Text>
            <Text style={styles.challengeDesc}>Find 10 words in 2 mins</Text>
          </View>
          <View style={styles.challengePlayBtn}>
            <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
          </View>
        </View>

        {/* Active Matches */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Matches</Text>
          <Text style={styles.viewAll}>{allPlayers.length} Online</Text>
        </View>

        {allPlayers.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No players online yet!</Text>
          </View>
        ) : (
          allPlayers.slice(0, 5).map((player) => {
            const playerTier = getTier(player.rating);
            return (
              <TouchableOpacity 
                key={player.uid} 
                style={[styles.matchCard, !player.isOnline && styles.matchCardOffline]}
                onPress={() => handleChallenge(player)}
                disabled={!player.isOnline}
              >
                <View style={styles.matchLeft}>
                  <View style={[styles.matchAvatar, { borderColor: player.isOnline ? playerTier.color : Theme.colors.surfaceHighlight }]}>
                    {player.avatar && AVATARS[player.avatar as AvatarId] ? (
                      <Image 
                        source={AVATARS[player.avatar as AvatarId]} 
                        style={{ width: '100%', height: '100%', borderRadius: 20 }}
                      />
                    ) : (
                      <Text style={styles.matchAvatarText}>
                        {player.username.charAt(0).toUpperCase()}
                      </Text>
                    )}
                    {player.isOnline && <View style={styles.onlineDot} />}
                  </View>
                  <View>
                    <Text style={styles.matchName}>{player.username}</Text>
                    <Text style={styles.matchStatus}>
                      {player.isOnline ? playerTier.name : 'Offline'}
                    </Text>
                  </View>
                </View>
                <View style={styles.matchRight}>
                  <Text style={styles.matchRating}>{player.rating}</Text>
                  <ChevronRight size={16} color={Theme.colors.textDim} />
                </View>
              </TouchableOpacity>
            );
          })
        )}

        {/* My Stats */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Stats</Text>
        </View>
        
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile?.wins || 0}</Text>
            <Text style={styles.statLabel}>Wins</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{profile?.losses || 0}</Text>
            <Text style={styles.statLabel}>Losses</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: Theme.colors.primary }]}>{currentUser.rating}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>

      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handlePlayNow}>
        <Plus size={24} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Challenge Notification Modal */}
      <Modal
        visible={showInviteModal && pendingInvites.length > 0}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInviteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Sword size={24} color={Theme.colors.primary} />
              <Text style={styles.modalTitle}>Challenge Incoming!</Text>
              <TouchableOpacity onPress={() => setShowInviteModal(false)}>
                <X size={24} color={Theme.colors.textDim} />
              </TouchableOpacity>
            </View>

            {pendingInvites.map((invite) => (
              <View key={invite.id} style={styles.inviteCard}>
                <View style={styles.inviteHeader}>
                  <View style={styles.inviteAvatar}>
                    <Text style={styles.inviteAvatarText}>
                      {invite.fromUsername.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.inviteInfo}>
                    <Text style={styles.inviteName}>{invite.fromUsername}</Text>
                    <Text style={styles.inviteRating}>{invite.fromRating} ELO</Text>
                  </View>
                </View>
                
                <Text style={styles.inviteMessage}>
                  challenges you to a duel!
                </Text>

                <View style={styles.inviteActions}>
                  <TouchableOpacity
                    style={styles.declineButton}
                    onPress={() => handleDeclineInvite(invite)}
                  >
                    <X size={18} color={Theme.colors.danger} />
                    <Text style={styles.declineButtonText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.acceptChallengeButton, inviteLoading === invite.id && styles.acceptButtonDisabled]}
                    onPress={() => handleAcceptInvite(invite)}
                    disabled={inviteLoading === invite.id}
                  >
                    <Check size={18} color="#FFFFFF" />
                    <Text style={styles.acceptChallengeButtonText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
  },
  scrollContent: {
    padding: Theme.spacing.l,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.l,
    marginTop: Theme.spacing.s,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.m,
  },
  bellButton: {
    position: 'relative',
  },
  bellBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: Theme.colors.danger,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadgeText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: '#FFFFFF',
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
  heroCard: {
    backgroundColor: Theme.colors.primary,
    borderRadius: Theme.rounding.xl,
    padding: Theme.spacing.l,
    marginBottom: Theme.spacing.l,
    ...Theme.shadow.elevated,
  },
  heroLabel: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 28,
    color: '#FFFFFF',
    lineHeight: 34,
    marginBottom: Theme.spacing.l,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.m,
  },
  playButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Theme.rounding.pill,
    gap: 8,
  },
  playButtonText: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 15,
    color: '#FFFFFF',
  },
  shuffleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActions: {
    flexDirection: 'row',
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.l,
  },
  quickCard: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.rounding.lg,
    padding: Theme.spacing.m,
    ...Theme.shadow.card,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Theme.spacing.s,
  },
  quickTitle: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 15,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  quickSub: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.textDim,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.m,
    marginTop: Theme.spacing.s,
  },
  sectionTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 18,
    color: Theme.colors.text,
  },
  viewAll: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 13,
    color: Theme.colors.primary,
  },
  challengeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.rounding.lg,
    padding: Theme.spacing.m,
    marginBottom: Theme.spacing.l,
    borderLeftWidth: 4,
    borderLeftColor: Theme.colors.secondary,
    ...Theme.shadow.card,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeTimerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  challengeTimerText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: Theme.colors.primary,
    letterSpacing: 0.5,
  },
  challengeName: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 16,
    color: Theme.colors.text,
    marginBottom: 2,
  },
  challengeDesc: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.textDim,
  },
  challengePlayBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matchCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    marginBottom: Theme.spacing.s,
    ...Theme.shadow.card,
  },
  matchCardOffline: {
    opacity: 0.5,
  },
  matchLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  matchAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  matchAvatarText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 16,
    color: Theme.colors.textDim,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Theme.colors.secondary,
    borderWidth: 2,
    borderColor: Theme.colors.surface,
  },
  matchName: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 15,
    color: Theme.colors.text,
  },
  matchStatus: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.textDim,
    marginTop: 1,
  },
  matchRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  matchRating: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 14,
    color: Theme.colors.text,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Theme.colors.surface,
    borderRadius: Theme.rounding.lg,
    padding: Theme.spacing.l,
    ...Theme.shadow.card,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: Theme.fonts.headline,
    fontSize: 22,
    color: Theme.colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 12,
    color: Theme.colors.textDim,
  },
  statDivider: {
    width: 1,
    backgroundColor: Theme.colors.surfaceHighlight,
  },
  emptyState: {
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.l,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    ...Theme.shadow.card,
  },
  emptyText: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Theme.shadow.elevated,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(45, 27, 14, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Theme.colors.surface,
    borderTopLeftRadius: Theme.rounding.xl,
    borderTopRightRadius: Theme.rounding.xl,
    padding: Theme.spacing.l,
    paddingBottom: Theme.spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Theme.spacing.l,
  },
  modalTitle: {
    fontFamily: Theme.fonts.headline,
    fontSize: 18,
    color: Theme.colors.text,
    letterSpacing: 0.5,
  },
  inviteCard: {
    backgroundColor: Theme.colors.background,
    borderRadius: Theme.rounding.lg,
    padding: Theme.spacing.l,
    borderWidth: 2,
    borderColor: Theme.colors.primary,
  },
  inviteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.m,
  },
  inviteAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 3,
    borderColor: Theme.colors.primary,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteAvatarText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 24,
    color: Theme.colors.text,
  },
  inviteInfo: {
    flex: 1,
  },
  inviteName: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 20,
    color: Theme.colors.text,
  },
  inviteRating: {
    fontFamily: Theme.fonts.body,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
  inviteMessage: {
    fontFamily: Theme.fonts.body,
    fontSize: 14,
    color: Theme.colors.textDim,
    marginBottom: Theme.spacing.l,
  },
  inviteActions: {
    flexDirection: 'row',
    gap: Theme.spacing.m,
  },
  declineButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    borderWidth: 2,
    borderColor: Theme.colors.danger,
    backgroundColor: 'transparent',
  },
  declineButtonText: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 14,
    color: Theme.colors.danger,
  },
  acceptChallengeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    backgroundColor: Theme.colors.primary,
  },
  acceptChallengeButtonText: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 14,
    color: '#FFFFFF',
  },
  acceptButtonDisabled: {
    opacity: 0.6,
  },
});
