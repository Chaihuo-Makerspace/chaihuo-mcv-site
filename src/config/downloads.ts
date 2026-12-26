// 外部下载地址。完整日记 PDF 托管在 Seeed 文件服务器，不入本仓库。
// 权威字段在 src/data/expeditions.json，这里保留兼容导出。
//
// 跨域链接上的 download 属性会被浏览器忽略，所以页面用 target="_blank" 打开，
// 由浏览器内置 PDF 阅读器提供保存。

import { type ExpeditionDiaryPdfStats, getActiveExpedition } from '@/lib/fleet';

const activeDiaryPdf = getActiveExpedition().diaryPdf;

const EMPTY_DIARY_PDF_STATS: ExpeditionDiaryPdfStats = {
  volumes: 0,
  articles: 0,
  stops: 0,
  pages: 0,
};

export const CAPTAINS_DIARY_PDF_URL = activeDiaryPdf?.url ?? '';

// PDF 内容规模，下载按钮的补充说明用；重新导出 PDF 后同步更新 src/data/expeditions.json。
export const CAPTAINS_DIARY_PDF_STATS: Readonly<ExpeditionDiaryPdfStats> =
  activeDiaryPdf?.stats ?? EMPTY_DIARY_PDF_STATS;
