import localFont from 'next/font/local';
import './globals.css';

const serif = localFont({
  src: './fonts/instrument-serif.woff2', variable: '--f-head', weight: '400', display: 'swap',
  fallback: ['Georgia', 'serif'], adjustFontFallback: 'Times New Roman',
});
const sans = localFont({
  src: './fonts/jakarta.woff2', variable: '--f-body', weight: '400 600', display: 'swap',
  fallback: ['Arial', 'sans-serif'], adjustFontFallback: 'Arial',
});

export const metadata = {
  title: 'True Indonesian Icon - Plataran Indonesia',
  description: 'Hotels, resorts, private cruises, restaurants and venues in Indonesia’s most iconic destinations, from Jakarta to Komodo.',
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#382A1C' };

// "motion" hides reveal targets until GSAP shows them. If the motion code never runs, it is removed after 2.5s.
const boot = `(function(){var d=document.documentElement;d.classList.add('js');if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('motion');setTimeout(function(){if(!window.__rv)d.classList.remove('motion')},2500)}if('scrollRestoration' in history)history.scrollRestoration='manual';})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <link rel="preload" as="image" href="/img/hero-komodo.webp" imageSrcSet="/img/hero-komodo-1280.webp 1280w, /img/hero-komodo.webp 1920w" imageSizes="100vw" fetchPriority="high" />
      </head>
      <body>{children}</body>
    </html>
  );
}
