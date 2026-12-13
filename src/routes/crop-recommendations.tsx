import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { ArrowLeft, CloudSun, Droplets, Sprout, Thermometer } from 'lucide-react';
import { LanguageSelect, useLanguage } from '../components/language-context';
import { Button } from '../components/ui/button';
import { recommendationOptions, useCropRecommendations } from '../hooks/use-crop-recommendations';

export const Route = createFileRoute('/crop-recommendations')({
  validateSearch: (s: Record<string, unknown>): { upazila?: string } => typeof s['upazila'] === 'string' ? { upazila: s['upazila'] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(recommendationOptions()),
  head: () => ({ meta: [
    { title: 'Biponi — Crop Recommendations' }, { name: 'description', content: 'Explore supplied crop model outputs and upazila weather for Bogura.' },
    { property: 'og:title', content: 'Biponi — Crop Recommendations' }, { property: 'og:description', content: 'Seasonal crop planning and weather context, with model limitations clearly shown.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }),
  errorComponent: () => <RecommendationError />, notFoundComponent: () => <RecommendationError />,
  component: CropRecommendations,
});
function RecommendationError() {
  const { language } = useLanguage(); const router = useRouter();
  return <div className="space-y-4 p-8 text-center"><h1>{language === 'bn' ? 'ফসলের তথ্য এখন পাওয়া যাচ্ছে না।' : 'Crop information is unavailable right now.'}</h1><Button onClick={() => void router.invalidate()}>{language === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}</Button><Button asChild variant="outline"><Link to="/">{language === 'bn' ? 'বাজারে ফিরুন' : 'Back to marketplace'}</Link></Button></div>;
}
function CropRecommendations() {
  const { language, t } = useLanguage();
  const text = (en: string, bn: string) => language === 'bn' ? bn : en;
  const data = useCropRecommendations(); const { upazila } = Route.useSearch(); const navigate = Route.useNavigate();
  const areas = Object.keys(data.upazilas); const selected = upazila && data.upazilas[upazila] ? upazila : areas[0];
  const area = selected ? data.upazilas[selected] : undefined;
  const month = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, data.plant_month - 1, 1)));
  return <div className="min-h-screen bg-background"><header className="border-b bg-card"><div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4"><Button variant="ghost" asChild><Link to="/"><ArrowLeft />{text('Marketplace', 'বাজার')}</Link></Button><LanguageSelect /></div></header>
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:py-12"><p className="flex items-center gap-2 text-sm font-semibold text-primary"><Sprout className="size-5" />{text('BIPONI · CROP PLANNING', 'বিপণি · ফসল পরিকল্পনা')}</p><h1 className="font-display text-3xl font-bold">{text('Crop recommendations', 'ফসলের সুপারিশ')}</h1><p className="text-muted-foreground">{text('Your supplied model covers December planting in 12 Bogura upazilas. It is not a rolling forecast for every upcoming month.', 'আপনার মডেলে বগুড়ার ১২টি উপজেলার ডিসেম্বরের চাষের তথ্য রয়েছে। এটি প্রতি আগামী মাসের চলমান পূর্বাভাস নয়।')}</p>
      <section className="space-y-5 rounded-xl border bg-card p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">{text('Planting month', 'চাষের মাস')}: {month}</h2><span className="text-xs text-muted-foreground">{text('Generated', 'তৈরির তারিখ')}: {t(data.generated)}</span></div><label className="block max-w-md space-y-2 text-sm font-medium"><span>{text('Upazila', 'উপজেলা')}</span><select aria-label={text('Upazila', 'উপজেলা')} className="w-full rounded-md border bg-background p-3" value={selected ?? ''} onChange={e => void navigate({ search: { upazila: e.target.value }, replace: true })}>{areas.map(name => <option key={name} value={name}>{t(name)}</option>)}</select></label>
        {area ? <><h3 className="flex items-center gap-2 font-medium"><CloudSun className="size-5 text-primary" />{text('Model’s 14-day weather snapshot', 'মডেলের ১৪ দিনের আবহাওয়ার তথ্য')}</h3><div className="grid gap-3 sm:grid-cols-3">{[
          [text('Rainfall', 'বৃষ্টিপাত'), `${t(area.next_14_days.rain_mm_next_14d)} ${text('mm', 'মিমি')}`, Droplets],
          [text('Coldest night', 'সবচেয়ে ঠান্ডা রাত'), `${t(area.next_14_days.coldest_night_c)} °C`, Thermometer],
          [text('Hottest day', 'সবচেয়ে গরম দিন'), `${t(area.next_14_days.hottest_day_c)} °C`, Thermometer],
        ].map(([title, value, Icon]) => { const WeatherIcon = Icon as typeof Droplets; return <div key={String(title)} className="rounded-lg bg-secondary/40 p-4"><WeatherIcon className="mb-2 size-5 text-primary" /><p className="text-xs text-muted-foreground">{String(title)}</p><p className="mt-1 text-2xl font-semibold">{String(value)}</p></div>; })}</div>
          <div className="rounded-lg border bg-muted/40 p-5"><h3 className="font-semibold">{text('No ranked recommendations in this export', 'এই ফাইলে ক্রমানুসারে ফসলের সুপারিশ নেই')}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text('The model is waiting for crop prices before it can rank profitability. The following are candidates, not confirmed best crops:', 'লাভের ভিত্তিতে সাজানোর জন্য মডেলের ফসলের দাম প্রয়োজন। নিচেরগুলো সম্ভাব্য ফসল, নিশ্চিত সেরা ফসল নয়:')}</p><div className="mt-3 flex flex-wrap gap-2">{area.needs_price.map(c => <span key={c} className="rounded-full border bg-background px-3 py-1 text-sm">{c === 'Maize 2' ? text('Maize 2', 'ভুট্টা ২') : c === 'Wheat' ? text('Wheat', 'গম') : t(c)}</span>)}</div></div></> : <p>{text('No upazila data is available yet.', 'এখনও উপজেলার তথ্য নেই।')}</p>}
      </section><p className="rounded-lg border p-4 text-xs leading-relaxed text-muted-foreground">{text('Trained on 2022 district yield data with NASA POWER weather. Not validated at upazila level. Costs are placeholders and crop prices were not supplied. This is a saved model output, not live weather or a new model prediction.', '২০২২ সালের জেলার ফলন ও NASA POWER আবহাওয়ার তথ্য ব্যবহার করা হয়েছে। উপজেলা পর্যায়ে যাচাই করা হয়নি। খরচের তথ্য নমুনা, ফসলের দাম দেওয়া হয়নি। এটি সংরক্ষিত মডেলের ফলাফল, সরাসরি আবহাওয়া বা নতুন পূর্বাভাস নয়।')}</p><Button asChild><Link to="/price-advisor">{text('Open Price Advisor', 'মূল্য পরামর্শ দেখুন')}</Link></Button>
    </main></div>;
}