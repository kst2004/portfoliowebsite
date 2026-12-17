import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import SelectedWorks from '../components/SelectedWorks';
import Capabilities from '../components/Capabilities';
import About from '../components/About';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

/**
 * Arrive (hero) → the work, every project in one gallery (selected works) →
 * what is in progress (now building) and being explored (experiments) → what
 * it is all built on (capabilities) → who made it and how (about, with
 * the process as a strip inside it) → connect.
 *
 * The work stays first; the person is introduced once it has made the case.
 */
export default function HomePage() {
  return (
    <div className="page-ground relative min-h-screen overflow-x-clip text-white">
      <Navbar />
      <main id="main-content">
        <Hero />
        <SelectedWorks />
        <Capabilities />
        <About />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
