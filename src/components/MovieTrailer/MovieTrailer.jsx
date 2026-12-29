import { useEffect, useState } from "react";
import Spinner from "react-bootstrap/Spinner";

import "./MovieTrailer.css";

function MovieTrailer({ title, genre, year, posterUrl, trailerUrl, ui }) {
    const [loading, setLoading] = useState(false);
    const [posterLoaded, setPosterLoaded] = useState(false);
    const [videoUrl, setVideoUrl] = useState("");

    // Освобождаем ссылку на видео при размонтировании
    useEffect(
        () => () => {
            if (videoUrl) {
                URL.revokeObjectURL(videoUrl);
            }
        },
        [videoUrl]
    );

    // Трейлер запрашивается только после клика по кнопке Play
    async function loadTrailer() {
        if (loading) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(trailerUrl);

            if (!response.ok) {
                throw new Error("Trailer request failed");
            }

            const blob = await response.blob();

            setVideoUrl(URL.createObjectURL(blob));
        } catch (error) {
            console.error("Trailer loading error:", error);
        } finally {
            setLoading(false);
        }
    }

    if (videoUrl) {
        return (
            <div className="trailer-player">
                <video
                    src={videoUrl}
                    poster={posterUrl}
                    controls
                    autoPlay
                    playsInline
                />
            </div>
        );
    }

    return (
        <div className="trailer-player">
            <button
                type="button"
                className="trailer-preview"
                onClick={loadTrailer}
                aria-label={ui.watchTrailer}
                disabled={loading}
            >
                <span className="trailer-placeholder" aria-hidden="true" />

                {posterUrl && (
                    <img
                        src={posterUrl}
                        alt={ui.posterAlt.replace("{title}", title)}
                        className={
                            posterLoaded
                                ? "trailer-poster trailer-poster-loaded"
                                : "trailer-poster"
                        }
                        loading="lazy"
                        onLoad={() => setPosterLoaded(true)}
                    />
                )}

                <span className="trailer-title" aria-hidden="true">
                    {title}
                </span>

                <span className="trailer-meta" aria-hidden="true">
                    {genre} · {year}
                </span>

                {loading && <Spinner animation="border" />}
            </button>
        </div>
    );
}

export default MovieTrailer;
