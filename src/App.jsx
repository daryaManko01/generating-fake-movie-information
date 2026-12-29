import { useEffect, useState } from 'react';
import Spinner from 'react-bootstrap/Spinner';

import './App.css';
import localeData from '../locales.json';
import {
    filterKey,
    useGalleryMovies,
    useMoviePage,
} from './hooks/useMovies.jsx';
import LoadError from './components/LoadError/LoadError';
import ToolBar from './components/Toolbar/ToolBar';
import MoviesTable from './components/MoviesTable/MoviesTable';
import MoviesGallery from './components/MoviesGallery/MoviesGallery';
import PaginationBar from './components/Pagination/PaginationBar';

const DEFAULT_FILTERS = {
    language: 'en-US',
    seed: '58933423',
    likes: 5,
    reviews: 2,
};

// Список языков и значения интерфейса берём из общего JSON
const LOCALES = Object.values(localeData).sort((first, second) =>
    first.code.localeCompare(second.code)
);

function getLocale(code) {
    return localeData[code] ?? localeData['en-US'];
}

function App() {
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [viewMode, setViewMode] = useState('table');
    const [tablePage, setTablePage] = useState(1);
    const locale = getLocale(filters.language);
    const { ui } = locale;
    const filterSignature = filterKey(filters);

    const tableMovies = useMoviePage(
        filters,
        tablePage,
        viewMode === 'table'
    );
    const galleryMovies = useGalleryMovies(
        filters,
        viewMode === 'gallery'
    );

    // При смене параметров возвращаем таблицу на первую страницу
    const handleFiltersChange = (nextFilters) => {
        // Сид всегда отправляем непустым и без пробелов по краям
        setFilters({
            ...nextFilters,
            seed: nextFilters.seed.trim() || DEFAULT_FILTERS.seed,
        });
        setTablePage(1);
    };

    // После изменения параметров или режима прокручиваем страницу вверх
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [filterSignature, viewMode]);

    const tableKey = `${filterSignature}|${tablePage}`;

    return (
        <div className="app-shell min-vh-100">
            <ToolBar
                filters={filters}
                locales={LOCALES}
                locale={locale}
                onChange={handleFiltersChange}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
            />

            <main>
                {viewMode === 'table' &&
                    (tableMovies.loading ? (
                        <div className="loading-block">
                            <Spinner animation="border" size="sm" /> {ui.loading}
                        </div>
                    ) : tableMovies.error ? (
                        <LoadError ui={ui} onRetry={tableMovies.retry} />
                    ) : (
                        <>
                            <MoviesTable
                                key={tableKey}
                                movies={tableMovies.movies}
                                locale={locale}
                            />
                            <PaginationBar
                                currentPage={tablePage}
                                onPageChange={setTablePage}
                                ui={ui}
                            />
                        </>
                    ))}

                {viewMode === 'gallery' && (
                    <MoviesGallery
                        movies={galleryMovies.movies}
                        loading={galleryMovies.loading}
                        error={galleryMovies.error}
                        hasMore={galleryMovies.hasMore}
                        onLoadMore={galleryMovies.loadMore}
                        onRetry={galleryMovies.retry}
                        locale={locale}
                    />
                )}
            </main>
        </div>
    );
}

export default App;
