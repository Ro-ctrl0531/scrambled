export type Difficulty = 'easy' | 'medium' | 'hard';

export interface ScrambledWord {
  id: number;
  category: 'ANIMALS' | 'FOODS' | 'COUNTRIES' | 'OBJECTS' | 'ACTIONS';
  difficulty: Difficulty;
  scrambled: string;
  answer: string;
  hint: string;
}

function scrambleWord(word: string): string {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const scrambled = arr.join('');
  return scrambled === word ? scrambleWord(word) : scrambled;
}

export const SCRAMBLED_WORDS: ScrambledWord[] = [
  // ANIMALS - EASY
  { id: 1, category: 'ANIMALS', difficulty: 'easy', scrambled: scrambleWord('CAT'), answer: 'CAT', hint: 'A furry pet that meows' },
  { id: 2, category: 'ANIMALS', difficulty: 'easy', scrambled: scrambleWord('DOG'), answer: 'DOG', hint: 'A loyal pet that barks' },
  { id: 3, category: 'ANIMALS', difficulty: 'easy', scrambled: scrambleWord('BIRD'), answer: 'BIRD', hint: 'It flies in the sky' },
  { id: 4, category: 'ANIMALS', difficulty: 'easy', scrambled: scrambleWord('FISH'), answer: 'FISH', hint: 'Swims in water' },
  { id: 5, category: 'ANIMALS', difficulty: 'easy', scrambled: scrambleWord('BEAR'), answer: 'BEAR', hint: 'A large furry animal' },
  
  // ANIMALS - MEDIUM
  { id: 6, category: 'ANIMALS', difficulty: 'medium', scrambled: scrambleWord('ELEPHANT'), answer: 'ELEPHANT', hint: 'Largest land animal' },
  { id: 7, category: 'ANIMALS', difficulty: 'medium', scrambled: scrambleWord('GIRAFFE'), answer: 'GIRAFFE', hint: 'Tallest animal with long neck' },
  { id: 8, category: 'ANIMALS', difficulty: 'medium', scrambled: scrambleWord('PENGUIN'), answer: 'PENGUIN', hint: 'Bird that cannot fly but swims' },
  { id: 9, category: 'ANIMALS', difficulty: 'medium', scrambled: scrambleWord('CROCODILE'), answer: 'CROCODILE', hint: 'Large reptile in water' },
  { id: 10, category: 'ANIMALS', difficulty: 'medium', scrambled: scrambleWord('BUTTERFLY'), answer: 'BUTTERFLY', hint: 'Colorful insect' },
  
  // ANIMALS - HARD
  { id: 11, category: 'ANIMALS', difficulty: 'hard', scrambled: scrambleWord('HAMSTER'), answer: 'HAMSTER', hint: 'Small rodent pet' },
  { id: 12, category: 'ANIMALS', difficulty: 'hard', scrambled: scrambleWord('PORCUPINE'), answer: 'PORCUPINE', hint: 'Animal with sharp quills' },
  { id: 13, category: 'ANIMALS', difficulty: 'hard', scrambled: scrambleWord('PLATYPUS'), answer: 'PLATYPUS', hint: 'Egg-laying mammal' },
  { id: 14, category: 'ANIMALS', difficulty: 'hard', scrambled: scrambleWord('ARMADILLO'), answer: 'ARMADILLO', hint: 'Animal with a shell' },
  
  // FOODS - EASY
  { id: 15, category: 'FOODS', difficulty: 'easy', scrambled: scrambleWord('APPLE'), answer: 'APPLE', hint: 'Red or green fruit' },
  { id: 16, category: 'FOODS', difficulty: 'easy', scrambled: scrambleWord('BANANA'), answer: 'BANANA', hint: 'Yellow curved fruit' },
  { id: 17, category: 'FOODS', difficulty: 'easy', scrambled: scrambleWord('RICE'), answer: 'RICE', hint: 'White grains' },
  { id: 18, category: 'FOODS', difficulty: 'easy', scrambled: scrambleWord('EGG'), answer: 'EGG', hint: 'Comes from chickens' },
  { id: 19, category: 'FOODS', difficulty: 'easy', scrambled: scrambleWord('MILK'), answer: 'MILK', hint: 'White drink from cows' },
  
  // FOODS - MEDIUM
  { id: 20, category: 'FOODS', difficulty: 'medium', scrambled: scrambleWord('CHOCOLATE'), answer: 'CHOCOLATE', hint: 'Sweet brown candy' },
  { id: 21, category: 'FOODS', difficulty: 'medium', scrambled: scrambleWord('SPAGHETTI'), answer: 'SPAGHETTI', hint: 'Long Italian pasta' },
  { id: 22, category: 'FOODS', difficulty: 'medium', scrambled: scrambleWord('HAMBURGER'), answer: 'HAMBURGER', hint: 'Sandwich with meat' },
  { id: 23, category: 'FOODS', difficulty: 'medium', scrambled: scrambleWord('AVOCADO'), answer: 'AVOCADO', hint: 'Green creamy fruit' },
  { id: 24, category: 'FOODS', difficulty: 'medium', scrambled: scrambleWord('STRAWBERRY'), answer: 'STRAWBERRY', hint: 'Red berry with seeds' },
  
  // FOODS - HARD
  { id: 25, category: 'FOODS', difficulty: 'hard', scrambled: scrambleWord('PINEAPPLE'), answer: 'PINEAPPLE', hint: 'Tropical spiky fruit' },
  { id: 26, category: 'FOODS', difficulty: 'hard', scrambled: scrambleWord('ASPARAGUS'), answer: 'ASPARAGUS', hint: 'Green vegetable' },
  { id: 27, category: 'FOODS', difficulty: 'hard', scrambled: scrambleWord('CAULIFLOWER'), answer: 'CAULIFLOWER', hint: 'White vegetable' },
  { id: 28, category: 'FOODS', difficulty: 'hard', scrambled: scrambleWord('BROCCOLI'), answer: 'BROCCOLI', hint: 'Green tree-like vegetable' },
  
  // COUNTRIES - EASY
  { id: 29, category: 'COUNTRIES', difficulty: 'easy', scrambled: scrambleWord('USA'), answer: 'USA', hint: 'United States' },
  { id: 30, category: 'COUNTRIES', difficulty: 'easy', scrambled: scrambleWord('UK'), answer: 'UK', hint: 'United Kingdom' },
  { id: 31, category: 'COUNTRIES', difficulty: 'easy', scrambled: scrambleWord('JAPAN'), answer: 'JAPAN', hint: 'Land of the rising sun' },
  { id: 32, category: 'COUNTRIES', difficulty: 'easy', scrambled: scrambleWord('CHINA'), answer: 'CHINA', hint: 'Most populous country' },
  { id: 33, category: 'COUNTRIES', difficulty: 'easy', scrambled: scrambleWord('INDIA'), answer: 'INDIA', hint: 'Country in Asia' },
  
  // COUNTRIES - MEDIUM
  { id: 34, category: 'COUNTRIES', difficulty: 'medium', scrambled: scrambleWord('BRAZIL'), answer: 'BRAZIL', hint: 'Largest in South America' },
  { id: 35, category: 'COUNTRIES', difficulty: 'medium', scrambled: scrambleWord('GERMANY'), answer: 'GERMANY', hint: 'Country in Europe' },
  { id: 36, category: 'COUNTRIES', difficulty: 'medium', scrambled: scrambleWord('AUSTRALIA'), answer: 'AUSTRALIA', hint: 'Continent and country' },
  { id: 37, category: 'COUNTRIES', difficulty: 'medium', scrambled: scrambleWord('CANADA'), answer: 'CANADA', hint: 'Cold northern country' },
  { id: 38, category: 'COUNTRIES', difficulty: 'medium', scrambled: scrambleWord('EGYPT'), answer: 'EGYPT', hint: 'Land of pyramids' },
  
  // COUNTRIES - HARD
  { id: 39, category: 'COUNTRIES', difficulty: 'hard', scrambled: scrambleWord('ARGENTINA'), answer: 'ARGENTINA', hint: 'South American country' },
  { id: 40, category: 'COUNTRIES', difficulty: 'hard', scrambled: scrambleWord('SWITZERLAND'), answer: 'SWITZERLAND', hint: 'Alps country' },
  { id: 41, category: 'COUNTRIES', difficulty: 'hard', scrambled: scrambleWord('INDONESIA'), answer: 'INDONESIA', hint: 'Archipelago in Asia' },
  { id: 42, category: 'COUNTRIES', difficulty: 'hard', scrambled: scrambleWord('PHILIPPINES'), answer: 'PHILIPPINES', hint: 'Island nation' },
  
  // OBJECTS - EASY
  { id: 43, category: 'OBJECTS', difficulty: 'easy', scrambled: scrambleWord('BOOK'), answer: 'BOOK', hint: 'You read it' },
  { id: 44, category: 'OBJECTS', difficulty: 'easy', scrambled: scrambleWord('CHAIR'), answer: 'CHAIR', hint: 'You sit on it' },
  { id: 45, category: 'OBJECTS', difficulty: 'easy', scrambled: scrambleWord('TABLE'), answer: 'TABLE', hint: 'You eat on it' },
  { id: 46, category: 'OBJECTS', difficulty: 'easy', scrambled: scrambleWord('PHONE'), answer: 'PHONE', hint: 'You call with it' },
  { id: 47, category: 'OBJECTS', difficulty: 'easy', scrambled: scrambleWord('CLOCK'), answer: 'CLOCK', hint: 'Tells time' },
  
  // OBJECTS - MEDIUM
  { id: 48, category: 'OBJECTS', difficulty: 'medium', scrambled: scrambleWord('COMPUTER'), answer: 'COMPUTER', hint: 'Electronic machine' },
  { id: 49, category: 'OBJECTS', difficulty: 'medium', scrambled: scrambleWord('TELEVISION'), answer: 'TELEVISION', hint: 'Watch shows on it' },
  { id: 50, category: 'OBJECTS', difficulty: 'medium', scrambled: scrambleWord('UMBRELLA'), answer: 'UMBRELLA', hint: 'Keeps you dry in rain' },
  { id: 51, category: 'OBJECTS', difficulty: 'medium', scrambled: scrambleWord('BACKPACK'), answer: 'BACKPACK', hint: 'Carry your things' },
  { id: 52, category: 'OBJECTS', difficulty: 'medium', scrambled: scrambleWord('BICYCLE'), answer: 'BICYCLE', hint: 'Two-wheeled vehicle' },
  
  // OBJECTS - HARD
  { id: 53, category: 'OBJECTS', difficulty: 'hard', scrambled: scrambleWord('TELESCOPE'), answer: 'TELESCOPE', hint: 'See distant objects' },
  { id: 54, category: 'OBJECTS', difficulty: 'hard', scrambled: scrambleWord('MICROSCOPE'), answer: 'MICROSCOPE', hint: 'See tiny objects' },
  { id: 55, category: 'OBJECTS', difficulty: 'hard', scrambled: scrambleWord('REFRIGERATOR'), answer: 'REFRIGERATOR', hint: 'Keeps food cold' },
  { id: 56, category: 'OBJECTS', difficulty: 'hard', scrambled: scrambleWord('CALCULATOR'), answer: 'CALCULATOR', hint: 'Does math' },
  
  // ACTIONS - EASY
  { id: 57, category: 'ACTIONS', difficulty: 'easy', scrambled: scrambleWord('RUN'), answer: 'RUN', hint: 'Move fast on feet' },
  { id: 58, category: 'ACTIONS', difficulty: 'easy', scrambled: scrambleWord('EAT'), answer: 'EAT', hint: 'Consume food' },
  { id: 59, category: 'ACTIONS', difficulty: 'easy', scrambled: scrambleWord('SLEEP'), answer: 'SLEEP', hint: 'Rest at night' },
  { id: 60, category: 'ACTIONS', difficulty: 'easy', scrambled: scrambleWord('JUMP'), answer: 'JUMP', hint: 'Go up in the air' },
  { id: 61, category: 'ACTIONS', difficulty: 'easy', scrambled: scrambleWord('SWIM'), answer: 'SWIM', hint: 'Move in water' },
  
  // ACTIONS - MEDIUM
  { id: 62, category: 'ACTIONS', difficulty: 'medium', scrambled: scrambleWord('DANCE'), answer: 'DANCE', hint: 'Move to music' },
  { id: 63, category: 'ACTIONS', difficulty: 'medium', scrambled: scrambleWord('COOK'), answer: 'COOK', hint: 'Prepare food' },
  { id: 64, category: 'ACTIONS', difficulty: 'medium', scrambled: scrambleWord('PAINT'), answer: 'PAINT', hint: 'Create art' },
  { id: 65, category: 'ACTIONS', difficulty: 'medium', scrambled: scrambleWord('TRAVEL'), answer: 'TRAVEL', hint: 'Go to new places' },
  { id: 66, category: 'ACTIONS', difficulty: 'medium', scrambled: scrambleWord('STUDY'), answer: 'STUDY', hint: 'Learn for exams' },
  
  // ACTIONS - HARD
  { id: 67, category: 'ACTIONS', difficulty: 'hard', scrambled: scrambleWord('INVENT'), answer: 'INVENT', hint: 'Create something new' },
  { id: 68, category: 'ACTIONS', difficulty: 'hard', scrambled: scrambleWord('EXPLORE'), answer: 'EXPLORE', hint: 'Discover new places' },
  { id: 69, category: 'ACTIONS', difficulty: 'hard', scrambled: scrambleWord('TRANSLATE'), answer: 'TRANSLATE', hint: 'Convert languages' },
  { id: 70, category: 'ACTIONS', difficulty: 'hard', scrambled: scrambleWord('CONSTRUCT'), answer: 'CONSTRUCT', hint: 'Build something' },
];

export const CATEGORIES = ['ANIMALS', 'FOODS', 'COUNTRIES', 'OBJECTS', 'ACTIONS'] as const;
export const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard'];

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function getRandomScrambledWords(count: number = 10): ScrambledWord[] {
  return shuffleArray(SCRAMBLED_WORDS).slice(0, count);
}

export function getScrambledWordsByCategory(category: string): ScrambledWord[] {
  return SCRAMBLED_WORDS.filter(w => w.category === category);
}

export function getRandomScrambledCategory(): string {
  const randomIndex = Math.floor(Math.random() * CATEGORIES.length);
  return CATEGORIES[randomIndex];
}

export function getDifficultyMultiplier(difficulty: Difficulty): number {
  const multipliers = {
    easy: 1,
    medium: 1.5,
    hard: 2,
  };
  return multipliers[difficulty];
}
