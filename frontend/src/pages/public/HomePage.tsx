import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  FileCheck2,
  Home,
  KeyRound,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
  Scale,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Reveal } from '../../components/common/Reveal';
import { SeoHead } from '../../components/common/SeoHead';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { useBusinessInfo } from '../../hooks/useBusinessInfo';
import { publicApi } from '../../services/api';
import type { LocationItem, TestimonialItem } from '../../types';

const FALLBACK_LOCATIONS: LocationItem[] = [
  { id: 1, locationName: 'Thiruvallur and surroundings', tamilName: 'திருவள்ளூர் மற்றும் சுற்றுவட்டார பகுதிகள்' },
  { id: 2, locationName: 'Veppampattu', tamilName: 'வேப்பம்பட்டு' },
  { id: 3, locationName: 'Chennai and surroundings', tamilName: 'சென்னை மற்றும் சுற்றுவட்டார பகுதிகள்' },
  { id: 4, locationName: 'Thiruvalangadu', tamilName: 'திருவாலங்காடு' },
  { id: 5, locationName: 'Thiruthani', tamilName: 'திருத்தணி' },
  { id: 6, locationName: 'Mappedu', tamilName: 'மாப்பேடு' },
  { id: 7, locationName: 'Arakkonam', tamilName: 'அரக்கோணம்' },
  { id: 8, locationName: 'Other nearby locations', tamilName: 'பிற அருகிலுள்ள இடங்கள்' },
];

