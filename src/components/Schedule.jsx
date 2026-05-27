import { useMemo } from 'react';
import { timeStringToDate } from '../utils/excelParser';
import './Schedule.css';

/**
 * タイムスケジュール表示コンポーネント
 *
 * @param {Object} props
 * @param {Array} props.items - スケジュール項目の配列
 * @param {string|null} props.activeId - 進行中の項目ID
 * @param {Function} props.onItemClick - 項目クリックコールバック
 */
export default function Schedule({ items, activeId, onItemClick }) {
  // 現在時刻に基づくタイムラインポジション
  const now = new Date();

  // 各項目のステータスを計算
  const enrichedItems = useMemo(() => {
    const activeIndex = items.findIndex(item => item.id === activeId);

    return items.map((item, idx) => {
      const startDate = timeStringToDate(item.start);
      const endDate = timeStringToDate(item.end);

      let timeStatus = 'future'; // 時刻ベースのステータス
      if (startDate && endDate) {
        if (now >= endDate) timeStatus = 'past';
        else if (now >= startDate) timeStatus = 'current';
      }

      let status = 'upcoming';
      if (activeId) {
        if (item.id === activeId) {
          status = 'active';
        } else if (activeIndex >= 0 && idx < activeIndex) {
          status = 'completed';
        }
      }

      return { ...item, status, timeStatus };
    });
  }, [items, activeId, now]);

  return (
    <div className="schedule" id="schedule-list" role="list">
      {enrichedItems.map((item, idx) => (
        <button
          key={item.id}
          className={`schedule-item schedule-item--${item.status} schedule-item--time-${item.timeStatus}`}
          onClick={() => onItemClick(item.id)}
          role="listitem"
          aria-current={item.status === 'active' ? 'true' : undefined}
          id={`schedule-item-${idx}`}
          style={{ animationDelay: `${idx * 0.05}s` }}
        >
          {/* ステータスインジケーター */}
          <div className="schedule-item-indicator">
            {item.status === 'completed' && (
              <span className="indicator-done">✓</span>
            )}
            {item.status === 'active' && (
              <span className="indicator-active" />
            )}
            {item.status === 'upcoming' && (
              <span className="indicator-upcoming" />
            )}
            {/* タイムライン線 */}
            {idx < enrichedItems.length - 1 && (
              <span className={`timeline-line ${item.status === 'completed' ? 'timeline-line--done' : ''}`} />
            )}
          </div>

          {/* コンテンツ */}
          <div className="schedule-item-content">
            <div className="schedule-item-time">
              <span className="time-range">
                {item.start} − {item.end}
              </span>
              {item.timeStatus === 'current' && item.status !== 'active' && (
                <span className="time-now-badge">NOW</span>
              )}
            </div>
            <div className="schedule-item-title">{item.content}</div>
            {item.note && (
              <div className="schedule-item-note">{item.note}</div>
            )}
          </div>

          {/* 所要時間 */}
          <div className="schedule-item-duration">
            {(() => {
              const s = timeStringToDate(item.start);
              const e = timeStringToDate(item.end);
              if (!s || !e) return '';
              const mins = Math.round((e - s) / 60000);
              return `${mins}分`;
            })()}
          </div>
        </button>
      ))}
    </div>
  );
}
