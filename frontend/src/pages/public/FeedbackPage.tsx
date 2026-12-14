import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Clock, Star, XCircle } from 'lucide-react';
import { SeoHead } from '../../components/common/SeoHead';
import { SkeletonCard } from '../../components/common/SkeletonCard';
import { getApiErrorMessage, publicApi } from '../../services/api';
import type { FeedbackContext, RecommendationType } from '../../types';

export const FeedbackPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [ctx, setCtx] = useState<FeedbackContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [rating, setRating] = useState(5);
  const [experience, setExperience] = useState('');
  const [comments, setComments] = useState('');
  const [recommendation, setRecommendation] = useState<RecommendationType>('YES');
  const [publicationConsent, setPublicationConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!token) {
      setErrorMsg('A valid appointment feedback link is required.');
      setLoading(false);
      return;
    }
    publicApi
      .getFeedbackContext(token)
      .then((res) => {
        setCtx(res);
        setErrorMsg(null);
      })
      .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Invalid or expired feedback link.')))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!experience.trim()) {
      setErrorMsg(t('validation.required'));
      return;
    }
    setSubmitting(true);
    try {
      await publicApi.submitFeedback({
        token,
        rating,
        consultationExperience: experience.trim(),
        comments: comments.trim() || null,
        recommendation,
        publicationConsent,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-vv py-12 lg:py-20">
      <SeoHead
        title={t('feedback.title')}
        description="Submit verified consultation feedback for V.V Real Estate."
      />

      <div className="max-w-2xl mx-auto">
        {loading ? (
          <SkeletonCard lines={5} />
        ) : submitted ? (
          <div className="card-vv p-8 sm:p-10 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
            <h1 className="font-heading text-3xl font-bold text-charcoal">{t('feedback.thankYouTitle')}</h1>
            <p className="text-bodytext">{t('feedback.thankYouDesc')}</p>
            <Link to="/" className="btn-lime">
              {t('confirmation.backHome')}
            </Link>
          </div>
        ) : !ctx ? (
          <div className="card-vv p-8 text-center space-y-4">
            <XCircle className="w-10 h-10 text-danger mx-auto" />
            <p className="font-semibold text-charcoal">{errorMsg}</p>
            <Link to="/" className="btn-outline-charcoal">
              {t('confirmation.backHome')}
            </Link>
          </div>
        ) : ctx.alreadySubmitted ? (
          <div className="card-vv p-8 text-center space-y-4">
            <CheckCircle2 className="w-10 h-10 text-success mx-auto" />
            <h1 className="font-heading text-2xl font-bold text-charcoal">{ctx.appointmentReferenceId}</h1>
            <p className="text-bodytext">{t('feedback.alreadySubmitted')}</p>
            <Link to="/" className="btn-charcoal">
              {t('confirmation.backHome')}
            </Link>
          </div>
        ) : !ctx.eligible ? (
          <div className="card-vv p-8 text-center space-y-4">
            <Clock className="w-10 h-10 text-warning mx-auto" />
            <h1 className="font-heading text-2xl font-bold text-charcoal">{ctx.appointmentReferenceId}</h1>
            <p className="text-bodytext">{t('feedback.notEligible')}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card-vv p-6 sm:p-10 space-y-6">
            <div>
              <span className="inline-block rounded-full bg-platinum px-3.5 py-1 text-xs font-bold text-charcoal mb-3">
                {ctx.appointmentReferenceId} • {ctx.customerName}
              </span>
              <h1 className="font-heading text-3xl font-bold text-charcoal">{t('feedback.title')}</h1>
              <p className="text-bodytext text-sm mt-1">{t('feedback.subtitle')}</p>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-danger/10 text-danger px-4 py-3 text-sm font-medium">{errorMsg}</div>
            )}

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-2">{t('feedback.ratingLabel')}</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    aria-label={`${num} stars`}
                    onClick={() => setRating(num)}
                    className="p-1.5 rounded-xl hover:bg-platinum transition-colors"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        num <= rating ? 'fill-lime-electric text-charcoal' : 'text-borderline'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-1.5">
                {t('feedback.experienceLabel')} *
              </label>
              <input
                type="text"
                placeholder={t('feedback.experiencePlaceholder')}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="input-vv"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-1.5">
                {t('feedback.commentsLabel')}
              </label>
              <textarea
                rows={3}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="input-vv"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-charcoal mb-2">{t('feedback.recommendLabel')}</label>
              <div className="flex flex-wrap gap-2.5">
                {(['YES', 'MAYBE', 'NO'] as RecommendationType[]).map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setRecommendation(rec)}
                    className={`rounded-full px-5 py-2 text-sm font-semibold border transition-colors ${
                      recommendation === rec
                        ? 'bg-charcoal text-lime-electric border-charcoal'
                        : 'bg-white text-charcoal border-borderline hover:border-charcoal'
                    }`}
                  >
                    {t(`feedback.recommendOptions.${rec}`)}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-2xl bg-platinum p-4 border border-borderline cursor-pointer">
              <input
                type="checkbox"
                checked={publicationConsent}
                onChange={(e) => setPublicationConsent(e.target.checked)}
                className="mt-1 accent-charcoal"
              />
              <span className="text-sm text-charcoal">{t('feedback.consentLabel')}</span>
            </label>

            <button type="submit" disabled={submitting} className="btn-lime w-full sm:w-auto">
              {submitting ? t('wizard.submitting') : t('feedback.submitBtn')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
