import { Download } from 'lucide-react';

interface Props {
  /** 按钮文案，来自 i18n 字典 */
  label: string;
  /** 卷数、页数等补充说明，来自 i18n 字典；为空则不渲染 */
  hint?: string;
  href: string;
  /** 调用方决定按钮形态（主按钮 / 次按钮），这里只管结构 */
  className?: string;
}

/**
 * 完整日记 PDF 的下载入口。首页收官状态条、「旅途日记」区块和 /journals 页头共用。
 *
 * PDF 在 Seeed 文件服务器上，跨域链接的 download 属性会被浏览器忽略，
 * 所以用 target="_blank" 打开，由浏览器内置阅读器负责保存。
 */
export default function JournalDownloadLink({ label, hint, href, className = '' }: Props) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid="journal-download"
      className={`inline-flex items-center gap-2 cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${className}`}
    >
      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
      {hint ? <span className="text-neutral-500 font-normal">{hint}</span> : null}
    </a>
  );
}
