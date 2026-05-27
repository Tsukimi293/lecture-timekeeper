import './Stopwatch.css';

/**
 * ストップウォッチコンポーネント
 *
 * @param {Object} props
 * @param {number} props.elapsed - 経過時間（ms）
 * @param {boolean} props.isRunning - 計測中かどうか
 * @param {Function} props.onReset - リセットコールバック
 */
export default function Stopwatch({ elapsed, isRunning, onReset }) {
  const totalSec = Math.floor(elapsed / 1000);
  const hours = Math.floor(totalSec / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  const formatted = hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
    : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className={`stopwatch ${isRunning ? 'stopwatch--running' : ''}`} id="stopwatch">
      <div className="stopwatch-inner">
        <span className="stopwatch-icon">
          {isRunning ? '▶' : '⏸'}
        </span>
        <span className="stopwatch-time">{formatted}</span>
        {elapsed > 0 && (
          <button
            className="stopwatch-reset"
            onClick={(e) => { e.stopPropagation(); onReset(); }}
            aria-label="ストップウォッチをリセット"
            id="stopwatch-reset-btn"
          >
            ↺
          </button>
        )}
      </div>
    </div>
  );
}
