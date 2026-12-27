import { useState } from 'react';
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';

const LANGUAGES = [
    { code: 'en-US', label: 'English (US)' },
    { code: 'ru-RU', label: 'Русский' },
    { code: 'de-DE', label: 'Deutsch' },
];

function ToolBar({ onFiltersChange, viewMode, onViewModeChange }) {
    const [filters, setFilters] = useState({
        language: 'en-US',
        seed: '58933423',
        likes: 5,
        review: 1,
    });

    const updateFilter = (name, value) => {
        const updatedFilters = { ...filters, [name]: value };

        setFilters(updatedFilters);
        onFiltersChange(updatedFilters);
    };

    const generateRandomSeed = () => {
        const seed = String(Math.floor(10000000 + Math.random() * 90000000));
        updateFilter('seed', seed);
    };

    return (
        <div className="d-flex flex-wrap align-items-end gap-3 w-100 p-3 border-bottom bg-light">
            <Form.Group className="flex-grow-1">
                <Form.Label>Language</Form.Label>
                <Form.Select
                    value={filters.language}
                    onChange={(e) => updateFilter('language', e.target.value)}
                >
                    {LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                            {lang.label}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>

            <Form.Group className="flex-grow-1">
                <Form.Label>Seed</Form.Label>
                <div className="input-group">
                    <Form.Control
                        value={filters.seed}
                        onChange={(e) => updateFilter('seed', e.target.value)}
                    />
                    <Button variant="outline-secondary" onClick={generateRandomSeed}>
                        <i className="bi bi-shuffle" />
                    </Button>
                </div>
            </Form.Group>

            <Form.Group className="flex-grow-1">
                <Form.Label className="d-flex justify-content-between">
                    Likes
                    <span>{filters.likes}</span>
                </Form.Label>
                <Form.Range
                    min={0}
                    max={10}
                    step={0.1}
                    value={filters.likes}
                    onChange={(e) => updateFilter('likes', Number(e.target.value))}
                />
            </Form.Group>

            <Form.Group className="flex-grow-1">
                <div className="d-flex justify-content-between">
                    <Form.Label>Review</Form.Label>
                    <span>{filters.review.toFixed(1)}</span>
                </div>
                <Form.Range
                    min={0}
                    max={5}
                    step={0.1}
                    value={filters.review}
                    onChange={(e) => updateFilter('review', Number(e.target.value))}
                />
            </Form.Group>

            <div className="btn-group">
                <Button
                    variant={viewMode === 'table' ? 'primary' : 'outline-primary'}
                    onClick={() => onViewModeChange('table')}
                    aria-label="Table view"
                    title="Table view"
                >
                    <i className="bi bi-table" />
                </Button>

                <Button
                    variant={viewMode === 'gallery' ? 'primary' : 'outline-primary'}
                    onClick={() => onViewModeChange('gallery')}
                    aria-label="Gallery view"
                    title="Gallery view"
                >
                    <i className="bi bi-images" />
                </Button>
            </div>
        </div>
    );
}

export default ToolBar;
