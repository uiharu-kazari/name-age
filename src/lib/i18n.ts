import type { Sex } from './data'
import type { Kind, Trend } from './stats'

export type Lang = 'en' | 'zh'
export type Who = 'woman' | 'man' | 'person'

export interface Strings {
  tagline: string
  askBefore: string
  askAfter: string
  placeholder: string
  inputLabel: string
  tryLabel: string
  tries: string[]
  example: string
  yearsOld: string
  typicalAge: (name: string) => string
  persona: (name: string, age: number, who: Who) => string
  spread: (young: number, old: number) => string
  kind: Record<Kind, string>
  kindNote: Record<Kind, string>
  legendBorn: string
  legendAlive: string
  peakMark: string
  medianMark: (year: number) => string
  hover: (year: number, born: string, alive: string) => string
  facts: {
    peak: string
    peakDetail: (count: string, oneIn: string, sex: Sex | null) => string
    everBorn: string
    alive: string
    split: string
    splitValue: (pct: string, sex: Sex) => string
    latest: (year: number) => string
    firstSeen: string
    trend: string
    trendValue: Record<Trend, string>
  }
  noAge: string
  noAgeNote: string
  notFoundTitle: (name: string) => string
  notFoundBody: string
  didYouMean: string
  nonLatin: string
  loading: string
  errorTitle: string
  errorBody: string
  retry: string
  share: string
  copied: string
  shareText: (name: string, age: number | null) => string
  method: string
  methodBody: (first: number, last: number, life: string) => string
  builtFor: string
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    tagline: 'Every first name has an age. We worked it out from 145 years of US birth records.',
    askBefore: 'How old does',
    askAfter: 'sound?',
    placeholder: 'your name',
    inputLabel: 'A first name',
    tryLabel: 'Try',
    tries: ['Jennifer', 'Kevin', 'Olivia', 'Karen', 'Liam', 'Dorothy'],
    example: 'Example',
    yearsOld: 'years old',
    typicalAge: (name) => `typical age of a living ${name}`,
    persona: (name, age, who) =>
      `The typical living ${name} is ${/^8|^11|^18/.test(String(age)) ? 'an' : 'a'} ${age}-year-old ${
        who === 'person' ? 'American' : who
      }.`,
    spread: (young, old) => `Half of them are between ${young} and ${old}.`,
    kind: {
      extinct: 'Out of print',
      rare: 'Rare find',
      comeback: 'Comeback name',
      timeless: 'Timeless',
      silent: 'Great-grandparent name',
      boomer: 'Boomer name',
      genx: 'Gen X name',
      millennial: 'Millennial name',
      genz: 'Gen Z name',
      alpha: 'Playground name',
    },
    kindNote: {
      extinct: 'Hardly anyone alive today was given this name.',
      rare: 'Fewer than 2,000 Americans have ever been given it.',
      comeback: 'Common a century ago, nearly gone by mid-century, and back on birth certificates now.',
      timeless: 'In steady use for generations, so it says almost nothing about age.',
      silent: 'Most were born before 1946. You meet more of them in family albums than in classrooms.',
      boomer: 'A Baby Boom name. Statistically, this person remembers the moon landing.',
      genx: 'Born around the 1970s. Somebody’s manager, somebody’s coach, somebody’s mom or dad.',
      millennial: 'Born in the 80s and 90s. Classrooms once had three of them at a time.',
      genz: 'Born around the 2000s. Students and new graduates right now.',
      alpha: 'Mostly children. Call it out at a playground and several heads turn.',
    },
    legendBorn: 'born each year',
    legendAlive: 'still alive today (estimate)',
    peakMark: 'peak',
    medianMark: (year) => `typical one born ${year}`,
    hover: (year, born, alive) => `${year} · ${born} born · about ${alive} alive today`,
    facts: {
      peak: 'Peak year',
      peakDetail: (count, oneIn, sex) =>
        `${count} babies · 1 in ${oneIn} ${sex === 'F' ? 'girls' : sex === 'M' ? 'boys' : 'babies'}`,
      everBorn: 'Born since 1880',
      alive: 'Alive today (estimate)',
      split: 'Given to',
      splitValue: (pct, sex) => `${pct} ${sex === 'F' ? 'girls' : 'boys'}`,
      latest: (year) => `Babies given the name in ${year}`,
      firstSeen: 'First recorded',
      trend: 'Right now',
      trendValue: { rising: 'Rising', fading: 'Fading', steady: 'Holding steady', dormant: 'Dormant' },
    },
    noAge: '—',
    noAgeNote: 'Too few living bearers to estimate an age.',
    notFoundTitle: (name) => `No record of “${name}”.`,
    notFoundBody:
      'A name is in the records only if at least five US babies received it in a single year. Check the spelling, or try a close one.',
    didYouMean: 'Close matches',
    nonLatin: 'Type the name in English letters.',
    loading: 'Reading the registry…',
    errorTitle: 'The records didn’t load.',
    errorBody: 'Check your connection and try again.',
    retry: 'Try again',
    share: 'Copy link to this name',
    copied: 'Link copied',
    shareText: (name, age) =>
      age === null ? `How old does the name ${name} sound?` : `${name} sounds ${age} years old. How old is your name?`,
    method: 'How this works',
    methodBody: (first, last, life) =>
      `Births come from US Social Security Administration records, ${first}–${last}, which list a name for any year in which at least five babies received it. The number still alive is an estimate: each year’s births multiplied by the chance of surviving to today (${life}). It covers people born in the US only and ignores migration, so read it as a well-grounded estimate, not a census.`,
    builtFor: 'Built for Merry Shipmas 2026.',
  },
  zh: {
    tagline: '每个英文名都有年龄。我们用美国 145 年的出生记录把它算了出来。',
    askBefore: '英文名',
    askAfter: '听起来几岁？',
    placeholder: '你的英文名',
    inputLabel: '输入一个英文名',
    tryLabel: '试试',
    tries: ['Cherry', 'Kevin', 'Vivian', 'Jason', 'Coco', 'Dorothy'],
    example: '示例',
    yearsOld: '岁',
    typicalAge: (name) => `在世的 ${name} 的典型年龄`,
    persona: (name, age, who) =>
      `现在美国最典型的 ${name}，是一位 ${age} 岁的${who === 'woman' ? '女士' : who === 'man' ? '男士' : '美国人'}。`,
    spread: (young, old) => `其中一半人的年龄在 ${young} 到 ${old} 岁之间。`,
    kind: {
      extinct: '已经绝版',
      rare: '小众稀有款',
      comeback: '复古回潮款',
      timeless: '经典常青款',
      silent: '太爷爷太奶奶辈',
      boomer: '爷爷奶奶辈',
      genx: '爸爸妈妈辈',
      millennial: '80、90 后的名字',
      genz: '00 后的名字',
      alpha: '小朋友的名字',
    },
    kindNote: {
      extinct: '如今几乎没有在世的美国人叫这个名字。',
      rare: '历史上叫这个名字的美国人不到 2,000 个。',
      comeback: '一百年前很常见，上世纪中叶几乎消失，现在又回到了出生证明上。',
      timeless: '几代人一直在用，所以从名字几乎猜不出年龄。',
      silent: '大多出生在 1946 年以前，在老相册里比在教室里更常见。',
      boomer: '典型的战后婴儿潮名字，统计上这位应该还记得登月直播。',
      genx: '大约出生在 1970 年代，像是谁的经理、谁的教练、谁的爸妈。',
      millennial: '出生在 80、90 年代，当年一个班里可能同时有三个。',
      genz: '大约出生在 2000 年代，现在正是学生和职场新人。',
      alpha: '基本都是小朋友，在游乐场喊一声会有好几个回头。',
    },
    legendBorn: '每年出生人数',
    legendAlive: '如今仍在世（估算）',
    peakMark: '巅峰',
    medianMark: (year) => `最典型的出生于 ${year} 年`,
    hover: (year, born, alive) => `${year} 年 · 出生 ${born} 人 · 约 ${alive} 人在世`,
    facts: {
      peak: '最流行的一年',
      peakDetail: (count, oneIn, sex) =>
        `${count} 个宝宝 · 每 ${oneIn} 个${sex === 'F' ? '女孩' : sex === 'M' ? '男孩' : '新生儿'}里有 1 个`,
      everBorn: '1880 年以来出生',
      alive: '如今在世（估算）',
      split: '性别',
      splitValue: (pct, sex) => `${pct} 是${sex === 'F' ? '女孩' : '男孩'}`,
      latest: (year) => `${year} 年取这个名字的新生儿`,
      firstSeen: '最早出现在记录中',
      trend: '当前趋势',
      trendValue: { rising: '正在升温', fading: '正在降温', steady: '保持稳定', dormant: '几乎没人用了' },
    },
    noAge: '—',
    noAgeNote: '在世的人太少，无法估算年龄。',
    notFoundTitle: (name) => `记录里没有“${name}”。`,
    notFoundBody: '只有某一年至少有 5 个美国新生儿取了这个名字，它才会进入记录。检查一下拼写，或者试试相近的名字。',
    didYouMean: '相近的名字',
    nonLatin: '请用英文字母输入名字。',
    loading: '正在翻阅出生登记册…',
    errorTitle: '记录没有加载出来。',
    errorBody: '请检查网络后重试。',
    retry: '重试',
    share: '复制这个名字的链接',
    copied: '链接已复制',
    shareText: (name, age) =>
      age === null ? `${name} 这个英文名听起来几岁？` : `${name} 这个英文名听起来 ${age} 岁。你的英文名几岁？`,
    method: '数据怎么来的',
    methodBody: (first, last, life) =>
      `出生人数来自美国社会保障局（SSA）${first}–${last} 年的记录：某一年至少有 5 个新生儿取了某个名字，这个名字才会被收录。“如今在世”是估算值：用每年的出生人数乘以活到今天的概率（${life}）。它只统计在美国出生的人，也没有考虑移民，所以请把它当作有依据的估算，而不是人口普查。`,
    builtFor: '为 Merry Shipmas 2026 而作。',
  },
}

export function detectLang(): Lang {
  const param = new URLSearchParams(location.search).get('lang')
  if (param === 'zh' || param === 'en') return param
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
