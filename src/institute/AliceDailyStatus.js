const MOODS = [
  {
    moodId: "happy",
    label: "ごきげん！",
    message: "今日はなんだか、とってもいい気分です！",
    image: "alice_happy.png"
  },
  {
    moodId: "angry",
    label: "ぷんぷん！",
    message: "むむっ……今日はちょっとごきげんななめです。",
    image: "alice_angry.png"
  },
  {
    moodId: "sleepy",
    label: "ねむい…",
    message: "ふわぁ……今日は少し眠たいみたいです。",
    image: "alice_sleepy.png"
  },
  {
    moodId: "excited",
    label: "わくわく！",
    message: "今日は何か楽しいことが起こりそう！",
    image: "alice_excited.png"
  },
  {
    moodId: "thinking",
    label: "ふむふむ…",
    message: "何か面白いことを考えているようです。",
    image: "alice_thinking.png"
  },
  {
    moodId: "normal",
    label: "ふつう",
    message: "今日も研究所で、ゆっくり過ごしましょう。",
    image: "alice_normal.png"
  }
];

export function getJapanDateKey(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("date must be a valid Date");
  }

  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function getDailyAliceStatus(date = new Date()) {
  const dateKey = getJapanDateKey(date);
  let hash = 0;
  for (let index = 0; index < dateKey.length; index += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(index)) >>> 0;
  }
  const mood = MOODS[hash % MOODS.length];

  return {
    dateKey,
    ...mood
  };
}
