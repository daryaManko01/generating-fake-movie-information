import Badge from 'react-bootstrap/Badge';

// Показываем лайки и список ревью фильма
function MovieReviews({ movie, ui, compact = false }) {
    return (
        <>
            <p className={compact ? 'mb-2' : 'mb-3'}>
                <strong>{ui.likesLabel}:</strong>{' '}
                <Badge bg="success">
                    <i className="bi bi-hand-thumbs-up-fill me-1" />
                    {movie.likes}
                </Badge>
            </p>

            <h6 className="mb-2">
                {ui.reviewsLabel} ({movie.reviews.length})
            </h6>

            {movie.reviews.length === 0 ? (
                <p className={`text-muted mb-0${compact ? ' small' : ''}`}>
                    {ui.noReviews}
                </p>
            ) : (
                <ul
                    className={`${
                        compact ? 'movie-card-reviews' : 'movie-reviews'
                    } mb-0`}
                >
                    {movie.reviews.map((review) => (
                        <li key={review.id}>
                            <strong>{review.author}</strong>
                            <p className="mb-1">{review.text}</p>
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

export default MovieReviews;
