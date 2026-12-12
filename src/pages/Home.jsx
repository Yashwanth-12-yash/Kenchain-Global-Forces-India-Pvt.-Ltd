import HeroSlider from '../components/HeroSlider';
import TickerBar from '../components/TickerBar';
import About from '../components/About';
import Divisions from '../components/Divisions';
import Projects from '../components/Projects';
import WhyChooseUs from '../components/WhyChooseUs';
import ReviewsSection from '../components/ReviewsSection';
import CtaBanner from '../components/CtaBanner';

export default function Home({ onNavigate }) {
  return (
    <>
      <HeroSlider onNavigate={onNavigate} />
      <TickerBar />
      <About compact onNavigate={onNavigate} />
      <Divisions previewOnly onNavigate={onNavigate} />
      <WhyChooseUs />
      <Projects previewOnly onNavigate={onNavigate} />
      <ReviewsSection />
      <CtaBanner onNavigate={onNavigate} />
    </>
  );
}
