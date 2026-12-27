import { Pagination } from 'react-bootstrap';

function PaginationBar({ currentPage, totalPages, onPageChange }) {
    const changePage = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;

        onPageChange(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const getPages = () => {
        const pages = [];

        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                Math.abs(i - currentPage) <= 1
            ) {
                pages.push(i);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }

        return pages;
    };

    return (
        <Pagination className="justify-content-center my-4 pagination-custom">
            <Pagination.Prev
                disabled={currentPage === 1}
                onClick={() => changePage(currentPage - 1)}
            />

            {getPages().map((page, index) =>
                page === '...' ? (
                    <Pagination.Ellipsis key={`ellipsis-${index}`} disabled />
                ) : (
                    <Pagination.Item
                        key={page}
                        active={page === currentPage}
                        onClick={() => changePage(page)}
                    >
                        {page}
                    </Pagination.Item>
                )
            )}

            <Pagination.Next
                disabled={currentPage === totalPages}
                onClick={() => changePage(currentPage + 1)}
            />
        </Pagination>
    );
}

export default PaginationBar;
