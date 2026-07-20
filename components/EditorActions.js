'use client';

import { useState } from 'react';
import Button from './ui/Button';
import { useToast } from './ui/ToastProvider';

/**
 * 编辑器顶栏操作区（客户端）。
 * - variant="lesson"    → 保存 / 导出（教案）
 * - variant="courseware"→ 预览 / 导出 HTML / 分享（课件）
 * 所有动作均通过 Toast 给出用户反馈。
 */
export default function EditorActions({ variant = 'lesson', cwId }) {
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  if (variant === 'courseware') {
    function onPreview() {
      setPreviewing(true);
      setTimeout(() => {
        setPreviewing(false);
        toast.info('已进入预览模式（演示）', { title: '预览' });
      }, 500);
    }
    function onShare() {
      toast.info('分享链接已复制到剪贴板', { title: '分享' });
    }
    function onExportHtml() {
      setExporting(true);
      toast.info('正在生成 HTML 文件…', { title: '导出中' });
      const w = typeof window !== 'undefined' ? window.open(`/api/export/html?id=${cwId}`, '_blank') : null;
      if (!w) toast.error('浏览器拦截了下载，请允许弹出窗口后重试');
      setTimeout(() => setExporting(false), 800);
    }
    return (
      <>
        <Button variant="outline" size="md" loading={previewing} onClick={onPreview}>
          预览
        </Button>
        <Button variant="primary" size="md" loading={exporting} onClick={onExportHtml}>
          导出 HTML
        </Button>
        <Button variant="outline" size="md" onClick={onShare}>
          分享
        </Button>
      </>
    );
  }

  // lesson（默认）
  function onSave() {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      toast.success('已保存为本地草稿', { title: '保存成功' });
    }, 600);
  }
  function onExport() {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      toast.success('教案导出文件已生成', { title: '导出完成' });
    }, 800);
  }
  return (
    <>
      <Button variant="outline" size="md" loading={saving} onClick={onSave}>
        保存
      </Button>
      <Button variant="primary" size="md" loading={exporting} onClick={onExport}>
        导出
      </Button>
    </>
  );
}
