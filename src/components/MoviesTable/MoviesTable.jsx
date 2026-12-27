import { Fragment, useState } from 'react';
import Table from 'react-bootstrap/Table';

import './MoviesTable.css';

function MoviesTable({ movies }) {
    const [expandedIds, setExpandedIds] = useState([]);

    const toggleRow = (id) => {
        setExpandedIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    return (
        <div className="table-responsive">
            <Table hover className="align-middle mb-0">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Genre</th>
                        <th>Title</th>
                        <th>Cast</th>
                        <th>Year</th>
                    </tr>
                </thead>

                <tbody>
                    {movies.map((movie) => {
                        const isOpen = expandedIds.includes(movie.id);

                        return (
                            <Fragment key={movie.id}>
                                <tr
                                    tabIndex={0}
                                    aria-expanded={isOpen}
                                    onClick={() => toggleRow(movie.id)}
                                    className={isOpen ? 'table-success' : ''}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <td>
                                        <i className={`bi bi-chevron-down movie-chevron ${isOpen ? 'rotated' : ''}`} />
                                        {movie.id}
                                    </td>
                                    <td>{movie.genre}</td>
                                    <td className="fw-semibold">{movie.title}</td>
                                    <td>{movie.cast}</td>
                                    <td>{movie.year}</td>
                                </tr>

                                {isOpen && (
                                    <tr>
                                        <td colSpan={5}>
                                            <div className="d-flex gap-3 p-3 bg-white border rounded">
                                                <div className="text-center flex-shrink-0">
                                                    <img
                                                        src={movie.cover}
                                                        alt={movie.title}
                                                        className="movie-cover rounded"
                                                    />
                                                    <div>
                                                        <span className="badge bg-success mt-2">
                                                            <i className="bi bi-hand-thumbs-up-fill me-1" />
                                                            {movie.likes ?? 0}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex-grow-1">
                                                    <h5>
                                                        {movie.title}{' '}
                                                        <small className="text-muted">{movie.year}</small>
                                                    </h5>

                                                    <p className="text-muted small">
                                                        {movie.genre} · {movie.cast}
                                                    </p>

                                                    <p>{movie.description}</p>

                                                    {movie.reviews?.length > 0 && (
                                                        <>
                                                            <h6>Reviews</h6>
                                                            <ul className="mb-0">
                                                                {movie.reviews.map((review, index) => (
                                                                    <li key={`${review.author}-${index}`}>
                                                                        <strong>{review.author}:</strong>{' '}
                                                                        {review.text}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        );
                    })}
                </tbody>
            </Table>
        </div>
    );
}

export default MoviesTable;
