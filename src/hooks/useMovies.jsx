import {useEffect, useState} from 'react';
import {fetchMovies} from '../api/movies.js';

export function filterKey(filters) {
    return [
        filters.language,
        filters.seed,
        filters.likes,
        filters.reviews,
    ].join('|');
}

export function useMoviePage(filters, page, enabled) {
    const [result, setResult] = useState({key: null, movies: [], error: null});
    const [retryToken, setRetryToken] = useState(0);
    const requestKey = `${filterKey(filters)}|${page}|${retryToken}`;
    const isCurrent = result.key === requestKey;
    const loading = enabled && !isCurrent;

    // Загружаем фильмы при изменении параметров или страницы
    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        const controller = new AbortController();

        fetchMovies(filters, page, controller.signal)
            .then((data) => {
                setResult({
                    key: requestKey,
                    movies: data.movies,
                    error: null,
                });
            })
            .catch((requestError) => {
                if (requestError.name === 'AbortError') {
                    return;
                }

                setResult({
                    key: requestKey,
                    movies: [],
                    error: requestError,
                });
            });

        return () => controller.abort();
    }, [filters, page, enabled, requestKey]);

    return {
        movies: isCurrent ? result.movies : [],
        loading,
        error: isCurrent ? result.error : null,
        retry: () => setRetryToken((value) => value + 1),
    };
}

export function useGalleryMovies(filters, enabled) {
    const [result, setResult] = useState({
        key: null,
        movies: [],
        nextPage: 1,
        error: null,
    });
    const [loadingMore, setLoadingMore] = useState(false);
    const [retryToken, setRetryToken] = useState(0);
    const requestKey = `${filterKey(filters)}|${retryToken}`;
    const isCurrent = result.key === requestKey;
    const loading = enabled && (!isCurrent || loadingMore);
    const error = isCurrent ? result.error : null;

    // При смене параметров загружаем первый батч
    useEffect(() => {
        if (!enabled) {
            return undefined;
        }

        const controller = new AbortController();

        fetchMovies(filters, 1, controller.signal)
            .then((data) => {
                setResult({
                    key: requestKey,
                    movies: data.movies,
                    nextPage: 2,
                    error: null,
                });
            })
            .catch((requestError) => {
                if (requestError.name === 'AbortError') {
                    return;
                }

                setResult({
                    key: requestKey,
                    movies: [],
                    nextPage: 1,
                    error: requestError,
                });
            });

        return () => controller.abort();
    }, [filters, enabled, requestKey]);

    // Подгружаем следующий батч при прокрутке
    const loadMore = () => {
        if (loading || error || !isCurrent) {
            return;
        }

        setLoadingMore(true);

        fetchMovies(filters, result.nextPage)
            .then((data) => {
                setResult((current) =>
                    current.key === requestKey
                        ? {
                              ...current,
                              movies: [...current.movies, ...data.movies],
                              nextPage: current.nextPage + 1,
                          }
                        : current
                );
            })
            .catch((requestError) => {
                setResult((current) =>
                    current.key === requestKey
                        ? {...current, error: requestError}
                        : current
                );
            })
            .finally(() => setLoadingMore(false));
    };

    return {
        movies: isCurrent ? result.movies : [],
        loading,
        error,
        loadMore,
        hasMore: !error,
        retry: () => setRetryToken((value) => value + 1),
    };
}
