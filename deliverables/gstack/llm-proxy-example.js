// ============================================================
// 小芽 AI · 真实大模型后端代理（示例 / 预留接入点）
// ------------------------------------------------------------
// 作用：前端 design-to-code-full-app.html 的 callLLM() 在 LLM_REAL=true 时
//       会 POST 到 /api/chat。本服务提供该端点，持有厂商 Key，转发到真实大模型。
//
// 启用步骤：
//   1) 安装依赖： npm i express
//   2) 配置环境变量（任选厂商填对应 Key）：
//        set OPENAI_API_KEY=sk-xxx
//        set ANTHROPIC_API_KEY=sk-ant-xxx
//        set DEEPSEEK_API_KEY=sk-xxx
//        set QWEN_API_KEY=sk-xxx        （阿里云百炼 DashScope）
//        set MOONSHOT_API_KEY=sk-xxx     （Kimi）
//   3) 启动： node llm-proxy-example.js   （默认端口 3000）
//   4) 将前端 HTML 与代理同域部署，或用反向代理把 /api/chat 指向本服务
//   5) 在前端把 LLM_REAL 改为 true（位于 LLM_CONFIG 定义下方）
//
// 安全：Key 只存在于服务端，绝不下发到浏览器；前端永远不直接接触厂商 API。
// ============================================================
const express = require('express');
const app = express();
app.use(express.json());

// provider -> 厂商真实端点（openai / deepseek / qwen / moonshot 均为 OpenAI 兼容格式）
const PROVIDERS = {
  openai:    { key: () => process.env.OPENAI_API_KEY,    url: 'https://api.openai.com/v1/chat/completions',                 modelDefault: 'gpt-4o' },
  deepseek:  { key: () => process.env.DEEPSEEK_API_KEY,  url: 'https://api.deepseek.com/chat/completions',                  modelDefault: 'deepseek-chat' },
  qwen:      { key: () => process.env.QWEN_API_KEY,      url: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', modelDefault: 'qwen-max' },
  moonshot:  { key: () => process.env.MOONSHOT_API_KEY,  url: 'https://api.moonshot.cn/v1/chat/completions',                modelDefault: 'moonshot-v1-8k' },
  anthropic: { key: () => process.env.ANTHROPIC_API_KEY, url: 'https://api.anthropic.com/v1/messages',                      modelDefault: 'claude-3-5-sonnet-20241022' }
};

function sseHeaders(res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();
}

// Anthropic 使用独立消息格式 + SSE
async function handleAnthropic(p, model, prompt, res) {
  const r = await fetch(p.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': p.key(), 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: model || p.modelDefault, max_tokens: 1024, messages: [{ role: 'user', content: prompt }], stream: true })
  });
  const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '';
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop();
    for (const line of lines) {
      const t = line.trim(); if (!t.startsWith('data:')) continue;
      try {
        const j = JSON.parse(t.slice(5).trim());
        if (j.type === 'content_block_delta' && j.delta && j.delta.text) {
          res.write('data: ' + JSON.stringify({ delta: j.delta.text }) + '\n\n');
        }
      } catch (e) {}
    }
  }
  res.write('data: [DONE]\n\n'); res.end();
}

// OpenAI 兼容（openai / deepseek / qwen / moonshot）
async function handleOpenAI(p, model, prompt, res) {
  const r = await fetch(p.url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'authorization': 'Bearer ' + p.key() },
    body: JSON.stringify({ model: model || p.modelDefault, messages: [{ role: 'user', content: prompt }], stream: true })
  });
  const reader = r.body.getReader(), dec = new TextDecoder(); let buf = '';
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    const blocks = buf.split('\n\n'); buf = blocks.pop();
    for (const blk of blocks) {
      const line = blk.replace(/^data:\s?/, '').trim();
      if (!line) continue;
      if (line === '[DONE]') { res.write('data: [DONE]\n\n'); continue; }
      try {
        const j = JSON.parse(line);
        const d = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
        if (d) res.write('data: ' + JSON.stringify({ delta: d }) + '\n\n');
      } catch (e) {}
    }
  }
  res.write('data: [DONE]\n\n'); res.end();
}

app.post('/api/chat', async (req, res) => {
  const { provider, model, prompt } = req.body || {};
  const p = PROVIDERS[provider];
  if (!p) return res.status(400).json({ error: 'unknown provider: ' + provider });
  const key = p.key();
  if (!key) return res.status(500).json({ error: 'missing API key for provider: ' + provider });

  sseHeaders(res);
  try {
    if (provider === 'anthropic') await handleAnthropic(p, model, prompt, res);
    else await handleOpenAI(p, model, prompt, res);
  } catch (e) {
    res.write('data: ' + JSON.stringify({ delta: '⚠️ 代理调用失败：' + e.message }) + '\n\n');
    res.write('data: [DONE]\n\n'); res.end();
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('小芽 LLM 代理已启动：http://localhost:' + PORT + '/api/chat'));
