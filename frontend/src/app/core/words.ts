/** Built-in word lists for the games. Add words or topics here. */

export interface Word {
  bg: string;
  en: string;
  /** How the English word sounds, in Cyrillic (shown as [ дог ]). */
  say: string;
  /** Picture for the picture quiz and flashcards. */
  pic: string;
  /** Short English example sentence for flashcards. */
  example?: string;
}

export interface Topic {
  id: string;
  name: string;
  color: string;
  words: Word[];
}

export const TOPICS: Topic[] = [
  {
    id: 'animals',
    name: 'Животни',
    color: 'var(--blue)',
    words: [
      { bg: 'котка', en: 'cat', say: 'кет', pic: '🐱', example: 'The cat is sleeping.' },
      { bg: 'куче', en: 'dog', say: 'дог', pic: '🐶', example: 'My dog likes to run.' },
      { bg: 'риба', en: 'fish', say: 'фиш', pic: '🐟', example: 'The fish can swim.' },
      { bg: 'птица', en: 'bird', say: 'бърд', pic: '🐦', example: 'A bird sings in the tree.' },
      { bg: 'кон', en: 'horse', say: 'хорс', pic: '🐴', example: 'The horse is fast.' },
      { bg: 'крава', en: 'cow', say: 'кау', pic: '🐮', example: 'The cow gives milk.' },
      { bg: 'заек', en: 'rabbit', say: 'рабит', pic: '🐰', example: 'The rabbit eats a carrot.' },
      { bg: 'мечка', en: 'bear', say: 'беър', pic: '🐻', example: 'The bear is big.' },
      {
        bg: 'маймуна',
        en: 'monkey',
        say: 'манки',
        pic: '🐵',
        example: 'The monkey eats a banana.',
      },
      { bg: 'слон', en: 'elephant', say: 'елефънт', pic: '🐘', example: 'The elephant is grey.' },
    ],
  },
  {
    id: 'food',
    name: 'Храна',
    color: 'var(--green)',
    words: [
      { bg: 'ябълка', en: 'apple', say: 'епъл', pic: '🍎', example: 'I eat a red apple.' },
      { bg: 'банан', en: 'banana', say: 'бънана', pic: '🍌', example: 'The banana is yellow.' },
      { bg: 'хляб', en: 'bread', say: 'бред', pic: '🍞', example: 'I like bread with butter.' },
      { bg: 'мляко', en: 'milk', say: 'милк', pic: '🥛', example: 'I drink milk every day.' },
      { bg: 'сирене', en: 'cheese', say: 'чийз', pic: '🧀', example: 'Mice love cheese.' },
      { bg: 'яйце', en: 'egg', say: 'ег', pic: '🥚', example: 'I have an egg for breakfast.' },
      { bg: 'морков', en: 'carrot', say: 'керът', pic: '🥕', example: 'The carrot is orange.' },
      {
        bg: 'ягода',
        en: 'strawberry',
        say: 'строубъри',
        pic: '🍓',
        example: 'The strawberry is sweet.',
      },
      { bg: 'вода', en: 'water', say: 'уотър', pic: '💧', example: 'Drink some water.' },
      { bg: 'торта', en: 'cake', say: 'кейк', pic: '🎂', example: 'We have a birthday cake.' },
    ],
  },
  {
    id: 'home',
    name: 'Дом',
    color: 'var(--orange)',
    words: [
      { bg: 'къща', en: 'house', say: 'хаус', pic: '🏠', example: 'This is my house.' },
      { bg: 'книга', en: 'book', say: 'бук', pic: '📕', example: 'I read a book.' },
      { bg: 'легло', en: 'bed', say: 'бед', pic: '🛏️', example: 'I sleep in my bed.' },
      { bg: 'стол', en: 'chair', say: 'чеър', pic: '🪑', example: 'Sit on the chair.' },
      { bg: 'врата', en: 'door', say: 'дор', pic: '🚪', example: 'Close the door, please.' },
      {
        bg: 'прозорец',
        en: 'window',
        say: 'уиндоу',
        pic: '🪟',
        example: 'Look out of the window.',
      },
      { bg: 'часовник', en: 'clock', say: 'клок', pic: '⏰', example: 'The clock is on the wall.' },
      { bg: 'топка', en: 'ball', say: 'бол', pic: '⚽', example: 'Throw me the ball.' },
      { bg: 'чаша', en: 'cup', say: 'кап', pic: '☕', example: 'My cup is blue.' },
      { bg: 'ключ', en: 'key', say: 'кий', pic: '🔑', example: 'Where is the key?' },
    ],
  },
  {
    id: 'nature',
    name: 'Природа',
    color: 'var(--purple)',
    words: [
      { bg: 'слънце', en: 'sun', say: 'сан', pic: '☀️', example: 'The sun is hot.' },
      { bg: 'луна', en: 'moon', say: 'муун', pic: '🌙', example: 'I see the moon at night.' },
      { bg: 'звезда', en: 'star', say: 'стар', pic: '⭐', example: 'A star is shining.' },
      { bg: 'дърво', en: 'tree', say: 'трий', pic: '🌳', example: 'The tree is tall.' },
      { bg: 'цвете', en: 'flower', say: 'флауър', pic: '🌸', example: 'This flower smells nice.' },
      { bg: 'дъжд', en: 'rain', say: 'рейн', pic: '🌧️', example: 'I like the rain.' },
      { bg: 'сняг', en: 'snow', say: 'сноу', pic: '❄️', example: 'The snow is white.' },
      { bg: 'море', en: 'sea', say: 'сий', pic: '🌊', example: 'We swim in the sea.' },
    ],
  },
  {
    id: 'colors',
    name: 'Цветове',
    color: 'var(--yellow-dark)',
    words: [
      { bg: 'червено', en: 'red', say: 'ред', pic: '🔴', example: 'The apple is red.' },
      { bg: 'синьо', en: 'blue', say: 'блу', pic: '🔵', example: 'The sky is blue.' },
      { bg: 'зелено', en: 'green', say: 'грийн', pic: '🟢', example: 'The grass is green.' },
      { bg: 'жълто', en: 'yellow', say: 'йелоу', pic: '🟡', example: 'The sun is yellow.' },
      { bg: 'черно', en: 'black', say: 'блек', pic: '⚫', example: 'My cat is black.' },
      { bg: 'бяло', en: 'white', say: 'уайт', pic: '⚪', example: 'Snow is white.' },
      { bg: 'оранжево', en: 'orange', say: 'óриндж', pic: '🟠', example: 'I have an orange ball.' },
      { bg: 'лилаво', en: 'purple', say: 'пърпъл', pic: '🟣', example: 'Her dress is purple.' },
    ],
  },
];

export const ALL_WORDS: Word[] = TOPICS.flatMap((t) => t.words);

export function topicById(id: string | null | undefined): Topic {
  return TOPICS.find((t) => t.id === id) ?? TOPICS[0];
}

/** Random sample of `n` items, without repeats. */
export function sample<T>(items: readonly T[], n: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

/** Same word every day for everyone: "Дума на деня". */
export function wordOfTheDay(date = new Date()): Word {
  const day = Math.floor(date.getTime() / 86_400_000);
  return ALL_WORDS[day % ALL_WORDS.length];
}

/** Lenient check for typed answers: ignores case, spaces and a leading "a/an/the". */
export function isCorrect(answer: string, expected: string): boolean {
  const norm = (s: string) =>
    s
      .trim()
      .toLowerCase()
      .replace(/^(a|an|the)\s+/, '')
      .replace(/\s+/g, ' ');
  return norm(answer) !== '' && norm(answer) === norm(expected);
}
