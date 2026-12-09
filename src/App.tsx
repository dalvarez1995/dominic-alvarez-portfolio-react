import { useEffect } from 'react';
import { usePortfolioConfig } from './hooks/usePortfolioConfig';
import { generateSEOTitle } from './utils/titleUtils';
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

  // Set document title and meta tags
  useEffect(() => {
    // Generate SEO-optimized dynamic title
    const seoOptimizedTitle = generateSEOTitle(config);
    
    // Set the document title
    document.title = seoOptimizedTitle;
    
    // Set meta description
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', config.seo.description);
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = config.seo.description;
      document.head.appendChild(meta);
    }

    // Set meta keywords
    const metaKeywords = document.querySelector('meta[name="keywords"]');
    if (metaKeywords) {
      metaKeywords.setAttribute('content', config.seo.keywords.join(', '));
    } else {
      const meta = document.createElement('meta');
      meta.name = 'keywords';
      meta.content = config.seo.keywords.join(', ');
      document.head.appendChild(meta);
    }

    // Set Open Graph meta tags for better social media sharing
    const setOrUpdateMeta = (property: string, content: string, isProperty = false) => {
      const selector = isProperty ? `meta[property="${property}"]` : `meta[name="${property}"]`;
      let meta = document.querySelector(selector);
      if (meta) {
        meta.setAttribute('content', content);
      } else {
        meta = document.createElement('meta');
        if (isProperty) {
          meta.setAttribute('property', property);
        } else {
          meta.setAttribute('name', property);
        }
        meta.setAttribute('content', content);
        document.head.appendChild(meta);
      }
    };

    // Open Graph meta tags
    setOrUpdateMeta('og:title', seoOptimizedTitle, true);
    setOrUpdateMeta('og:description', config.seo.description, true);
    setOrUpdateMeta('og:type', 'website', true);
    setOrUpdateMeta('og:url', window.location.href, true);
    
    // Set og:image if provided in config
    if (config.seo.ogImage) {
      const ogImageUrl = config.seo.ogImage.startsWith('http') 
        ? config.seo.ogImage 
        : `${window.location.origin}${config.seo.ogImage}`;
      setOrUpdateMeta('og:image', ogImageUrl, true);
      setOrUpdateMeta('og:image:alt', `${config.personal.name} - Portfolio`, true);
    }

    // Twitter Card meta tags
    setOrUpdateMeta('twitter:card', 'summary_large_image');
    setOrUpdateMeta('twitter:title', seoOptimizedTitle);
    setOrUpdateMeta('twitter:description', config.seo.description);
    if (config.seo.ogImage) {
      const twitterImageUrl = config.seo.ogImage.startsWith('http') 
        ? config.seo.ogImage 
        : `${window.location.origin}${config.seo.ogImage}`;
      setOrUpdateMeta('twitter:image', twitterImageUrl);
    }

    // Update the page title in index.html dynamically
    // This ensures the title is always in sync with the configuration
  }, [config.seo, config.personal]);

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
