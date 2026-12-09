import { useEffect } from 'react';
import { usePortfolioConfig } from './hooks/usePortfolioConfig';
import { usePreferences } from './context/preferences';
import { PAGE_META, canonicalFor } from './seo/meta';
import Header from './components/Header';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';
import Footer from './components/Footer';
import Experience from './components/Experience';
import EasterEggs from './easter-eggs/EasterEggs';

// Import custom configuration here if different from default
// import { customPortfolioConfig } from './config/custom.config';

function App() {
  // Use the portfolio configuration hook
  // To customize, pass your custom config: usePortfolioConfig(customPortfolioConfig)
  const { config, isLoading, error } = usePortfolioConfig();
  const { locale } = usePreferences();

  // Keep the head in step with the language (the prerendered HTML already carries the initial values).
  useEffect(() => {
    const m = PAGE_META[locale];
    document.title = m.title;
    const set = (sel: string, attr: string, value: string) => document.querySelector(sel)?.setAttribute(attr, value);
    set('meta[name="description"]', 'content', m.description);
    set('meta[property="og:title"]', 'content', m.title);
    set('meta[property="og:description"]', 'content', m.description);
    set('meta[property="og:url"]', 'content', canonicalFor(locale));
    set('meta[property="og:locale"]', 'content', m.ogLocale);
    set('meta[name="twitter:title"]', 'content', m.title);
    set('meta[name="twitter:description"]', 'content', m.description);
    set('link[rel="canonical"]', 'href', canonicalFor(locale));
  }, [locale]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-fg" role="status" aria-label="Loading portfolio" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center p-8 bg-white rounded-2xl shadow-xl max-w-md mx-auto">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="fas fa-triangle-exclamation text-red-500 text-2xl"></i>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuration Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-fg">
      {/* Header */}
      <Header 
        name={config.personal.name}
        navigation={config.navigation}
      />

      {/* Main Content */}
      <main>
        {/* Hero Section */}
        <Hero 
          greeting={config.hero.greeting}
          title={config.hero.title}
          description={config.hero.description}
          buttons={config.hero.buttons}
          availability={config.personal.availability}
          backgroundEffects={config.hero.backgroundEffects}
          scrollIndicator={config.hero.scrollIndicator}
        />

        {/* About Section */}
        <About 
          description={config.about.description}
          stats={config.about.stats}
          skills={config.about.skills}
          location={config.about.location}
          languages={config.about.languages}
        />

        {/* Experience Section */}
        <Experience />

        {/* Projects Section */}
        <Projects 
          title={config.projects.title}
          description={config.projects.description}
          projects={config.projects.featured}
          cta={config.projects.cta}
        />

        {/* Education Section */}
        <Education 
          title={config.education.title}
          description={config.education.description}
          stats={config.education.stats}
          certifications={config.education.certifications}
          specializations={config.education.specializations}
        />

        {/* Contact Section */}
        <Contact />
      </main>

      {/* Footer */}
      <Footer />
      <EasterEggs />
    </div>
  );
}

export default App;
