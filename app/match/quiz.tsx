import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, Alert, Image, TextInput, Keyboard } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useState, useEffect, useRef } from 'react';
import { X, Users, Bot, Lightbulb } from 'lucide-react-native';

import { Theme } from '@/constants/Theme';
import { useGame, calculateScore } from '@/contexts/GameContext';
import { getRandomScrambledWords, ScrambledWord } from '@/data/questions';
import { auth, getPlayerProfile, PlayerProfile } from '@/lib/auth';
import { subscribeToRoom, updateRoomAnswer, forfeitDuel, DuelRoom } from '@/lib/duel';
import { setInGame, goOffline } from '@/lib/presence';
import { AVATARS, AvatarId } from '@/constants/Avatars';

const MAX_TIME = 15;
const TOTAL_ROUNDS = 10;
const HINT_TIME_PENALTY = 3;

export default function LiveMatchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { dispatch } = useGame();
  
  const isRealDuel = params.isRealDuel === 'true';
  const roomId = params.roomId as string | undefined;
  
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile | null>(null);
  const [opponentName, setOpponentName] = useState<string>('');
  const [, setOpponentRating] = useState<number>(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [, setOpponentAnswer] = useState<string | null>(null);
  
  const [timeLeft, setTimeLeft] = useState(MAX_TIME);
  const [userAnswer, setUserAnswer] = useState('');
  const [isRevealed, setIsRevealed] = useState(false);
  const [currentRound, setCurrentRound] = useState(1);
  const [streak, setStreak] = useState(0);
  const [, setRoundScores] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  const [matchQuestions, setMatchQuestions] = useState<ScrambledWord[]>([]);
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiScore, setAiScore] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isGameOver, setIsGameOver] = useState(false);
  const [bothAnswered, setBothAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  
  const playerScoreRef = useRef(0);
  const aiScoreRef = useRef(0);
  const roundScoresRef = useRef<number[]>([]);
  const hasAnsweredRef = useRef(false);
  const opponentAnsweredRef = useRef(false);
  const currentRoundRef = useRef(1);

  useEffect(() => {
    const loadProfile = async () => {
      if (auth.currentUser) {
        const profile = await getPlayerProfile(auth.currentUser.uid);
        setPlayerProfile(profile);
        
        setInGame(auth.currentUser.uid);
      }
    };
    loadProfile();

    const questions = getRandomScrambledWords(TOTAL_ROUNDS);
    setMatchQuestions(questions);
    
    playerScoreRef.current = 0;
    aiScoreRef.current = 0;
    roundScoresRef.current = [];
    
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!isRealDuel || !roomId) return;

    const unsubscribe = subscribeToRoom(roomId, (room: DuelRoom | null) => {
      if (!room) return;

      if (room.status === 'finished') {
        handleGameEnd(room);
        return;
      }

      const isPlayer1 = auth.currentUser?.uid === room.player1Uid;
      const opponentAns = isPlayer1 ? room.player1Answer : room.player2Answer;
      const oppScore = isPlayer1 ? room.player1Score : room.player2Score;
      const oppName = isPlayer1 ? room.player1Username : room.player1Username;
      const oppRat = isPlayer1 ? room.player1Rating : room.player1Rating;
      const otherPlayerAns = isPlayer1 ? room.player2Answer : room.player1Answer;
      const otherPlayerScore = isPlayer1 ? room.player2Score : room.player1Score;

      setOpponentAnswer(opponentAns !== null ? String(opponentAns) : null);
      setOpponentScore(oppScore ?? 0);
      setOpponentName(oppName || 'Opponent');
      setOpponentRating(oppRat ?? 0);

      if (userAnswer !== '') {
        opponentAnsweredRef.current = otherPlayerAns !== null;
        setBothAnswered(otherPlayerAns !== null);
        
        if (otherPlayerAns !== null && !isRevealed) {
          const q = matchQuestions[currentRound - 1];
          if (q) {
            const playerCorrect = userAnswer.toUpperCase() === q.answer.toUpperCase();
            const opponentCorrect = String(otherPlayerAns).toUpperCase() === q.answer.toUpperCase();
            
            setAiAnswer(String(otherPlayerAns));
            
            if (playerCorrect) {
              const score = calculateScore(true, MAX_TIME - timeLeft, MAX_TIME, streak, 'medium', hintUsed);
              playerScoreRef.current = playerScoreRef.current + score;
              setPlayerScore(playerScoreRef.current);
            }
            
            if (opponentCorrect) {
              const oppScoreCalc = calculateScore(true, MAX_TIME - timeLeft, MAX_TIME, 0, 'medium', false);
              setOpponentScore(playerScoreRef.current > 0 ? playerScoreRef.current + oppScoreCalc : otherPlayerScore);
            }
            
            setIsRevealed(true);
            
            setTimeout(() => {
              if (currentRound >= TOTAL_ROUNDS) {
                endMatch();
              } else {
                nextRound();
              }
            }, 2500);
          }
        }
      }
    });

    return () => unsubscribe();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRealDuel, roomId, userAnswer, currentRound]);

  const handleGameEnd = (room: DuelRoom) => {
    if (isGameOver) return;
    setIsGameOver(true);
    
    const isPlayer1 = auth.currentUser?.uid === room.player1Uid;
    const finalPlayerScore = isPlayer1 ? room.player1Score : room.player2Score;
    const finalOpponentScore = isPlayer1 ? room.player2Score : room.player1Score;
    const winner = room.winner;
    
    let isWinner = false;
    if (winner === 'player1' || winner === 'player2') {
      isWinner = (winner === 'player1') === isPlayer1;
    } else {
      isWinner = finalPlayerScore > finalOpponentScore;
    }
    
    const totalScore = roundScoresRef.current.reduce((a, b) => a + b, 0);
    const avgTimeBonus = totalScore / TOTAL_ROUNDS;
    const currentRating = playerProfile?.rating ?? 1000;
    const earnedRating = isWinner ? 32 : -32;
    const newRating = currentRating + earnedRating;
    
    const stats = {
      correctAnswers: roundScoresRef.current.filter(s => s > 0).length,
      totalQuestions: TOTAL_ROUNDS,
      timeBonus: Math.round(avgTimeBonus),
      streakBonus: Math.round(streak * 10),
      difficultyMultiplier: 1.5,
      baseScore: totalScore,
      totalScore: finalPlayerScore,
      aiScore: finalOpponentScore,
      earnedRating: earnedRating,
      newRating: newRating,
      isWinner: isWinner,
    };
    
    dispatch({ type: 'END_MATCH', payload: stats });
    
    if (auth.currentUser) {
      goOffline(auth.currentUser.uid);
    }
    
    router.replace('/match/result');
  };

  useEffect(() => {
    if (matchQuestions.length > 0) {
      setCurrentCategory(matchQuestions[currentRound - 1]?.category || '');
      currentRoundRef.current = currentRound;
    }
  }, [currentRound, matchQuestions]);

  useEffect(() => {
    if (isLoading || matchQuestions.length === 0 || isGameOver) return;
    if (isRealDuel && bothAnswered) return;
    
    if (timeLeft > 0 && !hasAnsweredRef.current) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !hasAnsweredRef.current) {
      handleTimeoutAnswer();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, isLoading, matchQuestions.length, isGameOver, bothAnswered]);

  const handleTimeoutAnswer = () => {
    if (!matchQuestions[currentRound - 1] || hasAnsweredRef.current) return;
    const q = matchQuestions[currentRound - 1];
    handleAnswer(q.answer);
  };

  const nextRound = () => {
    setCurrentRound(prev => prev + 1);
    setTimeLeft(MAX_TIME);
    setUserAnswer('');
    setIsRevealed(false);
    setAiAnswer(null);
    setOpponentAnswer(null);
    setShowHint(false);
    setHintUsed(false);
    setBothAnswered(false);
    setIsCorrect(false);
    hasAnsweredRef.current = false;
    opponentAnsweredRef.current = false;
  };

  const currentQuestion = matchQuestions[currentRound - 1];

  const handleUseHint = () => {
    if (!hintUsed && !hasAnsweredRef.current) {
      setShowHint(true);
      setHintUsed(true);
      setTimeLeft(prev => Math.max(0, prev - HINT_TIME_PENALTY));
    }
  };

  const handleSubmitAnswer = () => {
    if (userAnswer.trim() === '' || hasAnsweredRef.current) return;
    handleAnswer(userAnswer.trim());
  };

  const handleAnswer = (answer: string) => {
    if (hasAnsweredRef.current) return;
    hasAnsweredRef.current = true;
    
    const timeSpent = MAX_TIME - timeLeft;
    const q = matchQuestions[currentRound - 1];
    const isAnswerCorrect = answer.toUpperCase() === q.answer.toUpperCase();
    
    const score = calculateScore(
      isAnswerCorrect,
      timeSpent,
      MAX_TIME,
      streak,
      q.difficulty,
      hintUsed
    );
    
    setUserAnswer(answer);
    setIsCorrect(isAnswerCorrect);
    setIsRevealed(true);
    
    let currentStreak = streak;
    if (isAnswerCorrect) {
      currentStreak += 1;
      setStreak(currentStreak);
      const newScore = playerScoreRef.current + score;
      playerScoreRef.current = newScore;
      setPlayerScore(newScore);
    } else {
      setStreak(0);
    }
    
    roundScoresRef.current = [...roundScoresRef.current, score];
    setRoundScores(roundScoresRef.current);
    
    Keyboard.dismiss();
    
    if (isRealDuel && roomId) {
      updateRoomAnswer(roomId, answer === q.answer ? 1 : 0, isAnswerCorrect, playerScoreRef.current);
    } else {
      const aiTime = Math.floor(Math.random() * 10) + 3;
      const aiCorrect = Math.random() > 0.4;
      let aiAnswerText = q.answer;
      if (!aiCorrect) {
        const wrongAnswers = ['TEST', 'SAMPLE', 'WRONG', 'GUESS', 'HELLO', 'WORLD', 'GAME', 'PLAY'];
        aiAnswerText = wrongAnswers[Math.floor(Math.random() * wrongAnswers.length)];
      }
      setAiAnswer(aiAnswerText);
      
      const aiScoreAmount = aiCorrect ? calculateScore(true, aiTime, MAX_TIME, 0, q.difficulty, false) : 0;
      aiScoreRef.current = aiScoreRef.current + aiScoreAmount;
      setAiScore(aiScoreRef.current);
      
      setTimeout(() => {
        if (currentRound >= TOTAL_ROUNDS) {
          endMatch();
        } else {
          nextRound();
        }
      }, 2500);
    }
  };

  const endMatch = () => {
    if (isGameOver) return;
    setIsGameOver(true);
    
    const finalPlayerScore = playerScoreRef.current;
    const finalAiScore = aiScoreRef.current;
    const finalOpponentScore = opponentScore;
    const totalScore = roundScoresRef.current.reduce((a, b) => a + b, 0);
    
    const isWinner = isRealDuel 
      ? finalPlayerScore > finalOpponentScore
      : finalPlayerScore > finalAiScore;
    
    const avgTimeBonus = totalScore / TOTAL_ROUNDS;
    const currentRating = playerProfile?.rating ?? 1000;
    const earnedRating = isWinner ? 32 : -32;
    const newRating = currentRating + earnedRating;
    
    const opponentFinalScore = isRealDuel ? finalOpponentScore : finalAiScore;
    
    const stats = {
      correctAnswers: roundScoresRef.current.filter(s => s > 0).length,
      totalQuestions: TOTAL_ROUNDS,
      timeBonus: Math.round(avgTimeBonus),
      streakBonus: Math.round(streak * 10),
      difficultyMultiplier: 1.5,
      baseScore: totalScore,
      totalScore: finalPlayerScore,
      aiScore: opponentFinalScore,
      earnedRating: earnedRating,
      newRating: newRating,
      isWinner: isWinner,
    };
    
    dispatch({ type: 'END_MATCH', payload: stats });
    
    if (auth.currentUser) {
      goOffline(auth.currentUser.uid);
    }
    
    router.replace('/match/result');
  };

  const handleForfeit = () => {
    Alert.alert(
      'Forfeit Match',
      isRealDuel 
        ? 'Are you sure you want to forfeit? Your opponent will win!'
        : 'Are you sure you want to forfeit this match?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Forfeit', 
          style: 'destructive',
          onPress: () => {
            if (isRealDuel && roomId) {
              const isPlayer1 = auth.currentUser?.uid;
              const forfeitUid = isPlayer1 ? 'player1' : 'player2';
              forfeitDuel(roomId, forfeitUid);
              
              setIsGameOver(true);
              const stats = {
                correctAnswers: roundScoresRef.current.filter(s => s > 0).length,
                totalQuestions: TOTAL_ROUNDS,
                timeBonus: 0,
                streakBonus: 0,
                difficultyMultiplier: 1.5,
                baseScore: playerScoreRef.current,
                totalScore: playerScoreRef.current,
                aiScore: opponentScore + 1000,
                earnedRating: -32,
                newRating: (playerProfile?.rating ?? 1000) - 32,
                isWinner: false,
              };
              
              dispatch({ type: 'END_MATCH', payload: stats });
              
              if (auth.currentUser) {
                goOffline(auth.currentUser.uid);
              }
              
              router.replace('/match/result');
            } else {
              playerScoreRef.current = 0;
              aiScoreRef.current = 9999;
              endMatch();
            }
          }
        },
      ]
    );
  };

  if (isLoading || !currentQuestion) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading match...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.playerContainer}>
          <View style={[styles.avatar, { borderColor: Theme.colors.tertiary, overflow: 'hidden' }]}>
            {playerProfile?.avatar && AVATARS[playerProfile.avatar as AvatarId] ? (
              <Image 
                source={AVATARS[playerProfile.avatar as AvatarId]} 
                style={{ width: '100%', height: '100%' }}
              />
            ) : (
              <Text style={styles.avatarText}>
                {playerProfile?.username?.charAt(0).toUpperCase() || 'Y'}
              </Text>
            )}
          </View>
          <Text style={styles.playerScore}>{playerScore}</Text>
          <Text style={styles.playerLabel}>YOU</Text>
        </View>

        <View style={[styles.timerCircle, timeLeft <= 3 && styles.timerWarning]}>
          <View style={styles.timerInner}>
            <Text style={[styles.timerText, timeLeft <= 3 && styles.timerTextWarning]}>
              {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
            </Text>
          </View>
        </View>

        <View style={styles.playerContainer}>
          <View style={[styles.avatar, { borderColor: Theme.colors.danger }]}>
            {isRealDuel ? (
              <Users size={20} color={Theme.colors.danger} />
            ) : (
              <Bot size={20} color={Theme.colors.danger} />
            )}
          </View>
          <Text style={styles.playerScore}>
            {isRealDuel ? opponentScore : aiScore}
          </Text>
          <Text style={styles.playerLabel}>{isRealDuel ? opponentName : 'AI'}</Text>
        </View>
      </View>

      <View style={styles.roundProgress}>
        {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
          <View 
            key={i} 
            style={[
              styles.roundDot,
              i < currentRound && styles.roundDotCompleted,
              i === currentRound - 1 && styles.roundDotCurrent,
            ]} 
          />
        ))}
      </View>

      {aiAnswer !== null && isRevealed && (
        <View style={styles.opponentIndicator}>
          <Text style={styles.opponentIndicatorText}>
            {isRealDuel 
              ? `${opponentName} answered: ${aiAnswer}`
              : `AI answered: ${aiAnswer}`
            }
          </Text>
        </View>
      )}

      {userAnswer !== '' && !isRevealed && isRealDuel && !bothAnswered && (
        <View style={styles.waitingIndicator}>
          <Text style={styles.waitingText}>Waiting for {opponentName}...</Text>
        </View>
      )}

      <View style={styles.questionCard}>
        <View style={styles.roundIndicator}>
          <Text style={styles.roundText}>ROUND {currentRound}/{TOTAL_ROUNDS}</Text>
        </View>
        
        <Text style={styles.instructionText}>UNSCRAMBLE THE WORD</Text>
        
        <View style={styles.scrambledContainer}>
          <Text style={styles.scrambledWord}>{currentQuestion.scrambled}</Text>
        </View>

        {showHint && (
          <View style={styles.hintContainer}>
            <Lightbulb size={14} color={Theme.colors.warning} />
            <Text style={styles.hintText}>{currentQuestion.hint}</Text>
          </View>
        )}
        
        <View style={styles.questionFooter}>
          <Text style={styles.categoryBadge}>{currentCategory}</Text>
          <View style={[styles.difficultyBadge, 
            currentQuestion.difficulty === 'easy' && styles.difficultyEasy,
            currentQuestion.difficulty === 'medium' && styles.difficultyMedium,
            currentQuestion.difficulty === 'hard' && styles.difficultyHard
          ]}>
            <Text style={[
              styles.difficultyText,
              currentQuestion.difficulty === 'easy' && styles.difficultyEasyText,
              currentQuestion.difficulty === 'medium' && styles.difficultyMediumText,
              currentQuestion.difficulty === 'hard' && styles.difficultyHardText
            ]}>
              {currentQuestion.difficulty.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>

      {isRevealed && (
        <View style={[styles.answerReveal, isCorrect ? styles.answerCorrect : styles.answerWrong]}>
          <Text style={[styles.answerRevealText, isCorrect ? styles.answerCorrectText : styles.answerWrongText]}>
            {isCorrect ? 'CORRECT!' : `ANSWER: ${currentQuestion.answer}`}
          </Text>
        </View>
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={[
            styles.answerInput,
            isRevealed && (isCorrect ? styles.inputCorrect : styles.inputWrong)
          ]}
          placeholder="Type your answer..."
          placeholderTextColor={Theme.colors.textDim}
          value={userAnswer}
          onChangeText={setUserAnswer}
          autoCapitalize="characters"
          autoCorrect={false}
          editable={!isRevealed}
          onSubmitEditing={handleSubmitAnswer}
          returnKeyType="done"
        />
        
        {!hintUsed && !isRevealed && (
          <TouchableOpacity 
            style={styles.hintButton}
            onPress={handleUseHint}
          >
            <Lightbulb size={18} color={Theme.colors.warning} />
            <Text style={styles.hintButtonText}>HINT (-3s)</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity 
        style={[
          styles.submitButton,
          (userAnswer.trim() === '' || isRevealed) && styles.submitButtonDisabled
        ]}
        onPress={handleSubmitAnswer}
        disabled={userAnswer.trim() === '' || isRevealed}
      >
        <Text style={styles.submitButtonText}>SUBMIT</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.forfeitButton}
          onPress={handleForfeit}
        >
          <X size={18} color={Theme.colors.danger} />
          <Text style={styles.forfeitText}>FORFEIT</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.l,
    paddingTop: Theme.spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.spacing.l,
    paddingHorizontal: Theme.spacing.s,
  },
  playerContainer: {
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: `${Theme.colors.surfaceHighlight}`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 16,
    color: Theme.colors.text,
  },
  playerScore: {
    fontFamily: Theme.fonts.headlineMedium,
    fontSize: 20,
    color: Theme.colors.text,
  },
  playerLabel: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: Theme.colors.textDim,
  },
  timerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    borderColor: Theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 3,
  },
  timerWarning: {
    borderColor: Theme.colors.danger,
  },
  timerInner: {
    width: '100%',
    height: '100%',
    borderRadius: 99,
    backgroundColor: Theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 24,
    color: Theme.colors.text,
  },
  timerTextWarning: {
    color: Theme.colors.danger,
  },
  roundProgress: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: Theme.spacing.l,
  },
  roundDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Theme.colors.surfaceHighlight,
  },
  roundDotCompleted: {
    backgroundColor: Theme.colors.secondary,
  },
  roundDotCurrent: {
    backgroundColor: Theme.colors.tertiary,
    width: 24,
  },
  opponentIndicator: {
    backgroundColor: `${Theme.colors.danger}20`,
    padding: Theme.spacing.s,
    borderRadius: Theme.rounding.sm,
    marginBottom: Theme.spacing.m,
    alignItems: 'center',
  },
  opponentIndicatorText: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.danger,
  },
  waitingIndicator: {
    backgroundColor: `${Theme.colors.warning}20`,
    padding: Theme.spacing.s,
    borderRadius: Theme.rounding.sm,
    marginBottom: Theme.spacing.m,
    alignItems: 'center',
  },
  waitingText: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.warning,
  },
  questionCard: {
    backgroundColor: Theme.colors.surface,
    padding: Theme.spacing.xl,
    borderRadius: Theme.rounding.lg,
    borderWidth: 1,
    borderColor: Theme.colors.surfaceHighlight,
    marginBottom: Theme.spacing.l,
  },
  instructionText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 12,
    color: Theme.colors.textDim,
    textAlign: 'center',
    marginBottom: Theme.spacing.m,
    letterSpacing: 1,
  },
  scrambledContainer: {
    backgroundColor: Theme.colors.background,
    padding: Theme.spacing.l,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.m,
  },
  scrambledWord: {
    fontFamily: Theme.fonts.headline,
    fontSize: 36,
    color: Theme.colors.primary,
    letterSpacing: 4,
  },
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: `${Theme.colors.warning}15`,
    padding: Theme.spacing.s,
    borderRadius: Theme.rounding.sm,
    marginBottom: Theme.spacing.m,
  },
  hintText: {
    fontFamily: Theme.fonts.body,
    fontSize: 12,
    color: Theme.colors.warning,
  },
  questionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: Theme.colors.tertiary,
    backgroundColor: `${Theme.colors.tertiary}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Theme.rounding.sm,
  },
  difficultyBadge: {
    backgroundColor: `${Theme.colors.secondary}20`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Theme.rounding.sm,
  },
  difficultyText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: Theme.colors.secondary,
  },
  difficultyEasy: {
    backgroundColor: `${Theme.colors.secondary}20`,
  },
  difficultyEasyText: {
    color: Theme.colors.secondary,
  },
  difficultyMedium: {
    backgroundColor: `${Theme.colors.warning}20`,
  },
  difficultyMediumText: {
    color: Theme.colors.warning,
  },
  difficultyHard: {
    backgroundColor: `${Theme.colors.danger}20`,
  },
  difficultyHardText: {
    color: Theme.colors.danger,
  },
  answerReveal: {
    padding: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.m,
  },
  answerCorrect: {
    backgroundColor: `${Theme.colors.secondary}20`,
  },
  answerWrong: {
    backgroundColor: `${Theme.colors.danger}20`,
  },
  answerRevealText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 18,
    letterSpacing: 1,
  },
  answerCorrectText: {
    color: Theme.colors.secondary,
  },
  answerWrongText: {
    color: Theme.colors.danger,
  },
  inputContainer: {
    flexDirection: 'row',
    gap: Theme.spacing.m,
    marginBottom: Theme.spacing.m,
  },
  answerInput: {
    flex: 1,
    backgroundColor: Theme.colors.surface,
    borderWidth: 2,
    borderColor: Theme.colors.surfaceHighlight,
    borderRadius: Theme.rounding.md,
    padding: Theme.spacing.m,
    fontFamily: Theme.fonts.headline,
    fontSize: 18,
    color: Theme.colors.text,
    textAlign: 'center',
    letterSpacing: 2,
  },
  inputCorrect: {
    borderColor: Theme.colors.secondary,
    backgroundColor: `${Theme.colors.secondary}20`,
  },
  inputWrong: {
    borderColor: Theme.colors.danger,
    backgroundColor: `${Theme.colors.danger}20`,
  },
  hintButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: `${Theme.colors.warning}20`,
    paddingHorizontal: Theme.spacing.m,
    borderRadius: Theme.rounding.md,
    borderWidth: 1,
    borderColor: Theme.colors.warning,
  },
  hintButtonText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 11,
    color: Theme.colors.warning,
  },
  submitButton: {
    backgroundColor: Theme.colors.primary,
    paddingVertical: 16,
    borderRadius: Theme.rounding.md,
    alignItems: 'center',
    marginBottom: Theme.spacing.m,
  },
  submitButtonDisabled: {
    backgroundColor: Theme.colors.textDim,
  },
  submitButtonText: {
    fontFamily: Theme.fonts.headline,
    fontSize: 16,
    color: Theme.colors.text,
    letterSpacing: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  forfeitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: Theme.rounding.md,
    borderWidth: 1,
    borderColor: Theme.colors.danger,
  },
  forfeitText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 12,
    color: Theme.colors.danger,
  },
  roundIndicator: {
    alignItems: 'center',
    marginBottom: Theme.spacing.s,
  },
  roundText: {
    fontFamily: Theme.fonts.bodyBold,
    fontSize: 10,
    color: Theme.colors.textDim,
    letterSpacing: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.colors.background,
  },
  loadingText: {
    fontFamily: Theme.fonts.body,
    fontSize: 16,
    color: Theme.colors.textDim,
  },
});