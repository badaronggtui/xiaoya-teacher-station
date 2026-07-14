// AI 备课助手：调用 OpenAI 兼容接口；无 API Key 时自动降级为「模板生成」，功能仍可用。

const SYSTEM =
  '你是小学教师的 AI 备课助手，熟悉《义务教育课程标准》。输出要简洁、专业、可直接用于教案或课件，使用简体中文。';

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
    default:
      return `已收到请求，正在为《${title}》生成内容（演示模式）。`;
  }
}
