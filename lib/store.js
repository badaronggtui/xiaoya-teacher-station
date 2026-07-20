import { prisma } from './db';

/* ============ 默认种子数据 ============ */
export const DEFAULT_SUBJECTS = [
  { id: 'chinese', name: '语文', emoji: '📖' },
  { id: 'math', name: '数学', emoji: '🔢' },
  { id: 'english', name: '英语', emoji: '🔤' },
  { id: 'science', name: '科学', emoji: '🔬' },
  { id: 'music', name: '音乐', emoji: '🎵' },
  { id: 'art', name: '美术', emoji: '🎨' },
  { id: 'pe', name: '体育', emoji: '⚽' },
  { id: 'ict', name: '信息科技', emoji: '💻' },
  { id: 'moral', name: '道德与法治', emoji: '🌱' },
];

export const DEFAULT_LESSON_PLANS = [
  {
    id: 'lp-math-decimal',
    subject: '数学',
    title: '小数的意义（第一课时）',
    grade: '四年级下册',
    unit: '第一单元',
    standard: '依据《义务教育数学课程标准（2022年版）》',
    teacher: '王老师',
    updatedAt: '2026-07-14',
    sections: [
      {
        key: 'goal',
        title: '一、教学目标',
        items: [
          '① 知识与技能　结合具体情境理解小数的意义，知道小数部分的数位顺序，能正确读、写小数。',
          '② 过程与方法　通过操作、观察、比较等活动，经历小数意义建构的过程，发展数感。',
          '③ 情感态度与价值观　感受小数与生活的密切联系，体会数学的简洁与严谨。',
        ],
      },
      {
        key: 'focus',
        title: '二、教学重难点',
        items: [
          '● 重点　理解小数的意义，掌握小数与分数的对应关系，能进行小数与十进分数互化。',
          '● 难点　理解小数相邻计数单位间的进率，建立完整的小数数位概念。',
        ],
      },
      {
        key: 'process',
        title: '三、教学过程',
        items: [
          '1. 创设情境，导入新课（约 5 分钟）　出示商品价格、身高、体温等生活小数，引导学生回顾小数的读法与意义。',
          '2. 探究新知（约 20 分钟）　以 1 米为单位，借助米尺认识 0.1、0.01、0.001，归纳小数的意义与计数单位。',
          '3. 巩固练习（约 10 分钟）　完成课本对应练习，同桌互评，教师巡视指导，及时纠错。',
        ],
      },
      {
        key: 'board',
        title: '四、板书设计',
        items: ['小数的意义', '1/10 = 0.1　1/100 = 0.01　1/1000 = 0.001', '相邻计数单位间的进率：10'],
        board: true,
      },
      {
        key: 'homework',
        title: '五、作业布置',
        items: [
          '1. 完成练习册对应页数的练习；',
          '2. 搜集生活中 3 个小数，并说明它们的意义，下节课与同学分享。',
        ],
      },
    ],
  },
];

export const DEFAULT_COURSEWARE = [
  {
    id: 'cw-math-decimal',
    subject: '数学',
    title: '小数的意义',
    slides: [
      { id: 's1', title: '小数的意义', bullets: ['生活中的小数：价格、身高、体温', '小数是分数的另一种写法'], note: '导入：从生活情境引入' },
      { id: 's2', title: '认识 0.1', bullets: ['把 1 米平均分成 10 份，1 份是 0.1 米', '1/10 = 0.1'], note: '借助米尺建立表象' },
      { id: 's3', title: '认识 0.01 与 0.001', bullets: ['1/100 = 0.01', '1/1000 = 0.001'], note: '类比迁移' },
      { id: 's4', title: '计数单位与进率', bullets: ['相邻计数单位进率是 10', '0.1、0.01、0.001 依次缩小 10 倍'], note: '归纳总结' },
      { id: 's5', title: '巩固练习', bullets: ['课本 Pxx 第 1-3 题', '同桌互评'], note: '练习与反馈' },
      { id: 's6', title: '小结与作业', bullets: ['回顾小数意义', '完成练习册'], note: '小结' },
    ],
  },
];

export const DEFAULT_TEACHING_PLANS = [
  { id: 'tp-1', term: '2025-2026 学年 第二学期', unit: '第一单元 · 小数的意义', lessons: 12, subject: '数学' },
  { id: 'tp-2', term: '2025-2026 学年 第二学期', unit: '第二单元 · 四则运算', lessons: 10, subject: '数学' },
  { id: 'tp-3', term: '2025-2026 学年 第二学期', unit: '第三单元 · 三角形', lessons: 8, subject: '数学' },
  { id: 'tp-4', term: '2025-2026 学年 第一学期', unit: '第一单元 · 大数的认识', lessons: 10, subject: '数学' },
];

/* ============ 幂等 seed（首次访问自动建库填数） ============ */
let seedPromise = null;
export function ensureSeed() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const n = await prisma.subject.count();
      if (n > 0) return;
      await prisma.subject.createMany({ data: DEFAULT_SUBJECTS });
      for (const p of DEFAULT_LESSON_PLANS) {
        await prisma.lessonPlan.create({ data: { ...p, sections: JSON.stringify(p.sections) } });
      }
      for (const c of DEFAULT_COURSEWARE) {
        await prisma.courseware.create({ data: { ...c, slides: JSON.stringify(c.slides) } });
      }
      await prisma.teachingPlan.createMany({ data: DEFAULT_TEACHING_PLANS });
    })().catch((e) => {
      // 避免单次失败导致后续全部 hang；重置以便重试
      seedPromise = null;
      throw e;
    });
  }
  return seedPromise;
}

