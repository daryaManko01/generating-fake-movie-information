// Временные данные, пока не подключён бэкенд
const MOCK_MOVIES = [
    {
        id: 45,
        genre: 'Comedy',
        title: 'More Girls, Please',
        cast: 'John Smith, Lee K. Clare, DJ Queue',
        year: 2023,
        likes: 7,
        cover: 'https://placehold.co',
        description: 'A witty ensemble comedy following three roommates navigating unexpected career turns and chaotic relationships in the city.',
        reviews: [
            { author: 'Sarah M.', text: 'Sharp dialogue and great chemistry between the cast.' },
            { author: 'David K.', text: 'Lighthearted, funny, and easy to watch.' },
        ],
    },
    {
        id: 46,
        genre: 'Action',
        title: 'In Rainbows',
        cast: 'Alex Simone, Lee K. Clare, Dr. Boom, Monique Sizee',
        year: 2023,
        likes: 9,
        cover: 'https://placehold.co',
        description: 'An undercover courier races against time across neon-lit districts to recover a stolen encryption key before midnight.',
        reviews: [
            { author: 'Elena R.', text: 'Non-stop pacing with impressive stunt choreography.' },
        ],
    },
    {
        id: 47,
        genre: 'Comedy',
        title: 'Feel Something',
        cast: 'Lola Son, Jim Manzarek, Ray Morrison, Kay Low',
        year: 2008,
        likes: 4,
        cover: 'https://placehold.co',
        description: 'An indie road-trip comedy about a struggling musician and his overly optimistic manager heading to a festival.',
        reviews: [],
    },
    {
        id: 48,
        genre: 'Drama',
        title: 'Graduation',
        cast: 'Nina Simone',
        year: 2019,
        likes: 8,
        cover: 'https://placehold.co',
        description: 'An intimate character study capturing the final week before graduation and the quiet decisions that shape adulthood.',
        reviews: [
            { author: 'Mark T.', text: 'A moving solo performance that stays with you.' },
        ],
    },
    {
        id: 49,
        genre: 'Drama',
        title: 'Code, Inc.',
        cast: 'John Smith, Nina Jones-Ackels',
        year: 2025,
        likes: 6,
        cover: 'https://placehold.co',
        description: 'Inside a fast-growing tech startup, two co-founders clash over ethics when their flagship algorithm begins making autonomous decisions.',
        reviews: [
            { author: 'Alex P.', text: 'Tense, grounded, and very timely.' },
        ],
    },
];

function useMovies({ page }) {
    return {
        movies: page === 1 ? MOCK_MOVIES : [],
        totalPages: 1,
    };
}

export default useMovies;
