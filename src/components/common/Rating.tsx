import { FaStar, FaStarHalfAlt, FaRegStar } from 'react-icons/fa';

interface RatingProps {
  value: number;
  count?: number;
  size?: number;
}

const Rating = ({ value, count, size = 13 }: RatingProps) => (
  <div className="flex items-center gap-1.5">
    <div className="flex text-gray-900" aria-label={`Rated ${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) =>
        value >= star ? (
          <FaStar key={star} size={size} />
        ) : value >= star - 0.5 ? (
          <FaStarHalfAlt key={star} size={size} />
        ) : (
          <FaRegStar key={star} size={size} className="text-gray-300" />
        ),
      )}
    </div>
    {count !== undefined && <span className="text-xs text-gray-500">({count})</span>}
  </div>
);

export default Rating;
