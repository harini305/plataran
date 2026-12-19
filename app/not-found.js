import Link from 'next/link';

export const metadata = { title: 'Page not found - Plataran Indonesia' };

export default function NotFound() {
  return (
    <main className="nf">
      <img src="/img/logo-light.png" alt="Plataran Indonesia" width="220" height="135" className="nf-logo" />
      <h1>This page isn’t on our map</h1>
      <p>The link may be old. Every Plataran destination, stay and venue is on the home page.</p>
      <Link href="/" prefetch={false} className="btn btn-gold">Back to Plataran</Link>
    </main>
  );
}
