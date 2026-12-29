import {
    createFaker,
    createStreamSeed,
} from '../config/faker.js';
import localeData from '../../locales.json' with {type: 'json'};
import {generateLikes} from './likesGenerator.js';
import {generateReviews} from './reviewsGenerator.js';

const PAGE_SIZE = 10;

// Генерируем трёх разных актёров
function generateActors(fakerLocale, recordKey) {
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:actors`)
    );
    const actors = new Set();

    while (actors.size < 3) {
        actors.add(faker.person.fullName());
    }

    return [...actors];
}

// Собираем название из локализованных слов Faker
function generateTitle(fakerLocale, recordKey) {
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:title`)
    );
    const words = [faker.word.adjective(), faker.word.noun()];

    // Иногда добавляем второе существительное
    if (faker.datatype.boolean(0.45)) {
        words.push(faker.word.noun());
    }

    // Делаем первую букву каждого слова заглавной
    return words
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' ');
}

// Основные данные фильма не зависят от среднего числа лайков и ревью
export function generateMovieCore({seed, recordIndex, language}) {
    const locale = localeData[language];
    // Ключ фильма зависит от сида, номера записи и языка
    const recordKey = `${seed}:${recordIndex}:${language}`;
    const {fakerLocale} = locale;
    // Год и жанр берём из отдельного потока случайности
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:details`)
    );

    return {
        // ключ фильма нужен для React и раскрытия строк
        id: recordKey,
        seed,
        recordKey,
        locale,
        sequenceIndex: recordIndex + 1,
        title: generateTitle(fakerLocale, recordKey),
        actors: generateActors(fakerLocale, recordKey),
        year: faker.number.int({min: 1975, max: 2026}),
        genre: faker.helpers.arrayElement(locale.genres),
    };
}

// Собираем ссылку на постер или трейлер
function mediaUrl(pathname, seed, recordIndex, language) {
    const query = new URLSearchParams({
        seed,
        record: String(recordIndex),
        language,
    });

    return `${pathname}?${query.toString()}`;
}

// Добавляем к основным данным лайки, ревью и ссылки на медиа
function generateMovie({
                           seed,
                           recordIndex,
                           language,
                           averageLikes,
                           averageReviews,
                       })
{
    const core = generateMovieCore({seed, recordIndex, language});
    const {fakerLocale} = core.locale;
    const likes = generateLikes(
        fakerLocale,
        core.recordKey,
        averageLikes
    );
    const reviews = generateReviews({
        locale: core.locale,
        recordKey: core.recordKey,
        averageReviews,
    });

    return {
        id: core.id,
        sequenceIndex: core.sequenceIndex,
        title: core.title,
        actors: core.actors,
        year: core.year,
        genre: core.genre,
        likes,
        reviews,
        posterUrl: mediaUrl(
            '/api/media/poster',
            core.seed,
            recordIndex,
            language
        ),
        trailerUrl: mediaUrl(
            '/api/media/trailer',
            core.seed,
            recordIndex,
            language
        ),
    };
}

// Собираем страницу из 10 фильмов со сквозной нумерацией
export function generateMoviesPage({
                                       seed,
                                       page,
                                       language,
                                       averageLikes,
                                       averageReviews,
                                   }) {
    const movies = Array.from({length: PAGE_SIZE}, (_, slot) =>
        generateMovie({
            seed,
            recordIndex: (page - 1) * PAGE_SIZE + slot,
            language,
            averageLikes,
            averageReviews,
        })
    );

    return {
        movies,
        page,
        pageSize: PAGE_SIZE,
        seed,
        language,
    };
}
