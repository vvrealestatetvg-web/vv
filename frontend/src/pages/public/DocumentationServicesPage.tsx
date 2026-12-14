import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown, FileText, Landmark, Scale, ShieldAlert } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';

export const DocumentationServicesPage: React.FC = () => {
  const { i18n } = useTranslation();
  const isTa = i18n.language === 'ta';
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const sections = [
    {
      id: 'legal-verification',
      icon: Scale,
      titleEn: 'Legal Verification Assistance',
      titleTa: 'சட்டப்பூர்வ சரிபார்ப்பு உதவி',
      overviewEn:
        'We help coordinate preliminary document reviews and Encumbrance Certificate (EC) checks with qualified professionals so you understand the documented chain of ownership before proceeding.',
      overviewTa:
        'சொத்து பரிவர்த்தனைக்கு முன் ஆவணங்களின் வரிசை மற்றும் வில்லங்கச் சான்றிதழ் (EC) விவரங்களைத் தகுதியான நிபுணர்கள் மூலம் சரிபார்க்க ஒருங்கிணைப்பு உதவி வழங்குகிறோம்.',
      stepsEn: [
        'Initial consultation on the scope of verification needed',
        'Checklist guidance for parent documents and EC periods',
        'Coordination for independent legal opinion review',
      ],
      stepsTa: [
        'தேவையான சரிபார்ப்பு குறித்த ஆரம்ப ஆலோசனை',
        'மூல ஆவணங்கள் மற்றும் EC கால அளவு குறித்த வழிகாட்டுதல்',
        'சுயாதீன சட்ட நிபுணர் ஆய்வுக்கு ஒருங்கிணைப்பு',
      ],
    },
    {
      id: 'patta-transfer',
      icon: Landmark,
      titleEn: 'Patta Transfer Assistance',
      titleTa: 'பட்டா மாற்றம் உதவி',
      overviewEn:
        'Guidance for applying for Patta name transfer, joint-to-individual sub-division support, and understanding revenue department procedures.',
      overviewTa:
        'பட்டா பெயர் மாற்றம், கூட்டுப் பட்டாவிலிருந்து தனிப்பட்டா உட்பிரிவு மற்றும் வருவாய்த் துறை நடைமுறைகளைப் புரிந்துகொள்ள வழிகாட்டப்பட்ட உதவி.',
      stepsEn: [
        'Reviewing existing Patta / Chitta and sale deed details in consultation',
        'Preparing application details for revenue submission',
        'Guided follow-up support on application status',
      ],
      stepsTa: [
        'ஆலோசனையின் போது தற்போதைய பட்டா / சிட்டா மற்றும் பத்திர விவரங்களைப் பார்வையிடுதல்',
        'வருவாய்த் துறை விண்ணப்பத்திற்கான விவரங்களைத் தயார் செய்தல்',
        'விண்ணப்ப நிலை குறித்த தொடர் வழிகாட்டுதல்',
      ],
    },
    {
      id: 'documentation',
      icon: FileText,
      titleEn: 'Property Documentation Support',
      titleTa: 'சொத்து ஆவண சேவைகள்',
      overviewEn:
        'End-to-end preparation assistance for sale agreements, sale deeds, settlement or gift deeds, and Sub Registrar Office registration steps.',
      overviewTa:
        'விற்பனை ஒப்பந்தம், கிரயப் பத்திரம் மற்றும் சார்பதிவாளர் அலுவலகப் பதிவு நடைமுறைகளுக்கான முழுமையான தயாரிப்பு வழிகாட்டுதல்.',
      stepsEn: [
        'Clarifying document requirements for buyer and seller',
        'Drafting coordination and stamp duty guidance',
        'Scheduling and registration-day process assistance',
      ],
      stepsTa: [
        'வாங்குபவர் மற்றும் விற்பவருக்குத் தேவையான ஆவணங்களைத் தெளிவுபடுத்துதல்',
        'பத்திர வரைவு ஒருங்கிணைப்பு மற்றும் முத்திரைத் தாள் வழிகாட்டுதல்',
        'பதிவு நாள் நடைமுறைகளுக்கான உதவி',
      ],
    },
  ];

  const faqs = isTa
    ? [
        {
          q: 'இணையதளத்தில் சொத்து ஆவணங்களைப் பதிவேற்ற வேண்டுமா?',
          a: 'வேண்டாம். உங்கள் தனிப்பட்ட சொத்து ஆவணங்களின் பாதுகாப்பிற்காக, பொது இணையதளப் படிவங்களில் எந்த ஆவணங்களையும் பதிவேற்ற வேண்டாம். ஆலோசனையின் போது நேரில் சரிபார்க்கப்படும்.',
        },
        {
          q: 'வி.வி ரியல் எஸ்டேட் சட்டப்பூர்வ உறுதிமொழி வழங்குகிறதா?',
          a: 'ஆவண ஒருங்கிணைப்பு மற்றும் பூர்வாங்க சரிபார்ப்பு உதவியை வழங்குகிறோம்; ஆனால் அரசாங்க ஒப்புதல்கள் அல்லது உத்தரவாதமான சட்டத் தீர்வுகளுக்கு உறுதியளிக்க முடியாது.',
        },
        {
          q: 'பட்டா மாற்றத்திற்கு எவ்வளவு காலம் ஆகும்?',
          a: 'பட்டா மாற்றத்திற்கான கால அளவு வருவாய்த் துறை நடைமுறைகள் மற்றும் உட்பிரிவு தேவையைப் பொறுத்து மாறுபடும்.',
        },
      ]
    : [
        {
          q: 'Should I upload my property documents on this website?',
          a: 'No. To protect your privacy and document confidentiality, we do not collect property documents through public web forms. Documents are discussed only during a scheduled consultation.',
        },
        {
          q: 'Does V.V Real Estate guarantee legal clearance or government approval?',
          a: 'No. We provide guided documentation coordination and preliminary review assistance, while formal legal opinions and approvals remain subject to qualified legal review and government authorities.',
        },
        {
          q: 'Can I book a consultation just for Patta transfer or documentation?',
          a: 'Yes. You can book either an office visit or phone consultation dedicated to documentation or Patta transfer assistance.',
        },
      ];

  return (
    <div className="container-vv py-12 lg:py-20 space-y-12">
      <SeoHead
        title={isTa ? 'சட்ட சரிபார்ப்பு, பட்டா மாற்றம் & ஆவண சேவைகள்' : 'Legal Verification, Patta Transfer & Documentation'}
        description="Guided assistance for preliminary legal verification, Patta transfer, and property documentation in Thiruvalangadu and Tiruvallur District."
        canonicalPath="/services/documentation"
      />

      <div className="max-w-3xl space-y-4">
        <span className="inline-block rounded-full bg-lime-electric text-charcoal px-4 py-1 text-xs font-bold uppercase tracking-wider">
          {isTa ? 'ஆவண உதவி' : 'Documentation & Advisory'}
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-bold text-charcoal">
          {isTa
            ? 'சட்ட சரிபார்ப்பு, பட்டா மாற்றம் & சொத்து ஆவண சேவைகள்'
            : 'Legal Verification, Patta Transfer & Property Documentation'}
        </h1>
        <p className="text-bodytext text-base sm:text-lg leading-relaxed">
          {isTa
            ? 'பத்திரப் பதிவு முதல் பட்டா மாற்றம் வரை ஒவ்வொரு ஆவணப் பணியையும் தெளிவாகவும் பொறுப்புடனும் மேற்கொள்ள உதவுகிறோம்.'
            : 'Clear, practical assistance in English and Tamil to help you understand and coordinate property verification, Patta transfer, and registration documentation.'}
        </p>
      </div>

      <div className="rounded-2xl bg-warning/10 border border-warning/25 p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-warning shrink-0 mt-0.5" />
        <p className="text-sm text-charcoal">
          {isTa
            ? 'முக்கிய குறிப்பு: நாங்கள் ஆவண ஒருங்கிணைப்பு உதவி மட்டுமே வழங்குகிறோம்; அரசாங்க ஒப்புதல்கள் அல்லது உத்தரவாதமான சட்டத் தீர்வுகளுக்கு உறுதியளிக்கவில்லை. பொதுப் படிவங்களில் ரகசிய ஆவணங்களைப் பகிர வேண்டாம்.'
            : 'Important Notice: V.V Real Estate provides guided documentation assistance and coordination. We do not guarantee legal clearance or government approvals, and we do not collect confidential property documents online.'}
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const steps = isTa ? sec.stepsTa : sec.stepsEn;
          return (
            <section key={sec.id} id={sec.id} className="card-vv p-6 sm:p-8 scroll-mt-24">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-3">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="w-10 h-10 rounded-xl bg-charcoal text-lime-electric flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-2xl font-bold text-charcoal">
                        {isTa ? sec.titleTa : sec.titleEn}
                      </h2>
                      <p className="text-xs text-mutedtext">{isTa ? sec.titleEn : sec.titleTa}</p>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-bodytext leading-relaxed pt-1">
                    {isTa ? sec.overviewTa : sec.overviewEn}
                  </p>
                </div>
                <div className="lg:col-span-5 bg-platinum rounded-2xl p-5 space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-mutedtext">
                    {isTa ? 'பொதுவான செயல்முறை' : 'General Process'}
                  </p>
                  <ul className="space-y-2 text-sm text-charcoal">
                    {steps.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-heading font-bold text-charcoal">{idx + 1}.</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* FAQs */}
      <div className="card-vv p-6 sm:p-8 space-y-4">
        <h2 className="font-heading text-2xl font-bold text-charcoal">
          {isTa ? 'அடிக்கடி கேட்கப்படும் கேள்விகள்' : 'Frequently Asked Questions'}
        </h2>
        <div className="divide-y divide-borderline">
          {faqs.map((faq, idx) => (
            <div key={idx} className="py-3.5">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between gap-4 text-left font-heading font-bold text-charcoal"
              >
                <span>{faq.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && <p className="text-sm text-bodytext mt-2 leading-relaxed">{faq.a}</p>}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/contact" className="btn-lime">
          <span>{isTa ? 'உதவி கோரவும்' : 'Request Assistance'}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/services/real-estate" className="btn-charcoal">
          <span>{isTa ? 'ஆலோசனை முன்பதிவு' : 'Schedule a Consultation'}</span>
        </Link>
      </div>
    </div>
  );
};