/* ============ 行 ↔ 业务对象 映射 ============ */
function rowToUser(u) {
  if (!u) return null;
  let subjects = [];
  try {
    subjects = JSON.parse(u.subjects || '[]');
  } catch {
    subjects = [];
  }
  return { ...u, subjects };
}
function parseSections(p) {
  if (!p) return p;
  try {
    return { ...p, sections: JSON.parse(p.sections) };
  } catch {
    return p;
  }
}
function parseSlides(c) {
  if (!c) return c;
  try {
    return { ...c, slides: JSON.parse(c.slides) };
  } catch {
    return c;
  }
}

/* ============ 学科 ============ */
export async function getSubjects() {
  await ensureSeed();
  return prisma.subject.findMany();
}

/* ============ 用户 ============ */
export async function getUsers() {
  await ensureSeed();
  const list = await prisma.user.findMany();
  return list.map(rowToUser);
}
export async function findUserByPhone(phone) {
  await ensureSeed();
  return rowToUser(await prisma.user.findUnique({ where: { phone } }));
}
export async function findUserByOpenid(openid) {
  await ensureSeed();
  return rowToUser(await prisma.user.findUnique({ where: { openid } }));
}
export async function findUserById(id) {
  return rowToUser(await prisma.user.findUnique({ where: { id } }));
}
export async function upsertUser(user) {
  const subjectsStr = JSON.stringify(user.subjects || []);
  await prisma.user.upsert({
    where: { id: user.id },
    update: {
      name: user.name,
      phone: user.phone ?? null,
      openid: user.openid ?? null,
      school: user.school ?? null,
      avatar: user.avatar ?? null,
      subjects: subjectsStr,
      provider: user.provider || 'mock-wechat',
    },
    create: {
      id: user.id,
      name: user.name,
      phone: user.phone ?? null,
      openid: user.openid ?? null,
      school: user.school ?? null,
      avatar: user.avatar ?? null,
      subjects: subjectsStr,
      provider: user.provider || 'mock-wechat',
      createdAt: user.createdAt || new Date().toISOString(),
    },
  });
  return rowToUser(await prisma.user.findUnique({ where: { id: user.id } }));
}

/* ============ 教案 ============ */
export async function getLessonPlans() {
  await ensureSeed();
  const list = await prisma.lessonPlan.findMany();
  return list.map(parseSections);
}
export async function getLessonPlan(id) {
  await ensureSeed();
  return parseSections(await prisma.lessonPlan.findUnique({ where: { id } }));
}
export async function saveLessonPlan(plan) {
  const data = { ...plan, sections: JSON.stringify(plan.sections) };
  await prisma.lessonPlan.upsert({ where: { id: plan.id }, update: data, create: data });
  return plan;
}

/* ============ AI 备课记录 ============ */
export async function getAiLessons(userId) {
  const list = await prisma.aiLesson.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
  });
  return list;
}
export async function getAiLesson(id, userId) {
  return prisma.aiLesson.findFirst({ where: { id, userId } });
}
export async function saveAiLesson(rec) {
  const data = {
    id: rec.id,
    userId: rec.userId,
    subject: rec.subject,
    grade: rec.grade,
    title: rec.title,
    lessonPlan: rec.lessonPlan,
    pptOutline: rec.pptOutline ?? null,
    createdAt: rec.createdAt,
    updatedAt: rec.updatedAt,
  };
  await prisma.aiLesson.upsert({ where: { id: rec.id }, update: data, create: data });
  return rec;
}
export async function deleteAiLesson(id, userId) {
  await prisma.aiLesson.deleteMany({ where: { id, userId } });
  return true;
}

/* ============ AI 智能批改记录 ============ */
export async function getGradings(userId) {
  const list = await prisma.gradingRecord.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return list;
}
export async function saveGrading(rec) {
  const data = {
    userId: rec.userId,
    subject: rec.subject,
    grade: rec.grade,
    title: rec.title,
    studentName: rec.studentName || '',
    questions: JSON.stringify(rec.questions || []),
    studentWork: rec.studentWork || '',
    score: rec.score || 0,
    maxScore: rec.maxScore || 100,
    feedback: rec.feedback || '',
    createdAt: rec.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  if (rec.id) {
    const existing = await prisma.gradingRecord.findFirst({ where: { id: rec.id, userId: rec.userId } });
    if (existing) {
      const { id, createdAt, ...rest } = data;
      await prisma.gradingRecord.update({ where: { id: rec.id }, data: rest });
      return { ...rec, id: rec.id };
    }
  }
  const created = await prisma.gradingRecord.create({ data });
  return { ...rec, id: created.id, createdAt: created.createdAt };
}
export async function deleteGrading(id, userId) {
  await prisma.gradingRecord.deleteMany({ where: { id, userId } });
  return { ok: true };
}

/* ============ 课件PPT ============ */
export async function getCoursewareList() {
  await ensureSeed();
  return prisma.courseware.findMany();
}
export async function getCourseware(id) {
  await ensureSeed();
  return parseSlides(await prisma.courseware.findUnique({ where: { id } }));
}
export async function saveCourseware(cw) {
  const data = { ...cw, slides: JSON.stringify(cw.slides) };
  await prisma.courseware.upsert({ where: { id: cw.id }, update: data, create: data });
  return cw;
}

/* ============ 教学计划 ============ */
export async function getTeachingPlans() {
  await ensureSeed();
  return prisma.teachingPlan.findMany();
}
