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

const INVITATION_DESTINATIONS = [
  { facilityId: "library", facilityName: "図書室", message: "今日は図書室で、面白そうな本を探してみませんか？" },
  { facilityId: "gallery", facilityName: "ギャラリー", message: "今日はギャラリーに行きませんか？新しい発見があるかもしれません！" },
  { facilityId: "courtyard", facilityName: "中庭", message: "今日は中庭で、少しのんびり過ごしませんか？" },
  { facilityId: "music_room", facilityName: "音楽室", message: "今日は音楽室に行ってみたいです。一緒に聴きましょう！" },
  { facilityId: "dining_room", facilityName: "食堂", message: "食堂に行きませんか？何かおいしいものを食べたいです！" }
];

export function getDailyAliceInvitation(date = new Date()) {
  const dateKey = getJapanDateKey(date);
  const [year, month, day] = dateKey.split("-").map(Number);
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000);

  // Invite every third Japan calendar day, rotating destinations in a fixed cycle.
  // This guarantees that all destinations are visited evenly and no invitation
  // destination repeats on consecutive invitation days.
  if (dayNumber % 3 !== 0) return null;

  // Alice does not invite the player when she is angry or too sleepy.
  const moodId = getDailyAliceStatus(date).moodId;
  if (moodId === "angry" || moodId === "sleepy") return null;

  const invitationNumber = Math.floor(dayNumber / 3);
  const destination = INVITATION_DESTINATIONS[
    ((invitationNumber % INVITATION_DESTINATIONS.length) + INVITATION_DESTINATIONS.length)
      % INVITATION_DESTINATIONS.length
  ];
  return { dateKey, ...destination };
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

export function getNextDailyAliceInvitation(date = new Date()) {
  const startDateKey = getJapanDateKey(date);
  const [year, month, day] = startDateKey.split("-").map(Number);
  const start = new Date(Date.UTC(year, month - 1, day));

  for (let offset = 1; offset <= 15; offset += 1) {
    const candidate = new Date(start.getTime() + offset * 86400000);
    const invitation = getDailyAliceInvitation(candidate);
    if (invitation) return invitation;
  }
  return null;
}

