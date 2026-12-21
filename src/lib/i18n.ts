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
  tryAnother: string
  go: string
  looking: (name: string) => string
  tries: string[]
  example: string
  yearsOld: string
  typicalAge: (name: string) => string
  persona: (name: string, age: number, who: Who, usBorn?: boolean) => string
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
  smallSample: (people: string) => string
  rareNote: (born: string) => string
  notFoundAsk: string
  how: {
    line: (name: string, alive: string) => string
    open: (age: number) => string
    born: (name: string, born: string, first: number, last: number) => string
    alive: (alive: string, peakBorn: string, peakYear: number, peakAlive: string) => string
    middle: (age: number, young: number, old: number) => string
    source: string
  }
  youMark: (year: number) => string
  fit: {
    title: string
    askBefore: string
    askAfter: string
    yearLabel: string
    range: (first: number, last: number) => string
    match: (name: string, their: number, yours: number) => string
    older: (name: string, their: number, yours: number, gap: number) => string
    younger: (name: string, their: number, yours: number, gap: number) => string
    noAge: (name: string) => string
    ranked: (name: string, year: number, rank: number, sex: Sex) => string
    unranked: (name: string, year: number, sex: Sex) => string
    classmates: (year: number) => string
    sameLetter: (letter: string, year: number) => string
    girls: string
    boys: string
    legend: string
  }
  imp: {
    title: string
    ask: (name: string) => string
    askOrigin: (name: string) => string
    loading: string
    meta: (model: string, seconds: string, cached: boolean) => string
    caveat: string
    limit: string
    unknown: string
    failed: string
  }
  card: { make: string; title: string; hint: string; download: string; shareNative: string; close: string; failed: string }
  game: {
    title: string
    intro: string
    invite: string
    round: (n: number, total: number) => string
    or: string
    choose: (name: string) => string
    right: string
    wrong: string
    reveal: (older: string, olderAge: number, younger: string, youngerAge: number) => string
    next: string
    finish: string
    lookup: (name: string) => string
    scoreLine: (score: number, total: number) => string
    verdict: (score: number) => string
    verdictNote: (score: number) => string
    share: string
    shareText: (score: number, total: number) => string
    again: string
    back: string
    marks: (right: number, wrong: number) => string
  }
  recent: string
  counted: (lookups: string, visitors: string) => string
  privacy: string
}

