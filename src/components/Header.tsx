import { useLanguage, languages, Language } from '@/contexts/LanguageContext';
import servicesData from '@/data/services.json';
import { Globe, ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

const Header = () => {
  const { language, setLanguage } = useLanguage();
  const ui = servicesData.ui[language];

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-10 h-10">
                {/* Outer circle */}
                <circle cx="50" cy="50" r="46" fill="none" stroke="hsl(217, 91%, 25%)" strokeWidth="3"/>
                {/* 24 spokes of Ashoka Chakra */}
                {Array.from({ length: 24 }).map((_, i) => {
                  const angle = (i * 15 - 90) * (Math.PI / 180);
                  const x2 = 50 + 38 * Math.cos(angle);
                  const y2 = 50 + 38 * Math.sin(angle);
                  return (
                    <line
                      key={i}
                      x1="50"
                      y1="50"
                      x2={x2}
                      y2={y2}
                      stroke="hsl(217, 91%, 25%)"
                      strokeWidth="2"
                    />
                  );
                })}
                {/* Center hub - white background for G */}
                <circle cx="50" cy="50" r="22" fill="white"/>
                <circle cx="50" cy="50" r="8" fill="hsl(217, 91%, 25%)"/>
                {/* G letter - clearer design */}
                <path
                  d="M 66 50 A 20 20 0 1 0 50 70"
                  fill="none"
                  stroke="hsl(24, 100%, 50%)"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <line x1="50" y1="50" x2="66" y2="50" stroke="hsl(24, 100%, 50%)" strokeWidth="6" strokeLinecap="round"/>
                <line x1="50" y1="50" x2="50" y2="66" stroke="hsl(24, 100%, 50%)" strokeWidth="6" strokeLinecap="round"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground tracking-tight">
                {ui.title}
              </h1>
              <p className="text-xs text-muted-foreground hidden sm:block">
                {ui.subtitle}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Globe className="w-4 h-4" />
                <span className="hidden sm:inline">
                  {languages.find((l) => l.code === language)?.nativeName}
                </span>
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              {languages.map((lang) => (
                <DropdownMenuItem
                  key={lang.code}
                  onClick={() => setLanguage(lang.code as Language)}
                  className={language === lang.code ? 'bg-accent' : ''}
                >
                  <span className="flex-1">{lang.nativeName}</span>
                  <span className="text-muted-foreground text-xs">{lang.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};

export default Header;
