import './LectureTabs.css';

/**
 * 講義タブ切り替えコンポーネント
 *
 * @param {Object} props
 * @param {Array<{name: string}>} props.lectures - 講義一覧
 * @param {number} props.activeIndex - 選択中のタブindex
 * @param {Function} props.onChange - タブ変更コールバック
 */
export default function LectureTabs({ lectures, activeIndex, onChange }) {
  if (lectures.length <= 1) return null;

  return (
    <div className="tabs-container" id="lecture-tabs" role="tablist">
      <div className="tabs-scroll">
        {lectures.map((lecture, idx) => (
          <button
            key={lecture.name}
            className={`tab-item ${idx === activeIndex ? 'tab-item--active' : ''}`}
            onClick={() => onChange(idx)}
            role="tab"
            aria-selected={idx === activeIndex}
            id={`tab-${idx}`}
          >
            {lecture.name}
          </button>
        ))}
      </div>
    </div>
  );
}
