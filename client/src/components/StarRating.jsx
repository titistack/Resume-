import { Icon } from './icons.jsx';

export default function StarRating({ value = 0, count, compact = false }) {
  const rounded = Math.round(Number(value) || 0);
  return (
    <span className="rating" aria-label={`Rated ${Number(value || 0).toFixed(1)} out of 5`}>
      <span className="rating__stars" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon.Star key={star} filled={star <= rounded} />
        ))}
      </span>
      {!compact && value > 0 && <span>{Number(value).toFixed(1)}</span>}
      {count !== undefined && count !== null && <span>({count})</span>}
    </span>
  );
}