export const STRINGS: Record<Lang, Strings> = {
  en: {
    tagline: 'Every first name has an age. We computed it from 145 years of US birth records, not an AI guess.',
    askBefore: 'How old does',
    askAfter: 'sound?',
    placeholder: 'your name',
    inputLabel: 'A first name',
    tryLabel: 'Try',
    tryAnother: 'Try another:',
    go: 'Show how old it sounds',
    looking: (name) => `Looking up ${name}…`,
    tries: ['Jennifer', 'Kevin', 'Olivia', 'Karen', 'Liam', 'Dorothy'],
    example: 'Example',
    yearsOld: 'years old',
    typicalAge: (name) => `typical age of a living ${name}`,
    persona: (name, age, who, usBorn) =>
      `The typical ${usBorn ? 'US-born' : 'living'} ${name} is ${/^8|^11|^18/.test(String(age)) ? 'an' : 'a'} ${age}-year-old ${
        who === 'person' ? 'American' : age < 18 ? (who === 'woman' ? 'girl' : 'boy') : who
      }.`,
    spread: (young, old) => `Half of them are between ${young} and ${old}.`,
    kind: {
      extinct: 'Out of print',
      rare: 'Rare in the US',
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
      rare: 'Rare in US records. That says nothing about the rest of the world.',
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
      'These records cover births in the United States only, and list a name when at least five US babies received it in one year. A name can be missing here and common in the rest of the world. If it is a spelling slip, try a close match.',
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
    smallSample: (people) => `Small sample: about ${people} living people, so treat the age as rough.`,
    rareNote: (born) =>
      `Only ${born} US-born people have this name on record. It may be common elsewhere: the records cover US births only, so this is the name’s age in America, not in the world.`,
    notFoundAsk: 'The records can’t help here, but an open model may know the name:',
    how: {
      line: (name, alive) => `The middle age of the roughly ${alive} US-born people named ${name} who are alive today.`,
      open: (age) => `How did we get ${age}?`,
      born: (name, born, first, last) =>
        `Count the births. ${born} US babies were named ${name} between ${first} and ${last}, according to Social Security records.`,
      alive: (alive, peakBorn, peakYear, peakAlive) =>
        `Estimate who is still alive. Each year’s babies are multiplied by the chance of living to today from the official US life table. Of the ${peakBorn} born in ${peakYear}, about ${peakAlive} are alive. In total: about ${alive}.`,
      middle: (age, young, old) =>
        `Take the middle. Line those people up from youngest to oldest: the one in the middle is ${age}. A quarter are younger than ${young}, a quarter older than ${old}.`,
      source: 'No AI is involved in this number. The chart below shows steps 1 and 2 year by year.',
    },
    youMark: (year) => `you, ${year}`,
    fit: {
      title: 'Does it fit you?',
      askBefore: 'I was born in',
      askAfter: '.',
      yearLabel: 'Your birth year',
      range: (first, last) => `The records cover ${first} to ${last}.`,
      match: (name, their, yours) =>
        `You are about ${yours}; the typical ${name} is ${their}. Same generation: the name fits you.`,
      older: (name, their, yours, gap) =>
        `You are about ${yours}; the typical ${name} is ${their}. The name sounds ${gap} years older than you.`,
      younger: (name, their, yours, gap) =>
        `You are about ${yours}; the typical ${name} is ${their}. The name sounds ${gap} years younger than you.`,
      noAge: (name) => `There are too few living people named ${name} to compare.`,
      ranked: (name, year, rank, sex) =>
        `Among ${sex === 'F' ? 'girls' : 'boys'} born in ${year}, ${name} ranked #${rank}.`,
      unranked: (name, year, sex) =>
        `Among ${sex === 'F' ? 'girls' : 'boys'} born in ${year}, ${name} was outside the top 300.`,
      classmates: (year) => `What Americans born in ${year} are actually called`,
      sameLetter: (letter, year) => `Starting with ${letter}, and common for ${year} babies`,
      girls: 'Girls',
      boys: 'Boys',
      legend: 'The small number is how old each name sounds today. Tap a name to look it up.',
    },
    imp: {
      title: 'How it lands · optional AI note',
      ask: (name) => `Ask an open model how “${name}” lands with Americans`,
      askOrigin: (name) => `Ask an open model where “${name}” comes from`,
      loading: 'Asking the model…',
      meta: (model, seconds, cached) =>
        `${model} on Nebius Token Factory · ${cached ? `first answered in ${seconds} s, saved since` : `answered in ${seconds} s`}`,
      caveat:
        'This note is written by an AI model from the statistics above and can be wrong. Every number on this page is computed from records, not by AI.',
      limit: 'Today’s AI notes are used up. Everything else on the page still works.',
      unknown: 'The model only writes about names that are in the records.',
      failed: 'The model didn’t answer. The rest of the page is unaffected.',
    },
    card: {
      make: 'Save as an image',
      title: 'Your name card',
      hint: 'On a phone, press and hold the image to save it.',
      download: 'Download',
      shareNative: 'Share',
      close: 'Close',
      failed: 'The image could not be made on this device.',
    },
    game: {
      title: 'Which name is older?',
      intro: 'Ten pairs of names. Pick the one that sounds older. It starts easy and gets close.',
      invite: 'or play: which name is older?',
      round: (n, total) => `Pair ${n} of ${total}`,
      or: 'or',
      choose: (name) => `${name} sounds older`,
      right: 'Right',
      wrong: 'Wrong',
      reveal: (older, olderAge, younger, youngerAge) =>
        `${older} sounds ${olderAge} and ${younger} sounds ${youngerAge}: ${olderAge - youngerAge} years apart.`,
      next: 'Next pair',
      finish: 'See my score',
      lookup: (name) => `Look up ${name}`,
      scoreLine: (score, total) => `You got ${score} of ${total}.`,
      verdict: (score) =>
        score >= 10 ? 'Perfect ear' : score >= 8 ? 'Sharp ear' : score >= 6 ? 'Decent ear' : 'Fooled by names',
      verdictNote: (score) =>
        score >= 10
          ? 'Every pair right. You could work at the registry.'
          : score >= 8
            ? 'You can hear a generation in a name. The last three pairs are only a few years apart.'
            : score >= 6
              ? 'Better than a coin flip. The last three pairs are only a few years apart.'
              : 'About what a coin flip scores. Names hide their age better than you would think.',
      share: 'Copy my score',
      shareText: (score, total) =>
        `I got ${score}/${total} telling which first names sound older. Can you beat that?`,
      again: 'Play again',
      back: 'Look up a name',
      marks: (right, wrong) => `${right} right, ${wrong} wrong so far`,
    },
    recent: 'Recently looked up',
    counted: (lookups, visitors) => `${lookups} lookups by ${visitors} visitors so far`,
    privacy: 'Usage is counted anonymously: no cookies, no accounts, no IP addresses stored. Only common names are ever listed as recently looked up.',
  },
  zh: {
    tagline: '每个英文名都有年龄。数字来自美国 145 年的出生记录，不是 AI 猜的。',
    askBefore: '英文名',
    askAfter: '听起来几岁？',
    placeholder: '你的英文名',
    inputLabel: '输入一个英文名',
    tryLabel: '试试',
    tryAnother: '再查一个：',
    go: '查看这个名字的年龄',
    looking: (name) => `正在查 ${name}…`,
    tries: ['Cherry', 'Kevin', 'Vivian', 'Jason', 'Coco', 'Dorothy'],
    example: '示例',
    yearsOld: '岁',
    typicalAge: (name) => `在世的 ${name} 的典型年龄`,
    persona: (name, age, who, usBorn) =>
      `${usBorn ? '在美国出生的' : '现在美国最典型的'} ${name}${usBorn ? ' 里，最典型的' : '，'}是一${age < 18 ? '个' : '位'} ${age} 岁的${
        who === 'person' ? '美国人' : age < 18 ? (who === 'woman' ? '女孩' : '男孩') : who === 'woman' ? '女士' : '男士'
      }。`,
    spread: (young, old) => `其中一半人的年龄在 ${young} 到 ${old} 岁之间。`,
    kind: {
      extinct: '已经绝版',
      rare: '在美国很少见',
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
      rare: '在美国的记录里很少见，但这并不代表它在世界其他地方也少见。',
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
    notFoundBody:
      '这份记录只覆盖在美国出生的人，而且某一年至少有 5 个美国新生儿取了这个名字才会被收录。所以一个名字可能在这里查不到，却在世界其他地方很常见。如果只是拼写问题，可以试试相近的名字。',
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
    smallSample: (people) => `样本很小：在世的只有大约 ${people} 人，年龄仅供参考。`,
    rareNote: (born) =>
      `记录里只有 ${born} 个在美国出生的人叫这个名字。它在别的国家可能很常见：这份记录只统计美国的出生人口，所以这是这个名字“在美国”的年龄，而不是在全世界的年龄。`,
    notFoundAsk: '记录帮不上忙，不过开源模型也许认识这个名字：',
    how: {
      line: (name, alive) => `大约 ${alive} 位在美国出生、如今仍在世的 ${name} 的年龄中位数。`,
      open: (age) => `${age} 岁是怎么算出来的？`,
      born: (name, born, first, last) =>
        `先数出生人数。根据美国社会保障局的记录，${first} 到 ${last} 年间共有 ${born} 个美国新生儿取名 ${name}。`,
      alive: (alive, peakBorn, peakYear, peakAlive) =>
        `再估算还有多少人在世。用官方生命表里“活到今天的概率”乘以每一年的出生人数。比如 ${peakYear} 年出生的 ${peakBorn} 人里，大约还有 ${peakAlive} 人在世。合计约 ${alive} 人。`,
      middle: (age, young, old) =>
        `最后取中间。把这些人从小到大排成一队，站在正中间的那位 ${age} 岁。四分之一的人小于 ${young} 岁，四分之一的人大于 ${old} 岁。`,
      source: '这个数字完全不涉及 AI。下面的图表逐年展示了第 1、2 步。',
    },
    youMark: (year) => `你，${year}`,
    fit: {
      title: '这个名字适合你吗？',
      askBefore: '我出生于',
      askAfter: '年。',
      yearLabel: '你的出生年份',
      range: (first, last) => `记录只覆盖 ${first} 到 ${last} 年。`,
      match: (name, their, yours) =>
        `你大约 ${yours} 岁，典型的 ${name} 是 ${their} 岁。你们是同一代人，这个名字很适合你。`,
      older: (name, their, yours, gap) =>
        `你大约 ${yours} 岁，典型的 ${name} 是 ${their} 岁。这个名字听起来比你大 ${gap} 岁。`,
      younger: (name, their, yours, gap) =>
        `你大约 ${yours} 岁，典型的 ${name} 是 ${their} 岁。这个名字听起来比你小 ${gap} 岁。`,
      noAge: (name) => `在世的 ${name} 太少，没法比较。`,
      ranked: (name, year, rank, sex) =>
        `在 ${year} 年出生的美国${sex === 'F' ? '女孩' : '男孩'}里，${name} 排第 ${rank} 名。`,
      unranked: (name, year, sex) =>
        `在 ${year} 年出生的美国${sex === 'F' ? '女孩' : '男孩'}里，${name} 排在 300 名以外。`,
      classmates: (year) => `${year} 年出生的美国同龄人，真正在用的名字`,
      sameLetter: (letter, year) => `以 ${letter} 开头、${year} 年也很常见的名字`,
      girls: '女孩',
      boys: '男孩',
      legend: '名字旁的小数字是它如今听起来的年龄。点一下名字可以查看详情。',
    },
    imp: {
      title: '母语者听感 · 可选的 AI 点评',
      ask: (name) => `让开源模型说说美国人听到“${name}”的感觉`,
      askOrigin: (name) => `问问开源模型“${name}”这个名字从哪里来`,
      loading: '正在询问模型…',
      meta: (model, seconds, cached) =>
        `${model}，运行于 Nebius Token Factory · ${cached ? `首次回答用时 ${seconds} 秒，已保存` : `回答用时 ${seconds} 秒`}`,
      caveat: '这段点评由 AI 模型根据上面的统计数据撰写，可能有误。本页所有数字都来自真实记录的计算，不是 AI 生成的。',
      limit: '今天的 AI 点评额度已用完，页面其他功能不受影响。',
      unknown: '模型只点评记录里存在的名字。',
      failed: '模型没有回应，页面其他功能不受影响。',
    },
    card: {
      make: '生成分享图',
      title: '你的名字卡片',
      hint: '在手机上长按图片即可保存。',
      download: '下载图片',
      shareNative: '分享',
      close: '关闭',
      failed: '这台设备暂时无法生成图片。',
    },
    game: {
      title: '哪个名字更老？',
      intro: '一共 10 组英文名，每组选出听起来年纪更大的那个。前几组很简单，越往后越接近。',
      invite: '或者玩一把：哪个名字更老？',
      round: (n, total) => `第 ${n} / ${total} 组`,
      or: '还是',
      choose: (name) => `${name} 听起来更老`,
      right: '答对了',
      wrong: '答错了',
      reveal: (older, olderAge, younger, youngerAge) =>
        `${older} 听起来 ${olderAge} 岁，${younger} ${youngerAge} 岁，差了 ${olderAge - youngerAge} 岁。`,
      next: '下一组',
      finish: '看看成绩',
      lookup: (name) => `查查 ${name}`,
      scoreLine: (score, total) => `${total} 组里你答对了 ${score} 组。`,
      verdict: (score) => (score >= 10 ? '耳朵满分' : score >= 8 ? '耳朵很灵' : score >= 6 ? '还算靠谱' : '被名字骗了'),
      verdictNote: (score) =>
        score >= 10
          ? '全对。你可以去出生登记处上班了。'
          : score >= 8
            ? '你能从名字里听出年代。最后三组只差几岁，错了不丢人。'
            : score >= 6
              ? '比抛硬币强一些。最后三组只差几岁，确实难。'
              : '和抛硬币差不多。名字比看上去更会藏年龄。',
      share: '复制我的成绩',
      shareText: (score, total) => `“哪个英文名更老？”${total} 组我答对了 ${score} 组，你来试试？`,
      again: '再来一轮',
      back: '查一个名字',
      marks: (right, wrong) => `目前答对 ${right} 组，答错 ${wrong} 组`,
    },
    recent: '大家刚刚查过',
    counted: (lookups, visitors) => `目前已有 ${visitors} 位访客查询了 ${lookups} 次`,
    privacy: '使用情况为匿名统计：不使用 cookie，不需要账号，不保存 IP 地址。“大家刚刚查过”里只会出现常见的名字。',
  },
}

export function detectLang(): Lang {
  const param = new URLSearchParams(location.search).get('lang')
  if (param === 'zh' || param === 'en') return param
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'
}