export const HomePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { info } = useBusinessInfo();
  const isTa = i18n.language === 'ta';

  const [locations, setLocations] = useState<LocationItem[]>(FALLBACK_LOCATIONS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);

  useEffect(() => {
    publicApi
      .getLocations()
      .then((res) => {
        if (res.length > 0) setLocations(res);
      })
      .catch(() => {});

    publicApi
      .getTestimonials()
      .then((res) => setTestimonials(res))
      .catch(() => setTestimonials([]))
      .finally(() => setLoadingTestimonials(false));
  }, []);

  const journeySteps = t('home.journeySteps', { returnObjects: true }) as Array<{
    step: string;
    title: string;
    desc: string;
  }>;

  const whyPoints = t('home.whyPoints', { returnObjects: true }) as Array<{
    title: string;
    desc: string;
  }>;

  const cleanPhone = info.contactNumber.replace(/\s+/g, '');
  const cleanWa = info.whatsappNumber.replace(/[^0-9]/g, '');

  const serviceCards = [
    {
      key: 'buyingSelling',
      icon: Compass,
      to: '/services/real-estate',
      span: 'md:col-span-2 bg-charcoal text-white',
      dark: true,
    },
    {
      key: 'rentingLeasing',
      icon: KeyRound,
      to: '/services/real-estate',
      span: 'bg-white',
      dark: false,
    },
    {
      key: 'plotsLand',
      icon: MapPin,
      to: '/services/real-estate?propertyType=PLOT_LAND',
      span: 'bg-white',
      dark: false,
    },
    {
      key: 'housesVillas',
      icon: Home,
      to: '/services/real-estate?propertyType=HOME',
      span: 'bg-white',
      dark: false,
    },
    {
      key: 'layoutDev',
      icon: Building2,
      to: '/services/layout-development',
      span: 'bg-lime-light border-lime-hover/40',
      dark: false,
    },
    {
      key: 'legalVerify',
      icon: Scale,
      to: '/services/documentation#legal-verification',
      span: 'bg-white',
      dark: false,
    },
    {
      key: 'pattaTransfer',
      icon: Landmark,
      to: '/services/documentation#patta-transfer',
      span: 'bg-white',
      dark: false,
    },
    {
      key: 'documentation',
      icon: FileCheck2,
      to: '/services/documentation#documentation',
      span: 'md:col-span-2 bg-white',
      dark: false,
    },
  ];

  return (
    <>
      <SeoHead
        title="Home"
        description="V.V Real Estate in Thiruvalangadu & Tiruvallur District — private real estate consultation, plot & home search, layout development, Patta transfer, and property documentation since 2011."
        canonicalPath="/"
      />

      {/* 1. HERO SECTION */}
      <section className="relative pt-8 pb-16 lg:pt-12 lg:pb-24">
        <div className="container-vv">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-borderline px-4 py-1.5 text-xs font-semibold text-charcoal shadow-sm">
                <span className="w-2 h-2 rounded-full bg-lime-electric ring-2 ring-charcoal" />
                <span>{t('hero.badge')}</span>
              </div>

              <h1 className="font-heading font-bold text-[36px] sm:text-[48px] lg:text-[64px] xl:text-[72px] leading-[1.06] tracking-tight text-charcoal">
                {t('hero.title')}
              </h1>

              <p className="text-base sm:text-lg text-bodytext max-w-xl leading-relaxed">
                {t('hero.subtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link to="/services" className="btn-lime group">
                  <span>{t('hero.primaryCta')}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link to="/services/real-estate" className="btn-charcoal group">
                  <span>{t('hero.secondaryCta')}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </div>

              <div className="pt-4 border-t border-borderline flex flex-wrap items-center gap-6 text-sm">
                <div>
                  <p className="font-heading font-bold text-charcoal">{info.taglineEn}</p>
                  <p className="text-xs text-mutedtext">{info.taglineTa}</p>
                </div>
                <div className="h-8 w-px bg-borderline hidden sm:block" />
                <div className="text-xs text-mutedtext">
                  <p className="font-semibold text-charcoal">{t('brand.founder')}</p>
                  <p>{t('brand.established')}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-card overflow-hidden border border-borderline shadow-xl bg-charcoal">
                <img
                  src="/images/hero-architecture.jpg"
                  alt="Representative modern residential architecture for V.V Real Estate property consultation"
                  className="w-full h-[300px] sm:h-[400px] lg:h-[520px] object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-deepblack/85 via-deepblack/40 to-transparent p-5 sm:p-6">
                  <p className="text-[11px] sm:text-xs text-white/85">{t('hero.illustrativeNote')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. COMPANY INTRODUCTION */}
      <section className="py-16 bg-white border-y border-borderline">
        <div className="container-vv">
          <Reveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4">
                <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                  {t('home.introLabel')}
                </p>
                <div className="inline-block rounded-2xl bg-charcoal text-white px-5 py-4">
                  <p className="text-xs uppercase tracking-wider text-lime-electric font-semibold">
                    {t('brand.established')}
                  </p>
                  <p className="font-heading text-2xl font-bold mt-1">{info.founderName}</p>
                  <p className="text-xs text-white/70 mt-0.5">Founder • {info.businessName}</p>
                </div>
              </div>
              <div className="lg:col-span-8 space-y-5">
                <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-charcoal leading-tight">
                  {t('home.introTitle')}
                </h2>
                <p className="text-base text-bodytext leading-relaxed max-w-3xl">
                  {t('home.introBody')}
                </p>
                <Link to="/about" className="btn-outline-charcoal group">
                  <span>{t('home.introBtn')}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. FIND YOUR PROPERTY SECTION */}
      <section className="py-16 lg:py-24">
        <div className="container-vv">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                {t('home.findLabel')}
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">
                {t('home.findTitle')}
              </h2>
              <p className="text-bodytext mt-3">{t('home.findSubtitle')}</p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <Reveal delay={0.05}>
              <Link
                to="/services/real-estate?propertyType=PLOT_LAND"
                className="group block card-vv overflow-hidden hover:shadow-xl hover:border-charcoal/40"
              >
                <div className="h-60 sm:h-72 overflow-hidden bg-platinum">
                  <img
                    src="/images/plot-land.jpg"
                    alt="Representative residential plot and land parcel"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 sm:p-8 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-charcoal">{t('home.plotTitle')}</h3>
                    <p className="text-sm text-bodytext mt-2 leading-relaxed">{t('home.plotDesc')}</p>
                    <span className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-charcoal group-hover:underline underline-offset-4">
                      {t('home.plotCta')}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                  <span className="w-11 h-11 rounded-full bg-lime-electric text-charcoal flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
              </Link>
            </Reveal>

            <Reveal delay={0.1}>
              <Link
                to="/services/real-estate?propertyType=HOME"
                className="group block card-vv overflow-hidden hover:shadow-xl hover:border-charcoal/40"
              >
                <div className="h-60 sm:h-72 overflow-hidden bg-platinum">
                  <img
                    src="/images/home-villa.jpg"
                    alt="Representative modern house and villa architecture"
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6 sm:p-8 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-charcoal">{t('home.homeTitle')}</h3>
                    <p className="text-sm text-bodytext mt-2 leading-relaxed">{t('home.homeDesc')}</p>
                    <span className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-charcoal group-hover:underline underline-offset-4">
                      {t('home.homeCta')}
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                  <span className="w-11 h-11 rounded-full bg-charcoal text-lime-electric flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. OUR SERVICES BENTO GRID */}
      <section className="py-16 lg:py-24 bg-white border-y border-borderline">
        <div className="container-vv">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                  {t('home.servicesLabel')}
                </p>
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">
                  {t('home.servicesTitle')}
                </h2>
              </div>
              <Link to="/services" className="btn-outline-charcoal self-start">
                <span>{t('hero.primaryCta')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 lg:gap-5">
            {serviceCards.map((card, i) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.key} delay={i * 0.03} className={card.span}>
                  <Link
                    to={card.to}
                    className={`h-full block rounded-card border p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                      card.dark
                        ? 'bg-charcoal text-white border-white/10'
                        : 'border-borderline hover:border-charcoal/30'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-5 ${
                        card.dark ? 'bg-lime-electric text-charcoal' : 'bg-platinum text-charcoal'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className={`font-heading text-lg font-bold ${card.dark ? 'text-white' : 'text-charcoal'}`}>
                      {t(`home.servicesList.${card.key}.title`)}
                    </h3>
                    <p className={`text-sm mt-2 leading-relaxed ${card.dark ? 'text-white/75' : 'text-bodytext'}`}>
                      {t(`home.servicesList.${card.key}.desc`)}
                    </p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. LOCATIONS WE SERVE */}
      <section className="py-16 lg:py-24">
        <div className="container-vv">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                {t('home.locationsLabel')}
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">
                {t('home.locationsTitle')}
              </h2>
              <p className="text-bodytext mt-2">{t('home.locationsNote')}</p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {locations.map((loc) => (
              <Link
                key={loc.id}
                to="/services/real-estate"
                className="card-vv p-5 flex items-center gap-3.5 hover:border-charcoal hover:shadow-md group"
              >
                <span className="w-10 h-10 rounded-full bg-lime-light text-charcoal flex items-center justify-center shrink-0 group-hover:bg-lime-electric transition-colors">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-heading font-bold text-sm text-charcoal">
                    {isTa ? loc.tamilName : loc.locationName}
                  </p>
                  <p className="text-xs text-mutedtext">
                    {isTa ? loc.locationName : loc.tamilName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS */}
      <section className="py-16 lg:py-24 bg-charcoal text-white">
        <div className="container-vv">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-bold uppercase tracking-widest text-lime-electric mb-2">
                {t('home.journeyLabel')}
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold">
                {t('home.journeyTitle')}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {journeySteps.map((s) => (
              <div key={s.step} className="card-dark-vv p-6 flex flex-col justify-between">
                <div>
                  <span className="inline-block font-heading text-2xl font-bold text-lime-electric mb-4">
                    {s.step}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-white/75 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE US */}
      <section className="py-16 lg:py-24 bg-white border-b border-borderline">
        <div className="container-vv">
          <Reveal>
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                {t('home.whyLabel')}
              </p>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-charcoal">
                {t('home.whyTitle')}
              </h2>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {whyPoints.map((pt, idx) => (
              <div key={idx} className="card-vv p-6 flex items-start gap-3.5">
                <CheckCircle2 className="w-5 h-5 text-charcoal bg-lime-electric rounded-full p-0.5 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-heading font-bold text-base text-charcoal">{pt.title}</h3>
                  <p className="text-sm text-bodytext mt-1 leading-relaxed">{pt.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. GOVERNMENT PROPERTY SERVICES */}
      <section className="py-16 lg:py-20">
        <div className="container-vv">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                  {t('home.govLabel')}
                </p>
                <h2 className="font-heading text-3xl font-bold text-charcoal">{t('home.govTitle')}</h2>
                <p className="text-xs text-mutedtext mt-2">{t('home.govDisclaimer')}</p>
              </div>
              <Link to="/services/land-records" className="btn-outline-charcoal self-start">
                <span>{t('nav.governmentServices')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                title: t('nav.viewPatta'),
                tamil: 'பட்டா / சிட்டா',
                url: 'https://eservices.tn.gov.in/eservicesnew/index.html',
              },
              {
                title: t('nav.viewFmb'),
                tamil: 'நில அளவை வரைபடம்',
                url: 'https://eservices.tn.gov.in/eservicesnew/index.html',
              },
              {
                title: t('nav.viewEc'),
                tamil: 'வில்லங்கச் சான்றிதழ்',
                url: 'https://tnreginet.gov.in/portal/',
              },
            ].map((gov) => (
              <a
                key={gov.title}
                href={gov.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-vv p-6 flex items-center justify-between gap-4 hover:border-charcoal hover:shadow-md group"
              >
                <div>
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-platinum text-charcoal mb-2">
                    {t('nav.externalHint')}
                  </span>
                  <h3 className="font-heading text-lg font-bold text-charcoal">{gov.title}</h3>
                  <p className="text-sm text-mutedtext mt-0.5">{gov.tamil}</p>
                </div>
                <ExternalLink className="w-5 h-5 text-charcoal shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 9. VERIFIED CUSTOMER FEEDBACK */}
      <section className="py-16 lg:py-20 bg-white border-y border-borderline">
        <div className="container-vv">
          <div className="mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
              {t('home.feedbackLabel')}
            </p>
            <h2 className="font-heading text-3xl font-bold text-charcoal">{t('home.feedbackTitle')}</h2>
          </div>

          {loadingTestimonials ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : testimonials.length === 0 ? (
            <div className="card-vv bg-platinum p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <span className="w-12 h-12 rounded-2xl bg-charcoal text-lime-electric flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </span>
                <div>
                  <h3 className="font-heading font-bold text-lg text-charcoal">{t('home.feedbackEmptyTitle')}</h3>
                  <p className="text-sm text-bodytext mt-1 max-w-2xl">{t('home.feedbackEmptyDesc')}</p>
                </div>
              </div>
              <Link to="/services/real-estate" className="btn-charcoal shrink-0">
                {t('hero.secondaryCta')}
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((item) => (
                <article key={item.id} className="card-vv p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1 mb-3" aria-label={`${item.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx < item.rating ? 'fill-lime-electric text-charcoal' : 'text-borderline'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="font-heading font-semibold text-sm text-charcoal mb-2">
                      {item.consultationExperience}
                    </p>
                    {item.comments && (
                      <p className="text-sm text-bodytext leading-relaxed">“{item.comments}”</p>
                    )}
                  </div>
                  <div className="pt-4 mt-4 border-t border-borderline text-xs text-mutedtext">
                    <span className="font-bold text-charcoal">{item.customerName}</span> • {item.locality}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 10. VISIT OUR OFFICE */}
      <section className="py-16 lg:py-24">
        <div className="container-vv">
          <div className="card-vv overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-6 bg-platinum">
              <img
                src={info.officePhotoUrl}
                alt="V.V Real Estate Office near Sub Registrar Office, Thiruvalangadu"
                loading="lazy"
                className="w-full h-72 lg:h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-8 sm:p-10 lg:p-12 flex flex-col justify-center space-y-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-mutedtext mb-2">
                  {t('home.officeLabel')}
                </p>
                <h2 className="font-heading text-3xl font-bold text-charcoal">{t('home.officeTitle')}</h2>
              </div>

              <div className="space-y-4 text-sm text-bodytext">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />
                  <span>{isTa ? info.officeAddressTamil : info.officeAddress}</span>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneCall className="w-5 h-5 text-charcoal shrink-0" />
                  <a href={`tel:${cleanPhone}`} className="font-semibold text-charcoal hover:underline">
                    {info.contactNumber}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-charcoal shrink-0 mt-0.5" />
                  <div>
                    <p>{t('brand.hoursMonSat')}</p>
                    <p>{t('brand.hoursSun')}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={info.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lime"
                >
                  <Navigation className="w-4 h-4" />
                  <span>{t('home.getDirections')}</span>
                </a>
                <Link to="/contact" className="btn-outline-charcoal">
                  {t('nav.contact')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FINAL CALL-TO-ACTION */}
      <section className="pb-16 lg:pb-24">
        <div className="container-vv">
          <div className="rounded-card bg-charcoal text-white p-8 sm:p-12 lg:p-16 text-center space-y-6">
            <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold max-w-3xl mx-auto">
              {t('home.ctaTitle')}
            </h2>
            <p className="text-white/75 max-w-2xl mx-auto text-base sm:text-lg">
              {t('home.ctaSubtitle')}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link to="/services/real-estate" className="btn-lime">
                {t('home.bookConsultation')}
              </Link>
              <a href={`tel:${cleanPhone}`} className="btn-outline-charcoal !bg-darkcard !text-white !border-white/20 hover:!border-lime-electric">
                <PhoneCall className="w-4 h-4" />
                <span>{t('home.callNow')}</span>
              </a>
              {info.whatsappEnabled && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline-charcoal !bg-darkcard !text-white !border-white/20 hover:!border-lime-electric"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t('home.chatWhatsapp')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
