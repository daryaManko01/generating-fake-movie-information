import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import ffmpeg from 'ffmpeg-static';

import {
    CLIP_DURATION,
    FPS,
    FONTS,
    HEIGHT,
    TRANSITION_DURATION,
    WIDTH,
    generateTrailerPlan,
} from './trailerGenerator.js';

const execFileAsync = promisify(execFile);
// Папка server: от неё ищем шрифты и видео
const serverDirectory = path.resolve(import.meta.dirname, '..');
const fontsDirectory = path.join(serverDirectory, 'assets', 'fonts');
const clipsDirectory = path.join(serverDirectory, 'videos');

// Запускаем ffmpeg с общими флагами
function runFfmpeg(args) {
    return execFileAsync(
        ffmpeg,
        ['-hide_banner', '-loglevel', 'error', ...args],
        { maxBuffer: 10 * 1024 * 1024 }
    );
}

// Экранируем путь, чтобы ffmpeg правильно его прочитал
function quotedPath(filePath) {
    return `'${filePath
        .replace(/\\/g, '/')
        .replace(/:/g, '\\:')
        .replace(/'/g, "\\'")}'`;
}

// Переводим время в строку с тремя знаками после запятой
function tempo(value) {
    return Number(value).toFixed(3);
}

// Время в формате ASS: часы:минуты:секунды
function assTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const rest = (seconds % 60).toFixed(2).padStart(5, '0');

    return `0:${String(minutes).padStart(2, '0')}:${rest}`;
}

// ASS хранит цвет в порядке BGR
function assColor(hex) {
    const [red, green, blue] = hex.slice(1).match(/.{2}/g);

    return `${blue}${green}${red}`.toUpperCase();
}

// Строка титров с плавным появлением и исчезновением
function subtitleLine({
    start = 0,
    end = 10,
    y,
    fontSize,
    color,
    animation,
    fadeIn = 0,
    fadeOut = 0,
    text,
}) {
    const tags = [
        '\\an5',
        `\\pos(${WIDTH / 2},${y})`,
        `\\fs${fontSize}`,
        `\\c&H${assColor(color)}&`,
    ];

    if (fadeIn || fadeOut) {
        tags.push(
            `\\fad(${Math.round(fadeIn * 1000)},${Math.round(fadeOut * 1000)})`
        );
    }

    if (animation) {
        tags.push(animation);
    }

    return (
        `Dialogue: 0,${assTime(start)},${assTime(end)},Default,,0,0,0,,` +
        `{${tags.join('')}}${text}`
    );
}

// Создаём ASS-файл с титрами для трейлера или постера
function writeSubtitles(plan, outputFile, forPoster = false) {
    const { copy, typography, schedule } = plan;
    const font = FONTS[typography.font].family;
    const title = copy.titleLines.join('\\N');
    const tagline = copy.taglineLines.join('\\N');
    const cast = `{\\fsp5}${copy.starringLabel}{\\fsp0}\\N${copy.actorName}`;
    const genre = `{\\fsp4}${plan.genre.toUpperCase()} · ${plan.year}`;

    const layers = forPoster
        ? [
              {
                  y: 0.115,
                  fontSize: 21,
                  color: '#f8f5ef',
                  text: genre,
              },
              {
                  y: 0.44,
                  fontSize: typography.titleFontSize,
                  color: typography.titleColor,
                  text: title,
              },
              {
                  y: 0.8,
                  fontSize: typography.taglineFontSize,
                  color: typography.taglineColor,
                  text: tagline,
              },
          ]
        : [
              {
                  y: 0.34,
                  fontSize: typography.titleFontSize,
                  color: typography.titleColor,
                  start: schedule.titleStart,
                  end: schedule.titleEnd,
                  fadeIn: 0.32,
                  fadeOut: 0.28,
                  animation: typography.titleAnimation,
                  text: title,
              },
              {
                  y: 0.5,
                  fontSize: typography.castFontSize,
                  color: '#ffffff',
                  start: schedule.castStart,
                  end: schedule.castEnd,
                  fadeIn: 0.25,
                  fadeOut: 0.22,
                  animation: typography.castAnimation,
                  text: cast,
              },
              {
                  y: 0.8,
                  fontSize: typography.taglineFontSize,
                  color: typography.taglineColor,
                  start: schedule.taglineStart,
                  end: schedule.taglineEnd,
                  fadeIn: 0.3,
                  fadeOut: 0.3,
                  animation: typography.taglineAnimation,
                  text: tagline,
              },
          ];

    const events = layers.map(({ y, ...layer }) =>
        subtitleLine({ ...layer, y: HEIGHT * y })
    );

    const content = [
        '[Script Info]',
        'ScriptType: v4.00+',
        `PlayResX: ${WIDTH}`,
        `PlayResY: ${HEIGHT}`,
        '',
        '[V4+ Styles]',
        'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
        `Style: Default,${font},48,&H00FFFFFF,&H000000FF,&H00000000,&H80000000,0,0,0,0,100,100,0,0,1,2,2,5,20,20,20,1`,
        '',
        '[Events]',
        'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text',
        ...events,
        '',
    ].join('\n');

    fs.writeFileSync(outputFile, content);
}

