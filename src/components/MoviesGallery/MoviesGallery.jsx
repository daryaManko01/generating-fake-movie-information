import InfiniteScroll from 'react-infinite-scroll-component';

import Card from 'react-bootstrap/Card';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';
import Badge from 'react-bootstrap/Badge';

function MoviesGallery({ movies, onLoadMore, hasMore }) {
    return (
        <InfiniteScroll
            dataLength={movies.length}
            next={onLoadMore}
            hasMore={hasMore}
            loader={<p className="text-center my-4">Loading...</p>}
            endMessage={
                <p className="text-center text-muted my-4">
                    No more movies
                </p>
            }
        >
            <Row xs={1} sm={2} md={3} lg={4} className="g-4 p-4">
                {movies.map((movie) => (
                    <Col key={movie.id}>
                        <Card className="h-100 shadow-sm">
                            <Card.Img
                                variant="top"
                                src={movie.cover}
                                alt={movie.title}
                                onError={(e) => {
                                    e.currentTarget.src =
                                        'https://placehold.co/400x600?text=No+Image';
                                }}
                                style={{
                                    height: '280px',
                                    objectFit: 'cover',
                                }}
                            />

                            <Card.Body className="d-flex flex-column">
                                <Card.Title>{movie.title}</Card.Title>

                                <Card.Subtitle className="mb-3 text-muted">
                                    {movie.year} · {movie.genre}
                                </Card.Subtitle>

                                <Card.Text className="small">
                                    {movie.description}
                                </Card.Text>

                                <div className="small text-muted mb-3">
                                    <strong>Cast:</strong> {movie.cast}
                                </div>

                                <div className="mt-auto">
                                    <Badge bg="success">
                                        <i className="bi bi-hand-thumbs-up-fill me-1" />
                                        {movie.likes ?? 0} likes
                                    </Badge>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </InfiniteScroll>
    );
}

export default MoviesGallery;
