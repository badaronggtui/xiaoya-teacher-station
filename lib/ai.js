// AI 备课助手：调用 OpenAI 兼容接口；无 API Key 时自动降级为「模板生成」，功能仍可用。

const SYSTEM =
  '你是一位资深小学教师和教学设计专家，熟悉《义务教育课程标准（2022年版）》。你的任务是帮助小学教师生成高质量、可直接使用的教案和课件大纲。输出要专业、具体、符合课标要求，使用简体中文。';

export async function aiGenerate({ action, context }) {
  const key = process.env.OPENAI_API_KEY;
  if (key) {
    try {
      const text = await callLLM({ action, context, key });
      return { text, degraded: false, reason: 'llm' };
    } catch (e) {
      // LLM 调用失败时降级，保证备课流程不中断
      return { text: fallback(action, context), degraded: true, reason: 'llm_error' };
    }
  }
  return { text: fallback(action, context), degraded: false, reason: 'no_key' };
}

async function callLLM({ action, context, key }) {
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const prompt = buildPrompt(action, context);
  const res = await fetch(`${base}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    }),
  });
  if (!res.ok) throw new Error('llm http ' + res.status);
  const data = await res.json();
  return (data.choices?.[0]?.message?.content || '').trim();
}

function buildPrompt(action, context) {
  const c = context || {};
  const subj = c.subject || '相关学科';
  const title = c.title || '本节课';
  const grade = c.grade || '';
  switch (action) {
    case 'practice-questions':
      return `为${grade}${subj}课《${title}》设计 5 道随堂练习题（含填空、选择、应用各若干），并附参考答案。`;
    case 'expand-objectives':
      return `为${grade}${subj}课《${title}》按「知识与技能 / 过程与方法 / 情感态度与价值观」三维扩充教学目标，每条具体可测。`;
    case 'add-interaction':
      return `为${subj}课《${title}》设计 3 个课堂互动环节（如小组合作、游戏、动手操作），说明活动目标与步骤。`;
    case 'generate-courseware':
      return `为${grade}${subj}课《${title}》生成 6 页课件大纲，每页含标题与 2-3 个要点。`;
    case 'homework-tiers':
      return `为${subj}课《${title}》设计分层作业（基础 / 提升 / 拓展三层），每层 1-2 题。`;
    case 'chat':
      return `${c.prompt || ''}（相关课题：${subj}《${title}》）`;
    case 'generate-lesson-plan':
      return `请为${grade}${subj}《${title}》生成一份完整的小学教案。依据《义务教育课程标准》，输出以下五个部分，每部分用「---」分隔：

一、教学目标
按「知识与技能」「过程与方法」「情感态度与价值观」三维目标，每条具体可测，2-3条。

二、教学重难点
分别列出教学重点和教学难点，各1-2条，简要说明理由。

三、教学过程
按以下环节展开，每环节标注大致用时：
1. 导入新课（约5分钟）
2. 探究新知（约20分钟）
3. 巩固练习（约10分钟）
4. 课堂小结（约5分钟）
每个环节写明教师活动和学生活动。

四、板书设计
用文字描述板书布局，体现知识结构。

五、作业布置
设计2-3项作业，含基础题和拓展题。

请直接输出教案内容，不要加多余的前言。`;
    case 'generate-ppt-outline':
      return `请为${grade}${subj}《${title}》生成 8 页课件PPT大纲。每页格式如下：

【第X页】标题
要点1
要点2
要点3
教学备注：...

要求：
- 第1页：课题封面 + 情境导入
- 第2-3页：新知探究（核心知识点）
- 第4-5页：例题与演示
- 第6页：课堂练习
- 第7页：知识小结
- 第8页：作业布置
每页2-3个要点，语言简洁适合PPT展示。请直接输出大纲内容。`;
    case 'grade-homework': {
      const qs = Array.isArray(c.questions) ? c.questions : [];
      const qBlock = qs.map((q, i) => `${i + 1}. ${q.q}\n   标准答案：${q.answer}`).join('\n');
      const name = c.studentName ? `学生：${c.studentName}\n` : '';
      return `请作为严谨的小学${subj}教师，对以下学生作业逐题批改，依据标准答案判定对错并给出针对性评语。

学科：${subj}　年级：${grade}　课题：《${title}》
${name}
【题目与标准答案】
${qBlock}

【学生作答】
${c.studentWork || ''}

请严格只输出如下 JSON（不要任何多余文字，含 json 代码块标记也不要）：
{
  "items": [
    { "index": 1, "isCorrect": true, "score": 90, "maxScore": 100, "comment": "针对该题的简短批改评语" }
  ],
  "totalScore": 数字,
  "totalMax": 数字,
  "summary": "整体评语：亮点与改进方向"
}`;
    }
    case 'class-analytics': {
      const recs = Array.isArray(c.records) ? c.records : [];
      const rBlock = recs
        .map((r) => `· 课题《${r.title}》(${r.subject} ${r.grade})　学生${r.studentName || '匿名'}　得分${r.score}/${r.maxScore}`)
        .join('\n');
      return `你是班主任兼学科教师，请基于以下班级的多次作业批改记录，做学情分析并给出可落地的教学建议。

【批改记录】
${rBlock}

请严格只输出如下 JSON（不要任何多余文字）：
{
  "avgScore": 数字,
  "mastery": [ { "topic": "知识点名", "pct": 0-100 } ],
  "weakPoints": [ "共性薄弱点1", "共性薄弱点2" ],
  "suggestions": [ { "level": "优生/中等/待提升", "text": "对应的教学建议" } ],
  "focusStudents": [ "需重点关注的学生姓名" ]
}`;
    }
    default:
      return `请就${subj}课《${title}》给出备课建议。`;
  }
}

function fallback(action, context) {
  const c = context || {};
  const subj = c.subject || '数学';
  const title = c.title || '本节课';
  const grade = c.grade || '';
  switch (action) {
    case 'practice-questions':
      return `【${grade}${subj}《${title}》随堂练习】（演示生成，接入大模型后将为真实内容）
1. 填空题：0.8 里面有（ 8 ）个 0.1，0.05 里面有（ 5 ）个 0.01。
2. 选择题：把 1 米平均分成 100 份，1 份是（ C ）。
   A. 0.1 米  B. 1 厘米  C. 0.01 米
3. 应用题：一支铅笔 0.6 元，买 5 支需要多少元？
   答：0.6 × 5 = 3（元）
💡 接入大模型后，题目将按班级学情自动难度分层。`;
    case 'expand-objectives':
      return `【${grade}${subj}《${title}》教学目标扩充】（演示生成）
· 知识与技能：能正确读、写小数，理解小数与十进分数的对应关系。
· 过程与方法：借助米尺、方格纸等操作活动，经历小数意义建构过程，发展几何直观。
· 情感态度与价值观：在解决生活问题中体会数学价值，养成严谨表达习惯。`;
    case 'add-interaction':
      return `【${subj}《${title}》课堂互动环节】（演示生成）
1. 米尺寻宝：两人一组在 1 米尺上指出 0.1、0.01 的位置，理解"平均分"。
2. 小数接龙：随机说一个十进分数，同桌快速说出对应小数。
3. 生活发布会：分享搜集到的生活小数并解释其意义。`;
    case 'generate-courseware':
      return `【${subj}《${title}》课件大纲】（演示生成）
第1页 情境导入：生活中的小数
第2页 认识 0.1：把 1 米平均分成 10 份
第3页 认识 0.01 与 0.001
第4页 计数单位与进率（相邻进率 10）
第5页 巩固练习：课本例题
第6页 小结与作业`;
    case 'homework-tiers':
      return `【${subj}《${title}》分层作业】（演示生成）
· 基础层：完成练习册对应页，读、写本课小数。
· 提升层：用小数表示生活中的 3 个量。
· 拓展层：探究 0.1 与 0.01 之间的进率关系并举例。`;
    case 'chat':
      return `（演示回复）关于「${c.prompt || '这一课'}」，建议从生活情境切入，借助直观模型（米尺 / 方格纸）建立小数表象，再抽象到数概念。接入大模型后，这里会给出针对《${title}》的详细建议。`;
    case 'generate-lesson-plan':
      return `【${grade}${subj}《${title}》完整教案】（演示生成，接入大模型后将为真实内容）
---
一、教学目标
① 知识与技能　理解${title}的核心概念，掌握相关基本方法，能正确解决基础问题。
② 过程与方法　通过观察、操作、比较等活动，经历知识建构过程，发展思维能力和核心素养。
③ 情感态度与价值观　感受学科与生活的联系，培养学习兴趣和良好习惯。
---
二、教学重难点
● 重点　理解${title}的本质含义，掌握基本方法。
● 难点　灵活运用所学知识解决实际问题。
---
三、教学过程
1. 导入新课（约5分钟）　创设生活情境，引出课题，激发学习兴趣。
2. 探究新知（约20分钟）　通过操作、讨论、归纳，建构新知，教师适时引导。
3. 巩固练习（约10分钟）　分层练习，同桌互评，教师巡视指导。
4. 课堂小结（约5分钟）　师生共同回顾本课要点，梳理知识结构。
---
四、板书设计
${title}
核心概念 → 方法归纳 → 典型例题
---
五、作业布置
1. 基础题：完成课本对应练习。
2. 拓展题：搜集生活中的相关实例，下节课分享。

💡 接入大模型后，教案将依据课题自动生成更精准的内容。`;
    case 'generate-ppt-outline':
      return `【${subj}《${title}》PPT大纲】（演示生成，接入大模型后将为真实内容）
---
【第1页】课题导入
· 情境引入：生活中的${title}
· 学习目标展示
教学备注：从学生熟悉的生活场景切入
---
【第2页】新知探究（一）
· 核心概念引入
· 直观演示与操作
教学备注：借助教具建立表象
---
【第3页】新知探究（二）
· 方法归纳
· 知识结构梳理
教学备注：引导学生自主发现规律
---
【第4页】例题精讲
· 典型例题演示
· 解题思路分析
教学备注：示范解题规范
---
【第5页】方法拓展
· 变式训练
· 易错点提醒
教学备注：对比辨析加深理解
---
【第6页】课堂练习
· 基础练习
· 提升练习
教学备注：分层练习及时反馈
---
【第7页】知识小结
· 本课要点回顾
· 知识网络图
教学备注：学生先说教师补充
---
【第8页】作业布置
· 基础作业
· 拓展作业
教学备注：分层布置满足差异

💡 接入大模型后，PPT大纲将依据课题自动生成更精准的内容。`;
    case 'grade-homework': {
      const qs = Array.isArray(c.questions) ? c.questions : [];
      const items = qs.map((q, i) => ({
        index: i + 1,
        isCorrect: true,
        score: 90,
        maxScore: 100,
        comment: '（演示）作答正确，思路清晰。',
      }));
      const obj = {
        items,
        totalScore: qs.length ? 90 * qs.length : 0,
        totalMax: qs.length * 100,
        summary: '（演示模式）接入大模型后将给出真实逐题批改与针对性评语。',
      };
      return JSON.stringify(obj, null, 2);
    }
    case 'class-analytics': {
      const recs = Array.isArray(c.records) ? c.records : [];
      const avg = recs.length
        ? Math.round(recs.reduce((s, r) => s + (Number(r.score) || 0), 0) / recs.length)
        : 0;
      const obj = {
        avgScore: avg,
        mastery: [{ topic: c.title || '本课知识点', pct: 75 }],
        weakPoints: ['（演示）待接入真实批改数据后自动分析'],
        suggestions: [{ level: '待提升', text: '（演示）建议加强基础练习与个别辅导。' }],
        focusStudents: [],
      };
      return JSON.stringify(obj, null, 2);
    }
    default:
      return `已收到请求，正在为《${title}》生成内容（演示模式）。`;
  }
}

// 容错解析：优先直接解析；失败则尝试提取 ```json 围栏或首尾大括号包裹的对象。
export function parseJSON(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    /* ignore */
  }
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) {
    try {
      return JSON.parse(fence[1].trim());
    } catch {
      /* ignore */
    }
  }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try {
      return JSON.parse(text.slice(first, last + 1));
    } catch {
      /* ignore */
    }
  }
  return null;
}
