import { Pagination } from 'react-bootstrap';

// Формируем список страниц с многоточием
function pageItems(currentPage) {
    const numbers = [...new Set([
        1,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        currentPage + 2,
    ])]
        .filter((page) => page >= 1)
        .sort((first, second) => first - second);

    return numbers.flatMap((page, index) =>
        index > 0 && page - numbers[index - 1] > 1
            ? ['ellipsis', page]
            : [page]
    );
}

function PaginationBar({ currentPage, onPageChange, ui }) {
    const changePage = (page) => {
        if (page < 1 || page === currentPage) {
            return;
        }

        onPageChange(page);
        window.scrollTo(0, 0);
    };

    return (
        <Pagination
            className="justify-content-center my-4 pagination-custom"
            aria-label={ui.pagination}
        >
            <Pagination.Prev
                disabled={currentPage === 1}
                aria-label={ui.previousPage}
                onClick={() => changePage(currentPage - 1)}
            />

            {pageItems(currentPage).map((page) =>
                page === 'ellipsis' ? (
                    <Pagination.Ellipsis
                        key={`ellipsis-${currentPage}`}
                        disabled
                    />
                ) : (
                    <Pagination.Item
                        key={page}
                        active={page === currentPage}
                        aria-label={ui.pageLabel.replace('{page}', page)}
                        onClick={() => changePage(page)}
                    >
                        {page}
                    </Pagination.Item>
                )
            )}

            <Pagination.Next
                aria-label={ui.nextPage}
                onClick={() => changePage(currentPage + 1)}
            />
        </Pagination>
    );
}

export default PaginationBar;
