import { StyleSheet, View, Text, SafeAreaView, FlatList, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { Flame, TrendingUp } from 'lucide-react-native';
import { collection, query, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';

import { Theme } from '@/constants/Theme';
import { auth, PlayerProfile } from '@/lib/auth';
import { db } from '@/lib/firebase';
import { getTier, TIERS } from '@/contexts/GameContext';
import { AVATARS, AvatarId } from '@/constants/Avatars';

interface LeaderboardPlayer extends PlayerProfile {
  rank: number;
}

const TIER_COLORS: { [key: string]: string } = {
  'Iron': '#78716C',
  'Bronze': '#CD7F32',
  'Silver': '#C0C0C0',
  'Gold': '#FFD700',
  'Platinum': '#E5E4E2',
  'Diamond': '#B9F2FF',
  'Master': '#9333EA',
};

export default function RankingsScreen() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardPlayer[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<PlayerProfile | null>(null);
  const [playerRank, setPlayerRank] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'friends' | 'global'>('global');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const playersRef = collection(db, 'players');
        const q = query(playersRef, orderBy('rating', 'desc'));
        const snapshot = await getDocs(q);
        
        const players: LeaderboardPlayer[] = [];
        let rank = 1;
        
        snapshot.forEach((doc) => {
          const playerData = doc.data() as PlayerProfile;
          players.push({ ...playerData, rank });
          rank++;
        });
        
        setLeaderboard(players);
        
        if (auth.currentUser) {
          const userPlayer = players.find(p => p.uid === auth.currentUser?.uid);
          if (userPlayer) {
            setCurrentPlayer(userPlayer);
            setPlayerRank(userPlayer.rank);
          } else {
            const userDoc = await getDoc(doc(db, 'players', auth.currentUser.uid));
            if (userDoc.exists()) {
              setCurrentPlayer(userDoc.data() as PlayerProfile);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const getCurrentTier = (rating: number) => getTier(rating);

  const topThree = leaderboard.slice(0, 3);
  const restOfLeaderboard = leaderboard.slice(3);

  const renderTopThree = () => {
    if (topThree.length < 3) return null;
    
    const first = topThree[0];
    const second = topThree[1];
    const third = topThree[2];

    return (
      <View style={styles.podiumContainer}>
        {/* 2nd Place */}
        <View style={[styles.podiumItem, { marginTop: 30 }]}>
          <View style={[styles.podiumAvatar, { borderColor: TIER_COLORS['Silver'] || Theme.colors.surfaceHighlight }]}>
            {second.avatar && AVATARS[second.avatar as AvatarId] ? (
              <Image source={AVATARS[second.avatar as AvatarId]} style={styles.podiumImage} />
            ) : (
              <Text style={styles.podiumInitial}>{second.username?.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View style={styles.podiumRankBadge}>
            <Text style={styles.podiumRankNum}>2</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{second.username || 'Player'}</Text>
          <Text style={styles.podiumScore}>{second.rating}</Text>
        </View>

        {/* 1st Place */}
        <View style={styles.podiumItem}>
          <View style={[styles.podiumAvatarFirst, { borderColor: TIER_COLORS['Gold'] || Theme.colors.primary }]}>
            {first.avatar && AVATARS[first.avatar as AvatarId] ? (
              <Image source={AVATARS[first.avatar as AvatarId]} style={styles.podiumImage} />
            ) : (
              <Text style={[styles.podiumInitial, { fontSize: 28 }]}>{first.username?.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View style={[styles.podiumRankBadge, styles.podiumRankFirst]}>
            <Text style={[styles.podiumRankNum, { color: '#FFFFFF' }]}>1</Text>
          </View>
          <Text style={[styles.podiumName, { fontFamily: Theme.fonts.headline }]} numberOfLines={1}>
            {first.username || 'Player'}
          </Text>
          <Text style={[styles.podiumScore, { color: Theme.colors.primary }]}>{first.rating}</Text>
        </View>

        {/* 3rd Place */}
        <View style={[styles.podiumItem, { marginTop: 30 }]}>
          <View style={[styles.podiumAvatar, { borderColor: TIER_COLORS['Bronze'] || Theme.colors.surfaceHighlight }]}>
            {third.avatar && AVATARS[third.avatar as AvatarId] ? (
              <Image source={AVATARS[third.avatar as AvatarId]} style={styles.podiumImage} />
            ) : (
              <Text style={styles.podiumInitial}>{third.username?.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View style={styles.podiumRankBadge}>
            <Text style={styles.podiumRankNum}>3</Text>
          </View>
          <Text style={styles.podiumName} numberOfLines={1}>{third.username || 'Player'}</Text>
          <Text style={styles.podiumScore}>{third.rating}</Text>
        </View>
      </View>
    );
  };

  const renderItem = ({ item }: { item: LeaderboardPlayer }) => {
    const tier = getCurrentTier(item.rating);
    const tierColor = TIER_COLORS[tier.name] || Theme.colors.surfaceHighlight;
    const isCurrentUser = item.uid === auth.currentUser?.uid;

    return (
      <View style={[styles.listItem, isCurrentUser && styles.currentUserItem]}>
        <Text style={styles.listRank}>{item.rank}</Text>
        <View style={[styles.listAvatar, { borderColor: tierColor }]}>
          {item.avatar && AVATARS[item.avatar as AvatarId] ? (
            <Image source={AVATARS[item.avatar as AvatarId]} style={styles.podiumImage} />
          ) : (
            <Text style={styles.listAvatarText}>{item.username?.charAt(0).toUpperCase()}</Text>
          )}
          {isCurrentUser && (
            <View style={styles.youIndicator}>
              <View style={styles.youDot} />
            </View>
          )}
        </View>
        <View style={styles.listInfo}>
          <Text style={styles.listName}>
            {item.username || 'Player'}
            {isCurrentUser && <Text style={styles.youBadge}> (You)</Text>}
          </Text>
          <Text style={styles.listSubtext}>{tier.name}</Text>
        </View>
        <View style={styles.listRightInfo}>
          <Text style={styles.listElo}>{item.rating.toLocaleString()}</Text>
          <Text style={styles.listSuffix}>pts</Text>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Theme.colors.primary} />
          <Text style={styles.loadingText}>Loading leaderboard...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Flame size={22} color={Theme.colors.primary} />
          <Text style={styles.logoText}>WordScramble</Text>
        </View>
        <View style={styles.eloBadge}>
          <Text style={styles.eloText}>{currentPlayer?.rating || 1000}</Text>
          <Flame size={14} color={Theme.colors.primary} />
        </View>
      </View>

      {/* Tab Toggle */}
      <View style={styles.tabToggle}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'friends' && styles.tabButtonActive]}
          onPress={() => setActiveTab('friends')}
        >
          <Text style={[styles.tabText, activeTab === 'friends' && styles.tabTextActive]}>Friends</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'global' && styles.tabButtonActive]}
          onPress={() => setActiveTab('global')}
        >
          <Text style={[styles.tabText, activeTab === 'global' && styles.tabTextActive]}>Global</Text>
        </TouchableOpacity>
      </View>

      {/* Top 3 Podium */}
      {renderTopThree()}

      {/* Rest of Leaderboard */}
      <FlatList
        data={restOfLeaderboard}
        keyExtractor={(item) => item.uid}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          currentPlayer && playerRank && playerRank > 3 ? (
            <View style={[styles.listItem, styles.currentUserItem, { marginTop: Theme.spacing.m }]}>
              <Text style={styles.listRank}>{playerRank}</Text>
              <View style={[styles.listAvatar, { borderColor: Theme.colors.primary }]}>
                {currentPlayer.avatar && AVATARS[currentPlayer.avatar as AvatarId] ? (
                  <Image source={AVATARS[currentPlayer.avatar as AvatarId]} style={styles.podiumImage} />
                ) : (
                  <Text style={styles.listAvatarText}>{currentPlayer.username?.charAt(0).toUpperCase()}</Text>
                )}
              </View>
              <View style={styles.listInfo}>
                <Text style={[styles.listName, { color: Theme.colors.primary }]}>{currentPlayer.username}</Text>
                <Text style={styles.listSubtext}>{getCurrentTier(currentPlayer.rating).name}</Text>
              </View>
              <View style={styles.listRightInfo}>
                <Text style={[styles.listElo, { color: Theme.colors.primary }]}>{currentPlayer.rating.toLocaleString()}</Text>
                <Text style={styles.listSuffix}>pts</Text>
              </View>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyList}>
            <Text style={styles.emptyText}>No players yet. Be the first!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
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
  tabToggle: {
    flexDirection: 'row',
    marginHorizontal: Theme.spacing.l,
    marginVertical: Theme.spacing.m,
    backgroundColor: Theme.colors.surfaceHighlight,
    borderRadius: Theme.rounding.pill,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Theme.rounding.pill,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: Theme.colors.surface,
    ...Theme.shadow.card,
  },
  tabText: {
    fontFamily: Theme.fonts.bodyMedium,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
  tabTextActive: {
    fontFamily: Theme.fonts.headlineMedium,
    color: Theme.colors.text,
  },
  podiumContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: Theme.spacing.l,
    marginBottom: Theme.spacing.l,
    gap: Theme.spacing.l,
  },
  podiumItem: {
    alignItems: 'center',
    flex: 1,
  },
  podiumAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 3,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: -12,
  },
  podiumAvatarFirst: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: -12,
  },
  podiumImage: {
    width: '100%',
    height: '100%',
  },
  podiumInitial: {
    fontFamily: Theme.fonts.headline,
    fontSize: 22,
    color: Theme.colors.textDim,
  },
  podiumRankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Theme.colors.surfaceHighlight,
    marginBottom: 8,
    ...Theme.shadow.card,
  },
  podiumRankFirst: {
    backgroundColor: Theme.colors.primary,
    borderColor: Theme.colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  podiumRankNum: {
    fontFamily: Theme.fonts.headline,
    fontSize: 11,
    color: Theme.colors.text,
  },
  podiumName: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 12,
    color: Theme.colors.text,
    marginBottom: 2,
    textAlign: 'center',
  },
  podiumScore: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.textDim,
  },
  listContent: {
    paddingHorizontal: Theme.spacing.l,
    paddingBottom: 20,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Theme.colors.surface,
    paddingVertical: 14,
    paddingHorizontal: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    marginBottom: Theme.spacing.s,
    ...Theme.shadow.card,
  },
  currentUserItem: {
    backgroundColor: `${Theme.colors.primary}10`,
    borderWidth: 1.5,
    borderColor: Theme.colors.primary,
  },
  listRank: {
    width: 28,
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 14,
    color: Theme.colors.textDim,
    textAlign: 'center',
  },
  listAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    backgroundColor: Theme.colors.surfaceHighlight,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginRight: 12,
  },
  listAvatarText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 16,
    color: Theme.colors.textDim,
  },
  listInfo: {
    flex: 1,
  },
  listName: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 15,
    color: Theme.colors.text,
  },
  listSubtext: {
    fontFamily: Theme.fonts.body,
    fontSize: 11,
    color: Theme.colors.textDim,
    marginTop: 1,
  },
  listRightInfo: {
    alignItems: 'flex-end',
  },
  listElo: {
    fontFamily: Theme.fonts.headline,
    fontSize: 15,
    color: Theme.colors.text,
  },
  listSuffix: {
    fontFamily: Theme.fonts.body,
    fontSize: 10,
    color: Theme.colors.textDim,
  },
  youBadge: {
    fontFamily: Theme.fonts.bodyBold,
    color: Theme.colors.primary,
    fontSize: 11,
  },
  youIndicator: {
    position: 'absolute',
    bottom: -1,
    right: -1,
  },
  youDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Theme.colors.secondary,
    borderWidth: 2,
    borderColor: Theme.colors.surface,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontFamily: Theme.fonts.body,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
  emptyList: {
    alignItems: 'center',
    paddingVertical: Theme.spacing.xl,
  },
  emptyText: {
    fontFamily: Theme.fonts.body,
    fontSize: 14,
    color: Theme.colors.textDim,
  },
});
