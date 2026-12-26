// 外部下载地址。完整日记 PDF 托管在 Seeed 文件服务器，不入本仓库。
//
// 跨域链接上的 download 属性会被浏览器忽略，所以页面用 target="_blank" 打开，
// 由浏览器内置 PDF 阅读器提供保存。

export const CAPTAINS_DIARY_PDF_URL =
  'https://files.seeedstudio.com/Chaihuo-Makerspace/MCV_Captains_Diary_Complete.pdf';

// PDF 内容规模，下载按钮的补充说明用；重新导出 PDF 后同步更新。
export const CAPTAINS_DIARY_PDF_STATS = {
  volumes: 8,
  articles: 44,
  stops: 178,
  pages: 488,
} as const;
