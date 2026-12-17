import { BrandStory } from '../components/home/BrandStory';
import { CursorAura } from '../components/home/CursorAura';
import { Ribbons } from '../components/home/Ribbons';
import { Comparison } from '../components/home/Comparison';
import { Differentiators } from '../components/home/Differentiators';
import { FaqSection } from '../components/home/FaqSection';
import { Hero } from '../components/home/Hero';
import { QuickBuyBar } from '../components/home/QuickBuyBar';
import { QuickShop } from '../components/home/QuickShop';
import { HowToUse } from '../components/home/HowToUse';
import { IngredientStory } from '../components/home/IngredientStory';
import { Lifestyle } from '../components/home/Lifestyle';
import { Makers } from '../components/home/Makers';
import { Newsletter } from '../components/home/Newsletter';
import { NutritionSection } from '../components/home/NutritionSection';
import { PhilosophyStrip } from '../components/home/PhilosophyStrip';
import { Showcase } from '../components/home/Showcase';
import '../components/home/home.css';
import { faqs, seo } from '../content/site';
import { Seo, faqLd, organizationLd, productLd } from '../lib/seo';

export default function Home() {
  return (
    <>
      <Seo title={seo.title} description={seo.description} path="/" type="product" jsonLd={[organizationLd, productLd, faqLd(faqs.slice(0, 8))]} />
      <span className="scrollbar" aria-hidden="true" />
      <CursorAura />
      <div className="home3d">
      <Hero />
      <QuickShop />
      <Ribbons />
      <PhilosophyStrip />
      <Showcase />
      <Differentiators />
      <IngredientStory />
      <NutritionSection />
      <Lifestyle />
      <HowToUse />
      <BrandStory />
      <Comparison />
      <Makers />
      <FaqSection />
      <Newsletter />
      </div>
      <QuickBuyBar />
    </>
  );
}