// Подключаем ASS-титры и папку со шрифтами
function assFilter(file) {
    return (
        `ass=filename=${quotedPath(file)}:` +
        `fontsdir=${quotedPath(fontsDirectory)}`
    );
}

// Собираем фильтр: клипы, переходы, затемнение и титры
function buildVideoFilter(plan, subtitleFile) {
    const filters = [];

    // Подгоняем каждый клип под вертикальный размер
    plan.clips.forEach((_, index) => {
        filters.push(
            `[${index}:v]` +
                `scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase,` +
                `crop=${WIDTH}:${HEIGHT},` +
                `fps=${FPS},setsar=1,` +
                `${plan.visual.filter},` +
                'tpad=stop_mode=clone:stop_duration=3,' +
                `trim=duration=${CLIP_DURATION},` +
                'setpts=PTS-STARTPTS,' +
                // Возвращаем частоту кадров после trim и setpts для xfade
                `fps=${FPS}` +
                `[v${index}]`
        );
    });

    // Соединяем клипы переходами
    let current = 'v0';

    for (let index = 1; index < plan.clips.length; index += 1) {
        const label = `joined${index}`;
        const offset =
            index * (CLIP_DURATION - TRANSITION_DURATION);

        filters.push(
            `[${current}][v${index}]` +
                `xfade=transition=${plan.visual.transition}:` +
                `duration=${TRANSITION_DURATION}:offset=${offset}` +
                `[${label}]`
        );
        current = label;
    }

    // Накладываем титры
    filters.push(`[${current}]${assFilter(subtitleFile)}[out]`);

    return filters.join(';');
}

// Рендерим вертикальный трейлер во временную папку
async function createTrailer(plan, outputFile) {
    const subtitleFile = path.join(path.dirname(outputFile), 'trailer.ass');
    writeSubtitles(plan, subtitleFile);

    // Для каждого клипа указываем время старта
    const inputs = plan.clips.flatMap((clip) => [
        '-threads',
        '1',
        '-ss',
        clip.startTime.toFixed(2),
        '-i',
        path.join(clipsDirectory, clip.src),
    ]);

    // Добавляем звук и плавно его включаем и выключаем
    const audioInput = [
        '-f',
        'lavfi',
        '-i',
        `sine=frequency=${plan.audio.root}:` +
            `sample_rate=44100:duration=${tempo(plan.duration)}`,
    ];
    const audioFilter =
        `[${plan.clips.length}:a]` +
        `afade=t=in:st=0:d=0.8,` +
        `afade=t=out:st=${tempo(plan.duration - 1)}:d=1[aout]`;
    const filter = [
        buildVideoFilter(plan, subtitleFile),
        audioFilter,
    ].join(';');

    // Собираем MP4: видео, звук, кодеки и параметры сжатия
    await runFfmpeg([
        '-filter_threads',
        '1',
        '-filter_complex_threads',
        '1',
        ...inputs,
        ...audioInput,
        '-filter_complex',
        filter,
        '-map',
        '[out]',
        '-map',
        '[aout]',
        '-threads',
        '1',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-tune',
        'zerolatency',
        '-crf',
        '24',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '96k',
        '-shortest',
        '-map_metadata',
        '-1',
        '-movflags',
        '+faststart',
        '-y',
        outputFile,
    ]);
}

export async function renderTrailer(
    { seed, recordIndex, language },
    outputFile
) {
    const plan = generateTrailerPlan({ seed, recordIndex, language });

    await createTrailer(plan, outputFile);
}

// Кадр для превью строится по тому же плану, что и трейлер
async function createPoster(plan, outputFile) {
    const subtitleFile = path.join(path.dirname(outputFile), 'poster.ass');
    writeSubtitles(plan, subtitleFile, true);

    const firstClip = plan.clips[0];
    const filter = [
        `scale=${WIDTH}:${HEIGHT}:force_original_aspect_ratio=increase`,
        `crop=${WIDTH}:${HEIGHT}`,
        plan.visual.filter,
        assFilter(subtitleFile),
    ].join(',');

    // Берём один кадр и сохраняем его как JPEG
    await runFfmpeg([
        '-ss',
        (firstClip.startTime + 0.8).toFixed(2),
        '-i',
        path.join(clipsDirectory, firstClip.src),
        '-frames:v',
        '1',
        '-vf',
        filter,
        '-q:v',
        '2',
        '-y',
        outputFile,
    ]);
}

export async function renderPoster(
    { seed, recordIndex, language },
    outputFile
) {
    const plan = generateTrailerPlan({ seed, recordIndex, language });

    await createPoster(plan, outputFile);
}
