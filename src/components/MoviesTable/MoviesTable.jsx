import { Fragment, useState } from 'react';
import Table from 'react-bootstrap/Table';

import MovieReviews from '../MovieReviews/MovieReviews';
import MovieTrailer from '../MovieTrailer/MovieTrailer';
import './MoviesTable.css';

function MoviesTable({ movies, locale }) {
    const { ui } = locale;
    const [expandedIds, setExpandedIds] = useState([]);

    // Раскрываем или сворачиваем строку таблицы
    const toggleRow = (id) => {
        setExpandedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id]
        );
    };

    return (
        <div className="table-responsive">
            <Table hover className="align-middle mb-0 movie-table">
                <thead>
                    <tr>
                        <th>{ui.index}</th>
                        <th>{ui.genre}</th>
                        <th>{ui.title}</th>
                        <th>{ui.actors}</th>
                        <th>{ui.year}</th>
                    </tr>
                </thead>
                <tbody>
                    {movies.map((movie) => {
                        const isOpen = expandedIds.includes(movie.id);
                        const toggleLabel = (
                            isOpen ? ui.collapseRow : ui.expandRow
                        ).replace('{title}', movie.title);

                        return (
                            <Fragment key={movie.id}>
                                <tr
                                    tabIndex={0}
                                    aria-expanded={isOpen}
                                    aria-label={toggleLabel}
                                    onClick={() => toggleRow(movie.id)}
                                    onKeyDown={(event) => {
                                        if (
                                            event.key === 'Enter' ||
                                            event.key === ' '
                                        ) {
                                            event.preventDefault();
                                            toggleRow(movie.id);
                                        }
                                    }}
                                    className={
                                        isOpen ? 'movie-row movie-row-open' : 'movie-row'
                                    }
                                >
                                    <td className="text-nowrap">
                                        <i
                                            className={`bi bi-chevron-down movie-chevron ${
                                                isOpen ? 'rotated' : ''
                                            }`}
                                        />
                                        {movie.sequenceIndex}
                                    </td>
                                    <td>{movie.genre}</td>
                                    <td className="fw-semibold">{movie.title}</td>
                                    <td>{movie.actors.join(', ')}</td>
                                    <td>{movie.year}</td>
                                </tr>

                                {isOpen && (
                                    <tr className="movie-detail-row">
                                        <td colSpan={5}>
                                            <div className="movie-details">
                                                <div className="movie-details-trailer">
                                                    <MovieTrailer
                                                        title={movie.title}
                                                        genre={movie.genre}
                                                        year={movie.year}
                                                        posterUrl={movie.frameUrl}
                                                        trailerUrl={movie.trailerUrl}
                                                        ui={ui}
                                                    />
                                                </div>

                                                <div className="movie-details-copy">
                                                    <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                                                        <h5 className="mb-0">
                                                            {movie.title}
                                                        </h5>
                                                        <span className="text-muted">
                                                            {movie.genre} · {movie.year}
                                                        </span>
                                                    </div>

                                                    <p className="mb-3">
                                                        <strong>{ui.actors}:</strong>{' '}
                                                        {movie.actors.join(', ')}
                                                    </p>
                                                    <MovieReviews
                                                        movie={movie}
                                                        ui={ui}
                                                    />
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
