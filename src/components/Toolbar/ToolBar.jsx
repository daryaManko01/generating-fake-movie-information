import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

// Формируем случайный 48-битный сид
function randomSeed() {
    const bytes = new Uint8Array(6);
    window.crypto.getRandomValues(bytes);

    return [...bytes]
        .reduce((value, byte) => value * 256 + byte, 0)
        .toString();
}

// Один и тот же слайдер для лайков и ревью
function MovieSlider({ label, value, onChange }) {
    return (
        <Form.Group className="toolbar-slider">
            <Form.Label className="d-flex justify-content-between">
                <span>{label}</span>
                <strong>{Number(value).toFixed(1)}</strong>
            </Form.Label>
            <Form.Range
                min={0}
                max={10}
                step={0.1}
                value={value}
                aria-label={label}
                onChange={(event) => onChange(Number(event.target.value))}
            />
        </Form.Group>
    );
}

function ToolBar({
                     filters,
                     locales,
                     locale,
                     onChange,
                     viewMode,
                     onViewModeChange,
                 }) {
    const {ui} = locale;
    // Меняем только выбранный параметр, остальные значения сохраняем
    const update = (field, value) =>
        onChange({...filters, [field]: value});

    return (
        <div className="movie-toolbar p-3 border-bottom bg-light">
            <Form.Group className="toolbar-language">
                <Form.Label>{ui.language}</Form.Label>
                <Form.Select
                    value={filters.language}
                    onChange={(event) =>
                        update('language', event.target.value)
                    }
                >
                    {locales.map((item) => (
                        <option key={item.code} value={item.code}>
                            {item.label}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>

            <Form.Group className="toolbar-seed">
                <Form.Label>
                    {ui.seed}
                    <span className="text-muted small ms-2">
                        {ui.seedHint}
                    </span>
                </Form.Label>
                <div className="input-group">
                    <Form.Control
                        value={filters.seed}
                        aria-label={ui.seed}
                        onChange={(event) =>
                            update('seed', event.target.value)
                        }
                    />
                    <Button
                        variant="outline-secondary"
                        onClick={() => update('seed', randomSeed())}
                        aria-label={ui.randomSeed}
                        title={ui.randomSeed}
                    >
                        <i className="bi bi-shuffle"/>
                    </Button>
                </div>
            </Form.Group>

            <MovieSlider
                label={ui.likes}
                value={filters.likes}
                onChange={(value) => update('likes', value)}
            />
            <MovieSlider
                label={ui.reviews}
                value={filters.reviews}
                onChange={(value) => update('reviews', value)}
            />

            <div className="btn-group toolbar-views">
                <Button
                    variant={viewMode === 'table' ? 'primary' : 'outline-primary'}
                    onClick={() => onViewModeChange('table')}
                    aria-label={ui.tableView}
                    title={ui.tableView}
                >
                    <i className="bi bi-table"/>
                </Button>
                <Button
                    variant={
                        viewMode === 'gallery' ? 'primary' : 'outline-primary'
                    }
                    onClick={() => onViewModeChange('gallery')}
                    aria-label={ui.galleryView}
                    title={ui.galleryView}
                >
                    <i className="bi bi-images"/>
                </Button>
            </div>
        </div>
    );
}

export default ToolBar;
