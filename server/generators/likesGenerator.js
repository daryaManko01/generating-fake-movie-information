import { createFaker, createStreamSeed } from '../config/faker.js';

// Генерируем лайки: целая часть всегда, дробная — с вероятностью
export function generateLikes(fakerLocale, recordKey, average) {
    // Отдельный поток случайности, чтобы лайки не зависели от других полей
    const faker = createFaker(
        fakerLocale,
        createStreamSeed(`${recordKey}:likes`)
    );

    // Целая часть среднего
    const whole = Math.floor(average);
    // Дробная часть — вероятность добавить ещё один лайк
    const fraction = average - whole;
    // Случайное число от 0 до 1
    const extra = faker.number.float();

    return whole + (extra < fraction ? 1 : 0);
}
