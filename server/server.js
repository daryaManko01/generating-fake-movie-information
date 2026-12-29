import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import localeData from "../locales.json" with { type: "json" };
import { generateMoviesPage } from "./generators/movieGenerator.js";
import { previewFrameUrl } from "./generators/trailerGenerator.js";
import {
    renderPoster,
    renderTrailer,
} from "./generators/trailerRenderer.js";

// Папка с собранным фронтендом
const distDirectory = path.resolve(import.meta.dirname, "..", "dist");
const port = Number(process.env.PORT) || 3000;
const defaultLocale = "en-US";

const app = express();

function average(value, fallback) {
    const parsed = Number(value);

    // Если это число, ограничиваем его от 0 до 10
    return Number.isFinite(parsed)
        ? Math.min(10, Math.max(0, parsed))
        : fallback;
}

// Приводим параметры страницы фильмов к нужному виду
function movieParams(query) {
    return {
        seed: query.seed,
        page: Math.max(1, Number.parseInt(query.page, 10) || 1),
        language: localeData[query.language]
            ? query.language
            : defaultLocale,
        // Средние значения лайков и ревью
        averageLikes: average(query.likes, 5),
        averageReviews: average(query.reviews, 2),
    };
}

// Параметры для генерации трейлера или постера
function mediaParams(query) {
    return {
        seed: query.seed,
        recordIndex: Math.max(0, Number.parseInt(query.record, 10) || 0),
        language: localeData[query.language]
            ? query.language
            : defaultLocale,
    };
}

// Запускаем генерацию по одному файлу, чтобы ffmpeg не перегружал память
let renderQueue = Promise.resolve();

function queueRender(task) {
    const result = renderQueue.then(task, task);
    renderQueue = result.catch(() => {});

    return result;
}

// Рендерим файл во временную папку и удаляем её после отправки
async function sendMedia(res, params, render, fileName, errorMessage) {
    // Создаём временную папку для файла
    const directory = fs.mkdtempSync(
        path.join(os.tmpdir(), "movie-store-")
    );
    const filePath = path.join(directory, fileName);

    try {
        // Рендерим постер или трейлер
        await queueRender(() => render(params, filePath));

        // Отправляем файл и удаляем папку после отправки
        res.sendFile(filePath, () => {
            fs.rmSync(directory, { recursive: true, force: true });
        });
    } catch (error) {
        // При ошибке тоже удаляем временные файлы
        fs.rmSync(directory, { recursive: true, force: true });
        console.error(errorMessage, error);
        res.status(500).json({ message: errorMessage });
    }
}

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/movies", (req, res) => {
    const params = movieParams(req.query);
    const page = generateMoviesPage(params);

    page.movies = page.movies.map((movie) => ({
        ...movie,
        frameUrl: previewFrameUrl({
            seed: params.seed,
            recordIndex: movie.sequenceIndex - 1,
            language: params.language,
        }),
    }));

    res.json(page);
});

// Трейлер генерируется по клику пользователя
app.get("/api/media/trailer", async (req, res) => {
    await sendMedia(
        res,
        mediaParams(req.query),
        renderTrailer,
        "trailer.mp4",
        "Не удалось подготовить трейлер"
    );
});

// Кадр для превью также создаётся при первом обращении
app.get("/api/media/poster", async (req, res) => {
    await sendMedia(
        res,
        mediaParams(req.query),
        renderPoster,
        "poster.jpg",
        "Не удалось подготовить кадр"
    );
});

// В production Express отдаёт собранный frontend
if (fs.existsSync(path.join(distDirectory, "index.html"))) {
    app.use(express.static(distDirectory));
    app.use((req, res, next) => {
        // Для остальных GET-запросов отдаём index.html
        if (req.method !== "GET") {
            next();
            return;
        }

        res.sendFile(path.join(distDirectory, "index.html"));
    });
}


app.listen(port, () => {
    console.log(`Сервер запущен: http://localhost:${port}`);
});
