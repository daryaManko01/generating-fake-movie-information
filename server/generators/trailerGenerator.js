import fs from 'node:fs';
import path from 'node:path';
import opentype from 'opentype.js';
import wordWrap from 'word-wrap';
import {clipLibrary} from '../config/clips.js';
import {createFaker, createStreamSeed} from '../config/faker.js';
import {generateMovieCore} from './movieGenerator.js';

const fontsDirectory = path.resolve(import.meta.dirname, '../assets/fonts');
const parsedFonts = new Map();

export const CLIP_DURATION = 3.2;
export const TRANSITION_DURATION = 0.6;
export const WIDTH = 480;
export const HEIGHT = 270;
export const FPS = 15;
const PREVIEW_FRAME_COUNT = 6;

export const FONTS = {
    anton: {file: 'Anton-Regular.ttf', family: 'Anton'},
    bebas: {file: 'BebasNeue-Regular.ttf', family: 'Bebas Neue'},
    alfa: {file: 'AlfaSlabOne-Regular.ttf', family: 'Alfa Slab One'},
};

const FILTERS = [
    'eq=contrast=1.12:saturation=1.04:brightness=-0.025',
    'eq=contrast=1.05:saturation=1.18:gamma_r=1.04:gamma_b=0.95',
    'hue=s=0,eq=contrast=1.24:brightness=-0.035',
    'eq=contrast=1.12:saturation=1.32:brightness=0.015,unsharp=5:5:0.6',
];

const TRANSITIONS = ['fade', 'wipeleft', 'circleopen'];
const COLORS = ['#ffffff', '#f8f5ef', '#f5d98b', '#f2c46d'];
// Простые варианты анимации титров
const TEXT_ANIMATIONS = [
    '',
    '\\fscx85\\fscy85\\t(0,550,\\fscx100\\fscy100)',
];

// Читаем шрифт один раз и запоминаем для следующих запросов
function loadFont(name) {
    if (!parsedFonts.has(name)) {
        const buffer = fs.readFileSync(
            path.join(fontsDirectory, FONTS[name].file)
        );
        const data = buffer.buffer.slice(
            buffer.byteOffset,
            buffer.byteOffset + buffer.byteLength
        );

        parsedFonts.set(name, opentype.parse(data));
    }

    return parsedFonts.get(name);
}

// Выбираем два случайных клипа и время старта внутри каждого
function pickClips(faker) {
    return faker.helpers.arrayElements(clipLibrary, 2).map((clip) => ({
        src: clip.src,
        startTime: faker.number.float({
            min: 0,
            max: Math.max(0, clip.duration - 4),
            fractionDigits: 2,
        }),
    }));
}

// Ссылка на заранее подготовленный кадр для галереи
export function previewFrameUrl({seed, recordIndex, language}) {
    const core = generateMovieCore({seed, recordIndex, language});
    const faker = createFaker(
        core.locale.fakerLocale,
        createStreamSeed(`${core.recordKey}:trailer-plan`)
    );
    const clips = pickClips(faker);
    const clip = clips[recordIndex % clips.length];
    const frameIndex = recordIndex % PREVIEW_FRAME_COUNT;

    return `/frames/${clip.src.replace(/\.mp4$/, `.${frameIndex}.jpg`)}`;
}

// Параметры трейлера зависят только от сида, номера записи и языка
export function generateTrailerPlan({seed, recordIndex, language}) {
    const core = generateMovieCore({seed, recordIndex, language});
    const faker = createFaker(
        core.locale.fakerLocale,
        createStreamSeed(`${core.recordKey}:trailer-plan`)
    );

    const clips = pickClips(faker);

    // Выбираем цветокоррекцию и переход
    const visual = {
        filter: faker.helpers.arrayElement(FILTERS),
        transition: faker.helpers.arrayElement(TRANSITIONS),
    };
    const duration =
        clips.length * CLIP_DURATION -
        (clips.length - 1) * TRANSITION_DURATION;

    // Переносим название и слоган средствами библиотеки word-wrap
    const titleLines = wordWrap(core.title.toUpperCase(), {
        width: 24,
        indent: '',
        trim: true,
    }).split('\n');
    const taglineLines = wordWrap(
        faker.helpers.arrayElement(core.locale.trailer.taglines),
        {width: 32, indent: '', trim: true}
    ).split('\n');

    const font = faker.helpers.arrayElement(Object.keys(FONTS));
    const actorName = faker.helpers.arrayElement(core.actors).toUpperCase();
    const textFont = loadFont(font);

    // Измеряем самую широкую строку в каждом блоке
    const titleWidth = Math.max(
        ...titleLines.map((line) => textFont.getAdvanceWidth(line, 1))
    );
    const taglineWidth = Math.max(
        ...taglineLines.map((line) => textFont.getAdvanceWidth(line, 1))
    );
    const castWidth = textFont.getAdvanceWidth(actorName, 1);

    // Шрифт, цвета и размеры для названия, актёров и слогана
    const typography = {
        font,
        titleColor: faker.helpers.arrayElement(COLORS),
        taglineColor: faker.helpers.arrayElement(COLORS),
        titleAnimation: faker.helpers.arrayElement(TEXT_ANIMATIONS),
        castAnimation: faker.helpers.arrayElement(TEXT_ANIMATIONS),
        taglineAnimation: faker.helpers.arrayElement(TEXT_ANIMATIONS),
        titleFontSize: Math.max(
            16,
            Math.min(34, Math.floor(420 / titleWidth))
        ),
        taglineFontSize: Math.max(
            11,
            Math.min(22, Math.floor(400 / taglineWidth))
        ),
        castFontSize: Math.max(
            12,
            Math.min(22, Math.floor(360 / castWidth))
        ),
    };

    // Готовые строки, которые рендерер запишет в титры
    const copy = {
        titleLines,
        taglineLines,
        starringLabel: core.locale.trailer.starring,
        actorName,
    };

    // Выбираем частоту фонового звука
    const audio = {
        root: faker.helpers.arrayElement([98, 110, 123.47, 146.83]),
    };

    return {
        genre: core.genre,
        year: core.year,
        clips,
        visual,
        typography,
        copy,
        audio,
        duration,
        // Время появления и исчезновения каждого титра
        schedule: {
            titleStart: 0.35,
            titleEnd: Math.min(2.8, duration * 0.4),
            castStart: duration * 0.43,
            castEnd: duration * 0.61,
            taglineStart: duration * 0.65,
            taglineEnd: duration - 0.35,
        },
    };
}
