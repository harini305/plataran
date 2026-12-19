import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Philosophy from '@/components/Philosophy';
import Explore from '@/components/Explore';
import Stay from '@/components/Stay';
import Encounters from '@/components/Encounters';
import Dine from '@/components/Dine';
import Reserve from '@/components/Reserve';
import Footer from '@/components/Footer';
import WhatsAppFloat from '@/components/WhatsAppFloat';

export default function Home() {
  return (
    <>
      <a className="skip" href="#philosophy">Skip to content</a>
      <Header />
      <main className="page">
        <Hero />
        <Philosophy />
        <Explore />
        <Stay />
        <Encounters />
        <Dine />
        <Reserve />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
