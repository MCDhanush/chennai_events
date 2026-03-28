import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag } from 'lucide-react';
import type { Service } from '../../types';

interface CardProps {
  service: Service;
  featured?: boolean;
}

const Card: React.FC<CardProps> = ({ service, featured = false }) => {
  const coverImage =
    service.images[0] ||
    `https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&q=80`;

  const minPrice =
    service.pricing.length > 0
      ? Math.min(...service.pricing.map((p) => p.price))
      : null;

  return (
    <Link
      to={`/services/${service.id}`}
      className={`group card hover:border-primary-500/50 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary-500/10 block ${
        featured ? 'ring-2 ring-primary-500/50' : ''
      }`}
    >
      {/* Image */}
      <div className="relative h-52 overflow-hidden">
        <img
          src={coverImage}
          alt={service.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/80 to-transparent" />

        {featured && (
          <div className="absolute top-3 left-3 bg-accent text-navy-900 text-xs font-bold px-2.5 py-1 rounded-full">
            Featured
          </div>
        )}

        {/* Category badge */}
        <div className="absolute top-3 right-3 bg-primary-500/90 text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
          {service.category}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="font-display text-xl font-semibold text-white group-hover:text-primary-400 transition-colors mb-2">
          {service.title}
        </h3>
        <p className="text-white/60 text-sm line-clamp-2 mb-4">
          {service.description}
        </p>

        {/* Tags */}
        {service.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {service.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs text-primary-400 bg-primary-500/10 px-2 py-0.5 rounded-full"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-white/10">
          {minPrice !== null ? (
            <span className="text-white/80 text-sm">
              Starting from{' '}
              <span className="text-accent font-semibold text-base">
                ₹{minPrice.toLocaleString('en-IN')}
              </span>
            </span>
          ) : (
            <span className="text-white/50 text-sm">Contact for pricing</span>
          )}
          <span className="text-primary-400 group-hover:translate-x-1 transition-transform duration-200">
            <ArrowRight className="w-5 h-5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default Card;
