import type { ComponentType } from 'react';
import { ChevronDown, Receipt, IdCard, FileText, Heart, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import ServiceCard from './ServiceCard';

const iconMap: Record<string, ComponentType<{ className?: string }>> = {
  Receipt,
  IdCard,
  FileText,
  Heart,
  MoreHorizontal,
};

interface Service {
  id: string;
  name: Record<string, string>;
  url: string;
  state: string;
  lastVerified: string;
}

interface Category {
  id: string;
  name: Record<string, string>;
  icon: string;
  services: Service[];
}

interface CategorySectionProps {
  category: Category;
  isExpanded: boolean;
  onToggle: () => void;
  filteredServices: Service[];
}

const CategorySection = ({ category, isExpanded, onToggle, filteredServices }: CategorySectionProps) => {
  const { language } = useLanguage();
  const IconComponent = iconMap[category.icon] || MoreHorizontal;

  if (filteredServices.length === 0) return null;

  return (
    <div className="border border-border rounded-2xl overflow-hidden bg-card shadow-sm">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-accent/50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <IconComponent className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <h2 className="font-semibold text-foreground">
              {category.name[language] || category.name.en}
            </h2>
            <p className="text-sm text-muted-foreground">
              {filteredServices.length} {language === 'en' ? 'services' : 'सेवाएं'}
            </p>
          </div>
        </div>
        <ChevronDown
          className={cn(
            'w-5 h-5 text-muted-foreground transition-transform duration-300',
            isExpanded && 'rotate-180'
          )}
        />
      </button>

      <div
        className={cn(
          'grid transition-all duration-300 ease-in-out',
          isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        )}
      >
        <div className="overflow-hidden">
          <div className="p-4 pt-0 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredServices.map((service) => (
              <div key={service.id}>
                <ServiceCard service={service} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategorySection;
