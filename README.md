# Movie Store

A single-page application that generates fictional movies from a seed.
Data is generated on the server with Faker, and the interface is built with React.

## Features

- Languages: English (US) and German (Deutsch).
- Generation by seed and page number: 10 movies per batch.
- Average likes and reviews from 0 to 10 in 0.1 increments.
- Table View with row numbers and pagination.
- Gallery View with infinite scroll.
- Expandable details with likes and reviews.
- Trailers with captions, animation, transitions, and sound.

## Getting Started

```bash
npm install
npm --prefix server install
```

Then start the server and client in two terminals:

```bash
# server
npm run dev:server

# client
npm run dev
```

The client opens at `http://localhost:5173`. Vite proxies `/api` to the
Express server (`http://localhost:3000`).

For a production build:

```bash
npm run build
npm start
```

After the build, Express serves both the interface and the API at `http://localhost:3000`.

## API

`GET /api/movies?seed=58933423&page=1&language=en-US&likes=3.7&reviews=2.5`

Returns `movies`, `page`, `pageSize`, `seed`, and `language`.
Each record contains `id`, `sequenceIndex`, `title`, `actors`, `year`,
`genre`, `likes`, `reviews`, `frameUrl`, `posterUrl`, and `trailerUrl`.

Trailers and poster frames are generated only when `trailerUrl` or `posterUrl`
is requested. Temporary files are deleted after sending. Caption fonts are
stored in `server/assets/fonts` with their OFL licenses.
