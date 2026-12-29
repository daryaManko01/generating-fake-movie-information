import { Faker } from '@faker-js/faker';
import * as fakerLocales from '@faker-js/faker';

// Кодируем ключ в числа — это сид Faker для отдельного поля
export function createStreamSeed(key) {
    return [...key].map((char) => char.charCodeAt(0));
}

// Создаём отдельный экземпляр Faker с нужной локалью и сидом
export function createFaker(fakerLocale, seed) {
    // Сначала ищем данные в выбранной локали, потом в английской
    const faker = new Faker({
        locale: [fakerLocales[fakerLocale], fakerLocales.en],
    });

    // Одинаковый сид даёт одинаковые данные
    faker.seed(seed);

    return faker;
}
