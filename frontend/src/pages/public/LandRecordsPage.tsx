import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink, FileSearch, Info, Landmark, Map as MapIcon } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

export const LandRecordsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const isTa = i18n.language === 'ta';

  const portals = [
    {
      icon: Landmark,
      title: 'View Patta / Chitta',
      tamilLabel: 'பட்டா / சிட்டா',
      url: 'https://eservices.tn.gov.in/eservicesnew/index.html',
      descEn: 'Verify land ownership Patta and Chitta extracts through Tamil Nadu e-Services.',
      descTa: 'தமிழ்நாடு அரசு இணையதளத்தில் பட்டா மற்றும் சிட்டா நில உரிமை விவரங்களைப் பார்க்கவும்.',
      stepsEn: [
        'Open the official Tamil Nadu e-Services portal using the button below.',
        'Select "View Patta / Chitta" and choose District, Taluk, and Village.',
        'Enter Survey Number / Sub-division Number or Patta Number and complete the portal verification.',
      ],
      stepsTa: [
        'கீழே உள்ள பொத்தான் மூலம் தமிழ்நாடு அரசின் அதிகாரப்பூர்வ e-Services இணையதளத்தைத் திறக்கவும்.',
        '"பட்டா / சிட்டா விவரம் பார்வையிட" என்பதைத் தேர்ந்தெடுத்து மாவட்டம், வட்டம் மற்றும் கிராமத்தைத் தேர்வு செய்யவும்.',
        'சர்வே எண் / உட்பிரிவு எண் அல்லது பட்டா எண்ணை உள்ளிட்டு விவரத்தைப் பார்க்கவும்.',
      ],
    },
    {
      icon: MapIcon,
      title: 'View FMB',
      tamilLabel: 'நில அளவை வரைபடம்',
      url: 'https://eservices.tn.gov.in/eservicesnew/index.html',
      descEn: 'View Field Measurement Book (FMB) boundary sketch records on the Tamil Nadu portal.',
      descTa: 'தமிழ்நாடு அரசு இணையதளத்தில் நில அளவை வரைபடம் (FMB) விவரங்களைப் பார்க்கவும்.',
      stepsEn: [
        'Open the official Tamil Nadu e-Services portal using the button below.',
        'Select "View FMB Sketch" / Rural or Town Survey option.',
        'Choose your District, Taluk, Village, and Survey Number to download or view the sketch.',
      ],
      stepsTa: [
        'கீழே உள்ள பொத்தான் மூலம் தமிழ்நாடு அரசின் e-Services இணையதளத்தைத் திறக்கவும்.',
        '"நில அளவை வரைபடம் (FMB)" விருப்பத்தைத் தேர்ந்தெடுக்கவும்.',
        'மாவட்டம், வட்டம், கிராமம் மற்றும் சர்வே எண்ணைத் தேர்ந்தெடுத்து வரைபடத்தைப் பார்க்கவும்.',
      ],
    },
    {
      icon: FileSearch,
      title: 'View EC',
      tamilLabel: 'வில்லங்கச் சான்றிதழ்',
      url: 'https://tnreginet.gov.in/portal/',
      descEn: 'Search registered property transaction history (Encumbrance Certificate) via TNREGINET.',
      descTa: 'TNREGINET அரசு இணையதளத்தில் வில்லங்கச் சான்றிதழ் (EC) விவரங்களைத் தேடவும்.',
      stepsEn: [
        'Open the official TNREGINET portal using the button below.',
        'Navigate to E-Services → Encumbrance Certificate → View EC.',
        'Select Registration Zone, District, Sub-Registrar Office (e.g., Thiruvalangadu), Survey details, and period.',
      ],
      stepsTa: [
        'கீழே உள்ள பொத்தான் மூலம் அதிகாரப்பூர்வ TNREGINET இணையதளத்தைத் திறக்கவும்.',
        'மின்னணு சேவைகள் → வில்லங்கச் சான்றிதழ் → EC பார்வையிட என்பதைத் தேர்ந்தெடுக்கவும்.',
        'மண்டலம், மாவட்டம், சார்பதிவாளர் அலுவலகம் (உதா. திருவாலங்காடு), சர்வே எண் மற்றும் கால அளவை உள்ளிடவும்.',
      ],
    },
  ];

  return (
    <div className="container-vv py-12 lg:py-20 space-y-10">
      <SeoHead
        title={isTa ? 'அரசு சொத்து சேவைகள்' : 'Government Property Services'}
        description="Quick access links and instructions for official Tamil Nadu Patta / Chitta, FMB, and Encumbrance Certificate (EC) portals."
        canonicalPath="/services/land-records"
      />

      <div className="max-w-3xl space-y-4">
        <span className="inline-block rounded-full bg-charcoal text-lime-electric px-4 py-1 text-xs font-bold uppercase tracking-wider">
          {t('nav.externalHint')}
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-charcoal">
          {t('home.govTitle')}
        </h1>
        <p className="text-bodytext text-base sm:text-lg">
          {isTa
            ? 'பட்டா / சிட்டா, நில அளவை வரைபடம் (FMB) மற்றும் வில்லங்கச் சான்றிதழ் (EC) ஆகியவற்றைப் பார்க்க தமிழ்நாடு அரசின் அதிகாரப்பூர்வ இணையதள இணைப்புகள் கீழே கொடுக்கப்பட்டுள்ளன.'
            : 'Direct links and navigation steps for official Tamil Nadu land records and registration portals.'}
        </p>
      </div>

      <div className="rounded-2xl bg-charcoal text-white p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-lime-electric shrink-0 mt-0.5" />
        <p className="text-sm font-medium">{t('home.govDisclaimer')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {portals.map((portal) => {
          const Icon = portal.icon;
          const steps = isTa ? portal.stepsTa : portal.stepsEn;
          return (
            <article key={portal.title} className="card-vv p-6 sm:p-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="w-11 h-11 rounded-2xl bg-platinum text-charcoal flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-lime-light text-charcoal">
                    {portal.tamilLabel}
                  </span>
                </div>

                <div>
                  <h2 className="font-heading text-2xl font-bold text-charcoal">{portal.title}</h2>
                  <p className="text-sm text-bodytext mt-2">{isTa ? portal.descTa : portal.descEn}</p>
                </div>

                <div className="bg-platinum rounded-2xl p-4 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">
                    {isTa ? 'பயன்படுத்தும் வழிமுறை' : 'Navigation Instructions'}
                  </p>
                  <ol className="space-y-1.5 text-xs text-charcoal list-decimal list-inside">
                    {steps.map((s, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {s}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <a
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-lime w-full justify-center"
              >
                <span>{isTa ? 'அரசு இணையதளத்தைத் திறக்கவும்' : 'Open Official Portal'}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </article>
          );
        })}
      </div>

      <div className="card-vv p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <p className="text-sm text-bodytext">
          {isTa
            ? 'பட்டா மாற்றம் அல்லது ஆவண உதவி தேவையா? எங்கள் அலுவலகத்தைத் தொடர்பு கொள்ளுங்கள்.'
            : 'Need guidance with Patta transfer or property documentation? Schedule a consultation with our team.'}
        </p>
        <Link to="/services/documentation" className="btn-charcoal shrink-0">
          {t('nav.propertyDocumentation')}
        </Link>
      </div>
    </div>
  );
};
