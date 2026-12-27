import { useState } from 'react';
import './App.css';

import useMovies from './hooks/useMovies';

import ToolBar from './components/Toolbar/ToolBar';
import MoviesTable from './components/MoviesTable/MoviesTable';
import MoviesGallery from './components/MoviesGallery/MoviesGallery';
import PaginationBar from './components/Pagination/PaginationBar';

function App() {
    const [filters, setFilters] = useState({
        language: 'en-US',
        seed: '58933423',
        likes: 5,
        review: 1,
    });

    const [viewMode, setViewMode] = useState('table');
    const [currentPage, setCurrentPage] = useState(1);

    const [galleryMovies, setGalleryMovies] = useState([]);
    const [galleryPage, setGalleryPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const { movies, totalPages } = useMovies({
        ...filters,
        page: viewMode === 'table' ? currentPage : 1,
    });

    const loadMore = () => {
        if (!hasMore) return;

        setGalleryMovies((prev) => [...prev, ...movies]);
        setGalleryPage((prev) => prev + 1);

        if (galleryPage >= 5) {
            setHasMore(false);
        }
    };

    const handleFiltersChange = (updatedFilters) => {
        setFilters(updatedFilters);
        setCurrentPage(1);
        setGalleryMovies([]);
        setGalleryPage(1);
        setHasMore(true);

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleViewModeChange = (mode) => {
        setViewMode(mode);

        if (mode === 'gallery') {
            setGalleryMovies(movies);
            setGalleryPage(1);
            setHasMore(true);
            window.scrollTo({ top: 0 });
        }
    };

    return (
        <div className="min-vh-100 bg-white">
            <ToolBar
                onFiltersChange={handleFiltersChange}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
            />

            {viewMode === 'table' && (
                <>
                    <MoviesTable movies={movies} />

                    <PaginationBar
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={setCurrentPage}
                    />
                </>
            )}

            {viewMode === 'gallery' && (
                <MoviesGallery
                    movies={galleryMovies}
                    onLoadMore={loadMore}
                    hasMore={hasMore}
                />
            )}
        </div>
    );
}

export default App;
