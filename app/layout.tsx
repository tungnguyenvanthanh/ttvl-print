import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { StudioWorkspaceProvider } from '@/components/providers/StudioWorkspaceProvider';

export const metadata: Metadata = {
  title: 'TNL DESIGN & PRINT — Xưởng Thiết Kế, In Ấn & Quà Tặng Chuyển Nhiệt',
  description:
    'Xưởng thiết kế sáng tạo, in ấn đa chất liệu và sản xuất quà tặng chuyển nhiệt chuyên nghiệp tại TP.HCM — mô phỏng quy trình Epson SC-F530 3D, báo giá thời gian thực và đặt in nhanh.',
  openGraph: {
    title: 'TNL DESIGN & PRINT — Xưởng Thiết Kế, In Ấn & Quà Tặng Chuyển Nhiệt',
    description:
      'Giải pháp thiết kế, in nhanh kỹ thuật số, bao bì hộp cứng, UV khổ lớn và in chuyển nhiệt Epson UltraChrome DS chuẩn màu 99%.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TNL DESIGN & PRINT',
    description:
      'Xưởng thiết kế, in ấn đa chất liệu và sản xuất quà tặng chuyển nhiệt chuyên nghiệp.',
  },
};

const themeInitScript = `
(function() {
  try {
    var mode = localStorage.getItem('tnl_theme_mode') || 'system';
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var isDark = mode === 'dark' || (mode === 'system' && prefersDark);
    document.documentElement.classList.toggle('dark', isDark);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..600&family=JetBrains+Mono:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#F8FAFC] text-[#1E293B] dark:bg-[#111827] dark:text-[#F8FAFC] transition-colors duration-200 selection:bg-[#F37021]/20 selection:text-[#F37021]"
      >
        <ThemeProvider>
          <StudioWorkspaceProvider>{children}</StudioWorkspaceProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
