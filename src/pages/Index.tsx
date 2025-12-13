import { useState, useMemo } from 'react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import CategorySection from '@/components/CategorySection';
import Footer from '@/components/Footer';
import servicesData from '@/data/services.json';

const MainContent = () => {
  const { language } = useLanguage();
  const ui = servicesData.ui[language];
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(
    servicesData.categories.map((c) => c.id)
  );

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const filteredData = useMemo(() => {
    if (!searchQuery.trim()) {
      return servicesData.categories.map((category) => ({
        ...category,
        filteredServices: category.services,
      }));
    }

    const query = searchQuery.toLowerCase();
    return servicesData.categories.map((category) => ({
      ...category,
      filteredServices: category.services.filter((service) => {
        const nameEn = service.name.en.toLowerCase();
        const nameLang = service.name[language]?.toLowerCase() || '';
        const categoryNameEn = category.name.en.toLowerCase();
        const categoryNameLang = category.name[language]?.toLowerCase() || '';
        
        return (
          nameEn.includes(query) ||
          nameLang.includes(query) ||
          categoryNameEn.includes(query) ||
          categoryNameLang.includes(query)
        );
      }),
    }));
  }, [searchQuery, language]);

  const totalServices = filteredData.reduce(
    (acc, cat) => acc + cat.filteredServices.length,
    0
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-8 sm:py-12 bg-gradient-to-r from-[hsl(24,100%,50%)] via-white to-[hsl(120,60%,35%)]">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-3 animate-fade-in">
                {ui.title}
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto animate-slide-up">
                {ui.subtitle}
              </p>
            </div>

            <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
              <SearchBar value={searchQuery} onChange={setSearchQuery} />
            </div>

            {searchQuery && (
              <p className="text-center text-sm text-muted-foreground mt-4">
                {totalServices > 0
                  ? `${totalServices} ${language === 'en' ? 'services found' : 'सेवाएं मिलीं'}`
                  : ui.noResults}
              </p>
            )}
          </div>
        </section>

        {/* Categories Grid */}
        <section className="py-8 sm:py-12">
          <div className="container mx-auto px-4">
            <div className="space-y-4">
              {filteredData.map((category, index) => (
                <div
                  key={category.id}
                  className="animate-slide-up"
                  style={{ animationDelay: `${0.05 * index}s` }}
                >
                  <CategorySection
                    category={category}
                    isExpanded={expandedCategories.includes(category.id)}
                    onToggle={() => toggleCategory(category.id)}
                    filteredServices={category.filteredServices}
                  />
                </div>
              ))}
            </div>

            {totalServices === 0 && searchQuery && (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">{ui.noResults}</p>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

const Index = () => {
  return (
    <LanguageProvider>
      <MainContent />
    </LanguageProvider>
  );
};

export default Index;
