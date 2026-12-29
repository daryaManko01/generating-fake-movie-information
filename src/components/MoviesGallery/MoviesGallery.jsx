import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import Spinner from 'react-bootstrap/Spinner';
import InfiniteScroll from 'react-infinite-scroll-component';

import LoadError from '../LoadError/LoadError';
import MovieReviews from '../MovieReviews/MovieReviews';
import MovieTrailer from '../MovieTrailer/MovieTrailer';

function GalleryCard({ movie, ui }) {
    const [detailsOpen, setDetailsOpen] = useState(false);

    return (
        <Card className="movie-card h-100 shadow-sm">
            <MovieTrailer
                title={movie.title}
                genre={movie.genre}
                year={movie.year}
                posterUrl={movie.frameUrl}
                trailerUrl={movie.trailerUrl}
                ui={ui}
            />

            <Card.Body className="d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center gap-2 mb-2 small text-muted">
                    <span>#{movie.sequenceIndex}</span>
                    <span>{movie.genre}</span>
                </div>

                <Card.Title>{movie.title}</Card.Title>
                <Card.Subtitle className="mb-2 text-muted">
                    {movie.year}
                </Card.Subtitle>
                <p className="small mb-3">
                    <strong>{ui.actors}:</strong> {movie.actors.join(', ')}
                </p>

                {/* Лайки и ревью показываем только после раскрытия карточки */}
                <div className="mt-auto">
                    <Button
                        variant="outline-secondary"
                        size="sm"
                        aria-expanded={detailsOpen}
                        onClick={() => setDetailsOpen((open) => !open)}
                    >
                        <i
                            className={`bi bi-chevron-down me-1 ${
                                detailsOpen ? 'rotated-inline' : ''
                            }`}
                        />
                        {detailsOpen ? ui.hideDetails : ui.showDetails}
                    </Button>

                    {detailsOpen && (
                        <div className="movie-card-details mt-3">
                            <MovieReviews movie={movie} ui={ui} compact />
                        </div>
                    )}
                </div>
            </Card.Body>
        </Card>
    );
}

function MoviesGallery({
    movies,
    loading,
    error,
    hasMore,
    onLoadMore,
    onRetry,
    locale,
}) {
    const { ui } = locale;

    if (movies.length === 0) {
        if (error) {
            return <LoadError ui={ui} onRetry={onRetry} />;
        }

        if (loading) {
            return (
                <div className="loading-block">
                    <Spinner animation="border" size="sm" /> {ui.loading}
                </div>
            );
        }

        return null;
    }

    return (
        <>
            <InfiniteScroll
                dataLength={movies.length}
                next={onLoadMore}
                hasMore={hasMore}
                loader={
                    <div className="loading-block">
                        <Spinner animation="border" size="sm" /> {ui.loadingMore}
                    </div>
                }
            >
                <Row xs={1} sm={2} lg={3} xl={4} className="g-4 p-4">
                    {movies.map((movie) => (
                        <Col key={movie.id}>
                            <GalleryCard movie={movie} ui={ui} />
                        </Col>
                    ))}
                </Row>
            </InfiniteScroll>

            {error && <LoadError ui={ui} onRetry={onRetry} />}
        </>
    );
}

export default MoviesGallery;
