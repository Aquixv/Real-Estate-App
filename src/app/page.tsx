// Notice: NO "use client" here! This is now a Server Component.
import { Suspense } from 'react';
import Image from 'next/image';
import styles from './page.module.css';
import HeroSearch from '@/components/HeroSearch';
import FeaturedProperties from '@/components/FeaturedComponents';
import PopularLocations from '@/components/PopularLocations';
import AgentCTA from '@/components/AgentCTA';

export default function Home() {
  return (
    <main>
      <section className={styles.darkHero}>
        <Image
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c"
          alt="Luxury Real Estate Hero"
          fill
          className={styles.darkHeroBg}
          priority
        />

        <div className={styles.heroContent}>
          <h1 className={styles.darkHeadline}>
            Find The Right<br />Property
          </h1>

          <p className={styles.darkSubtext}>
            Search thousands of homes, land, and commercial properties for sale and rent across every major city.
          </p>

          <HeroSearch />
        </div>
      </section>

      <Suspense fallback={<div style={{ padding: '3rem 2rem', textAlign: 'center' }}>Loading featured properties...</div>}>
        <FeaturedProperties />
      </Suspense>

      <PopularLocations />
      <AgentCTA />
    </main>
  );
}