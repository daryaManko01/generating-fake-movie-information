import Alert from 'react-bootstrap/Alert';
import Button from 'react-bootstrap/Button';

// Сообщение об ошибке с кнопкой повтора
function LoadError({ ui, onRetry }) {
    return (
        <Alert
            variant="danger"
            className="m-4 d-flex flex-wrap align-items-center gap-3"
        >
            <span>{ui.loadError}</span>
            <Button size="sm" variant="outline-danger" onClick={onRetry}>
                {ui.retry}
            </Button>
        </Alert>
    );
}

export default LoadError;
