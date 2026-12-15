import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { SupportedLang } from '../i18n/landingTranslations';
import { getReviewsForLocation } from '../i18n/landingReviews';

interface LandingReviewsProps {
  locale: string;
  lang: SupportedLang;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const LandingReviews: React.FC<LandingReviewsProps> = ({
  locale,
  lang,
}) => {
  const bundle = getReviewsForLocation(locale, lang);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="relative z-10 w-full border-t border-[#253329]/80 py-14 lg:py-16"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold text-[#e9d8a6]">
            {bundle.kicker}
          </p>
          <h2
            id="reviews-heading"
            className="text-3xl sm:text-4xl font-display text-[#faf5eb] text-balance"
          >
            {bundle.title}
          </h2>
          <p className="text-sm sm:text-base text-[#c6d1c8] leading-relaxed">
            {bundle.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {bundle.reviews.map((review) => {
            const imgKey = `${locale}:${review.name}`;
            const imgFailed = Boolean(failedImages[imgKey]);

            return (
              <article
                key={imgKey}
                className="bg-[#18241d]/90 border border-[#2c3d32] rounded-2xl p-6 flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < review.rating
                            ? 'fill-[#e9d8a6] text-[#e9d8a6]'
                            : 'text-[#394c3f]'
                        }`}
                      />
                    ))}
                  </div>

                  <blockquote className="text-sm text-[#e4eae5] leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </blockquote>
                </div>

                <div className="flex items-center gap-3.5 pt-4 border-t border-[#25352b]">
                  <div className="w-12 h-12 rounded-full overflow-hidden bg-[#223328] border border-[#3a4f41] shrink-0 flex items-center justify-center">
                    {!imgFailed ? (
                      <img
                        src={review.avatar}
                        alt={review.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [imgKey]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-semibold text-[#e9d8a6]">
                        {getInitials(review.name)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#faf5eb] truncate">
                      {review.name}
                    </p>
                    <p className="text-xs text-[#95a699] mt-0.5 truncate">
                      {review.country}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
