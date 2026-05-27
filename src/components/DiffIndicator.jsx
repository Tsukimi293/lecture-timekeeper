import { useMemo } from 'react';
import { timeStringToDate } from '../utils/excelParser';
import './DiffIndicator.css';

/**
 * 計画との差分を表示するコンポーネント
 *
 * @param {Object} props
 * @param {Object|null} props.activeItem - 現在進行中のスケジュール項目
 * @param {number} props.stopwatchElapsed - ストップウォッチの経過時間（ms）
 */
export default function DiffIndicator({ activeItem, stopwatchElapsed }) {
  const diff = useMemo(() => {
    if (!activeItem) return null;

    const startDate = timeStringToDate(activeItem.start);
    const endDate = timeStringToDate(activeItem.end);
    if (!startDate || !endDate) return null;

    // この項目の予定時間（ミリ秒）
    const plannedDuration = endDate - startDate;
    // 残り時間 = 予定時間 − 経過時間
    const remaining = plannedDuration - stopwatchElapsed;

    return {
      remaining,
      plannedDuration,
      elapsed: stopwatchElapsed,
    };
  }, [activeItem, stopwatchElapsed]);

  if (!diff) {
    return (
      <div className="diff-indicator diff-indicator--idle" id="diff-indicator">
        <span className="diff-label">講義をタップして開始</span>
      </div>
    );
  }

  const isAhead = diff.remaining > 0;
  const absDiff = Math.abs(diff.remaining);
  const diffMin = Math.floor(absDiff / 60000);
  const diffSec = Math.floor((absDiff % 60000) / 1000);

  // 進捗率
  const progress = Math.min(100, (diff.elapsed / diff.plannedDuration) * 100);

  return (
    <div
      className={`diff-indicator ${isAhead ? 'diff-indicator--ahead' : 'diff-indicator--behind'}`}
      id="diff-indicator"
    >
      <div className="diff-main">
        <span className="diff-icon">{isAhead ? '✅' : '⚠️'}</span>
        <span className="diff-value">
          {isAhead ? '−' : '+'}
          {diffMin > 0 && `${diffMin}分`}
          {diffSec}秒
        </span>
        <span className="diff-label">
          {isAhead ? '余裕あり' : '超過'}
        </span>
      </div>
      <div className="diff-progress-bar">
        <div
          className="diff-progress-fill"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
        {progress > 100 && (
          <div
            className="diff-progress-overflow"
            style={{ width: `${Math.min(progress - 100, 100)}%` }}
          />
        )}
      </div>
    </div>
  );
}
