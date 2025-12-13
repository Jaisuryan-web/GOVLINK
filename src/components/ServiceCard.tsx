import { ExternalLink, CheckCircle2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/contexts/LanguageContext';
import servicesData from '@/data/services.json';

interface Service {
  id: string;
  name: Record<string, string>;
  url: string;
  state: string;
  lastVerified: string;
}

interface ServiceCardProps {
  service: Service;
}

const ServiceCard = ({ service }: ServiceCardProps) => {
  const { language } = useLanguage();
  const ui = servicesData.ui[language];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'en' ? 'en-IN' : 'hi-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="group bg-card border border-border rounded-xl p-4 hover:shadow-lg hover:border-primary/30 transition-all duration-300">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
            {service.name[language] || service.name.en}
          </h3>
          <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
        </div>
        
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="text-xs">
            {service.state === 'national' ? ui.national : ui.stateSpecific}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            {formatDate(service.lastVerified)}
          </div>
        </div>

        <Button
          asChild
          className="w-full mt-1 gap-2"
          variant="default"
        >
          <a href={service.url} target="_blank" rel="noopener noreferrer">
            {ui.visitOfficial}
            <ExternalLink className="w-4 h-4" />
          </a>
        </Button>
      </div>
    </div>
  );
};

export default ServiceCard;
