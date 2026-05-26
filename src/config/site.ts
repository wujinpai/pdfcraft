export const siteConfig = {
  name: 'PDFCraft',
  description: '专业 PDF 工具 - 免费、私密、基于浏览器。在线合并、拆分、压缩、转换和编辑 PDF 文件，无需上传到服务器。',
  url: 'https://pdfcraft.devtoolcafe.com',
  ogImage: '/images/og-image.png',
  links: {
    github: 'https://github.com/PDFCraftTool/pdfcraft',
    twitter: 'https://twitter.com/pdfcraft',
  },
  creator: 'PDFCraft Team',
  keywords: [
    'PDF工具',
    'PDF编辑器',
    '合并PDF',
    '拆分PDF',
    '压缩PDF',
    '转换PDF',
    '免费PDF工具',
    '在线PDF编辑器',
    '浏览器PDF处理',
    '私密PDF处理',
  ],
  seo: {
    titleTemplate: '%s | PDFCraft',
    defaultTitle: 'PDFCraft - 专业 PDF 工具',
    twitterHandle: '@pdfcraft',
    locale: 'zh_CN',
  },
};

export const navConfig = {
  mainNav: [
    { title: '首页', href: '/' },
    { title: '工具', href: '/tools' },
    { title: '关于', href: '/about' },
    { title: '常见问题', href: '/faq' },
  ],
  footerNav: [
    { title: '隐私政策', href: '/privacy' },
    { title: '服务条款', href: '/terms' },
    { title: '联系我们', href: '/contact' },
  ],
};
