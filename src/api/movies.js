export async function fetchMovies(filters, page, signal) {
    const query = new URLSearchParams({
        seed: filters.seed,
        page: String(page),
        language: filters.language,
        likes: String(filters.likes),
        reviews: String(filters.reviews),
    });
    const response = await fetch(`/api/movies?${query}`, { signal });

    if (!response.ok) {
        throw new Error(`Movies request failed: ${response.status}`);
    }

    return response.json();
}
