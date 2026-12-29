import {
    createFaker,
    createStreamSeed,
} from '../config/faker.js';

// Считаем количество ревью вероятностно, как и лайки
function countReviews(fakerLocale, recordKey, averageReviews) {
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:review-count`)
    );

    // Целую часть берём всегда, дробную — с соответствующей вероятностью
    const whole = Math.floor(averageReviews);
    const extra = faker.number.float();

    return whole + (extra < averageReviews - whole ? 1 : 0);
}

// Генерируем имя автора и текст одного отзыва
function generateReview(fakerLocale, locale, recordKey, reviewIndex) {
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:review:${reviewIndex}`)
    );

    // Берём один или два шаблона без повторов
    const sentenceCount = faker.helpers.arrayElement([1, 2]);
    const templates = faker.helpers
        .shuffle(locale.reviewTemplates)
        .slice(0, sentenceCount);

    // Подставляем в шаблоны случайные прилагательные
    const sentences = templates.map((template) =>
        template.replace('{adjective}', faker.word.adjective())
    );

    return {
        // id отзыва нужен как ключ в списке
        id: `${reviewIndex + 1}`,
        author: faker.person.fullName(),
        text: sentences.join(' '),
    };
}

// Собираем все ревью фильма
export function generateReviews({locale, recordKey, averageReviews}) {
    const {fakerLocale} = locale;
    const count = countReviews(fakerLocale, recordKey, averageReviews);

    return Array.from({length: count}, (_, index) =>
        generateReview(fakerLocale, locale, recordKey, index)
    );
}
