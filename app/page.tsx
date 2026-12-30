import type { Metadata } from 'next';
import { About } from '@/components/About';
import { AppData } from '@/components/AppData';
import { Bench } from '@/components/Bench';
import { Captures } from '@/components/Captures';
import { CaptureScene } from '@/components/CaptureScene';
import { CopyText } from '@/components/CopyText';
import { Drawing } from '@/components/Drawing';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { Modes } from '@/components/Modes';
import { PdfCuts } from '@/components/PdfCuts';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <CaptureScene />
        <Bench />
        <Modes />
        <Drawing />
        <CopyText />
        <Captures />
        <PdfCuts />
        <About />
      </main>
      <Footer />
      <AppData />
    </>
  );
}
