import { useState } from 'react';
import { Mail, AlertCircle, ExternalLink, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import servicesData from '@/data/services.json';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const officialSources = [
  { name: 'India.gov.in', url: 'https://www.india.gov.in/' },
  { name: 'Digital India', url: 'https://www.digitalindia.gov.in/' },
  { name: 'MyGov', url: 'https://www.mygov.in/' },
  { name: 'UMANG', url: 'https://web.umang.gov.in/' },
];

const Footer = () => {
  const { language } = useLanguage();
  const ui = servicesData.ui[language];
  const { toast } = useToast();
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportForm, setReportForm] = useState({ email: '', message: '' });

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: language === 'en' ? 'Report Submitted' : 'रिपोर्ट सबमिट की गई',
      description: language === 'en' 
        ? 'Thank you for your feedback. We will review it shortly.'
        : 'आपकी प्रतिक्रिया के लिए धन्यवाद।',
    });
    setReportForm({ email: '', message: '' });
    setIsReportOpen(false);
  };

  return (
    <footer className="bg-muted/50 border-t border-border mt-12">
      <div className="container mx-auto px-4 py-8">
        {/* Disclaimer */}
        <div className="bg-accent/50 border border-border rounded-xl p-4 mb-8 flex items-start gap-3">
          <Shield className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground">
            {ui.disclaimer}
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {/* About */}
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {ui.about}
            </h3>
            <p className="text-sm text-muted-foreground">
              {language === 'en'
                ? 'GovLink Hub is a free, open-source directory of verified Indian government service links. We are not affiliated with the Government of India.'
                : 'गवलिंक हब सत्यापित भारतीय सरकारी सेवा लिंक की एक मुफ्त, ओपन-सोर्स निर्देशिका है।'}
            </p>
          </div>

          {/* Official Sources */}
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <ExternalLink className="w-4 h-4" />
              {ui.sources}
            </h3>
            <ul className="space-y-2">
              {officialSources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {source.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Report Issue */}
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {ui.reportIssue}
            </h3>
            <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  {ui.reportIssue}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{ui.reportIssue}</DialogTitle>
                  <DialogDescription>
                    {language === 'en'
                      ? 'Report a broken link or suggest a new service.'
                      : 'टूटी हुई लिंक की रिपोर्ट करें या नई सेवा का सुझाव दें।'}
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleReportSubmit} className="space-y-4">
                  <Input
                    type="email"
                    placeholder={language === 'en' ? 'Your email (optional)' : 'आपका ईमेल (वैकल्पिक)'}
                    value={reportForm.email}
                    onChange={(e) => setReportForm({ ...reportForm, email: e.target.value })}
                  />
                  <Textarea
                    placeholder={language === 'en' ? 'Describe the issue...' : 'समस्या का वर्णन करें...'}
                    value={reportForm.message}
                    onChange={(e) => setReportForm({ ...reportForm, message: e.target.value })}
                    required
                    rows={4}
                  />
                  <Button type="submit" className="w-full">
                    {language === 'en' ? 'Submit Report' : 'रिपोर्ट सबमिट करें'}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} GovLink Hub •{' '}
            {language === 'en' ? 'Made with ❤️ for India' : 'भारत के लिए ❤️ से बनाया गया'}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
