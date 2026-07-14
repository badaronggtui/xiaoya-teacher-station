import { NextResponse } from 'next/server';
import { getCourseware } from '@/lib/store';
import { getSession } from '@/lib/auth';

/**
 * 课件 PPT 导出为独立 HTML 网页（满足「可导出 HTML」诉求）。
 * 产物为自包含单文件：内联样式 + 幻灯片翻页 + 缩略图导航，可直接双击打开。
 */
export async function GET(req) {
  // F-06：仅登录教师可导出（失效访问控制防护）
  const u = await getSession();
  if (!u) return new NextResponse('Unauthorized', { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') || 'cw-math-decimal';
  const cw = await getCourseware(id);
  if (!cw) return new NextResponse('课件不存在', { status: 404 });

  const html = buildDeck(cw);
  const filename = safeFilename(cw.id);
  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}.html"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

// F-06：剥离响应头注入字符（引号 / 控制符 / 路径分隔符等），仅保留安全文件名字符
function safeFilename(id) {
  const cleaned = String(id || 'courseware')
    .replace(/[^A-Za-z0-9._-]/g, '_')
    .slice(0, 64);
  return cleaned || 'courseware';
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function buildDeck(cw) {
  const slides = cw.slides
    .map(
      (s, i) => `
    <section class="slide" data-index="${i}">
      <div class="slide-no">${i + 1} / ${cw.slides.length}</div>
      <h1>${esc(s.title)}</h1>
      <ul>${s.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
      ${s.note ? `<div class="note">💡 讲授提示：${esc(s.note)}</div>` : ''}
    </section>`
    )
    .join('');

  const thumbs = cw.slides
    .map(
      (s, i) => `
    <button class="thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
      <span class="thumb-no">${i + 1}</span>
      <span class="thumb-title">${esc(s.title)}</span>
    </button>`
    )
    .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(cw.title)} · 课件</title>
<style>
  :root{ --story:#FFC857; --coral:#FF8C7A; --ink:#2D2A26; --mut:#8A7F70; }
  *{box-sizing:border-box;margin:0;padding:0;}
  body{font-family:'Noto Sans SC','Quicksand',system-ui,sans-serif;background:#FFFAF0;color:var(--ink);display:flex;height:100vh;overflow:hidden;}
  .stage{flex:1;position:relative;display:flex;align-items:center;justify-content:center;padding:32px;}
  .slide{display:none;width:min(900px,92%);background:#fff;border:1px solid #F0E3C4;border-radius:18px;padding:56px 64px;box-shadow:0 10px 30px rgba(60,50,30,.10);}
  .slide.active{display:block;animation:fade .35s ease;}
  @keyframes fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  .slide-no{color:var(--mut);font-size:14px;margin-bottom:18px;}
  .slide h1{font-size:34px;margin-bottom:24px;}
  .slide ul{list-style:none;display:flex;flex-direction:column;gap:14px;}
  .slide li{padding-left:22px;position:relative;font-size:19px;line-height:1.6;color:#5C5147;}
  .slide li::before{content:'';position:absolute;left:0;top:11px;width:9px;height:9px;border-radius:3px;background:var(--story);}
  .note{margin-top:26px;background:#FFF3DA;border-radius:12px;padding:14px 18px;font-size:15px;color:#5C5147;}
  .side{width:200px;background:#fff;border-left:1px solid #F0E3C4;padding:18px;overflow:auto;display:flex;flex-direction:column;gap:10px;}
  .side h3{font-size:13px;color:var(--mut);margin-bottom:4px;}
  .thumb{display:flex;flex-direction:column;gap:2px;text-align:left;background:#FFFAF0;border:1px solid #F0E3C4;border-radius:10px;padding:10px 12px;cursor:pointer;font-family:inherit;transition:.15s;}
  .thumb:hover{border-color:var(--story);}
  .thumb.active{border-color:var(--story);background:#FFF3DA;}
  .thumb-no{font-size:12px;color:var(--mut);}
  .thumb-title{font-size:14px;color:var(--ink);}
  .nav{position:absolute;bottom:24px;display:flex;gap:12px;}
  .nav button{width:40px;height:40px;border-radius:50%;border:1px solid #F0E3C4;background:#fff;cursor:pointer;font-size:18px;}
  .brand{position:absolute;top:24px;left:32px;font-weight:700;color:#5C5147;}
  .brand span{color:var(--story);}
</style>
</head>
<body>
  <div class="stage">
    <div class="brand">小芽<span>教师</span> · ${esc(cw.subject)}课件</div>
    ${slides}
    <div class="nav">
      <button onclick="go(-1)">‹</button>
      <button onclick="go(1)">›</button>
    </div>
  </div>
  <aside class="side">
    <h3>幻灯片</h3>
    ${thumbs}
  </aside>
<script>
  const slides=[...document.querySelectorAll('.slide')];
  const thumbs=[...document.querySelectorAll('.thumb')];
  let cur=0;
  function show(i){cur=(i+slides.length)%slides.length;slides.forEach((s,k)=>s.classList.toggle('active',k===cur));thumbs.forEach((t,k)=>t.classList.toggle('active',k===cur));}
  function go(d){show(cur+d);}
  thumbs.forEach(t=>t.onclick=()=>show(+t.dataset.index));
  document.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);});
  show(0);
</script>
</body>
</html>`;
}
