import { useState, useEffect, useCallback, useRef } from 'react';
import FileUploader from './components/FileUploader';
import CurrentTime from './components/CurrentTime';
import DiffIndicator from './components/DiffIndicator';
import LectureTabs from './components/LectureTabs';
import Schedule from './components/Schedule';
import Stopwatch from './components/Stopwatch';
import './App.css';

export default function App() {
  // 講義データ（Excelからパース後）
  const [lectures, setLectures] = useState(null);
  // 選択中のタブ（講義）インデックス
  const [activeTab, setActiveTab] = useState(0);
  // 進行中のスケジュール項目ID（講義ごとに管理）
  const [activeItems, setActiveItems] = useState({});
  // ストップウォッチ
  const [swStartTime, setSwStartTime] = useState(null);
  const [swElapsed, setSwElapsed] = useState(0);
  const [swIsRunning, setSwIsRunning] = useState(false);
  const intervalRef = useRef(null);

  // 現在の講義
  const currentLecture = lectures?.[activeTab];
  const currentActiveId = currentLecture ? activeItems[currentLecture.name] : null;
  const currentActiveItem = currentLecture?.items.find(i => i.id === currentActiveId) || null;

  // ストップウォッチの更新ループ
  useEffect(() => {
    if (swIsRunning && swStartTime) {
      intervalRef.current = setInterval(() => {
        setSwElapsed(Date.now() - swStartTime);
      }, 100); // 100msごとに更新
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [swIsRunning, swStartTime]);

  // スケジュール項目クリック
  const handleItemClick = useCallback((itemId) => {
    if (!currentLecture) return;

    setActiveItems(prev => {
      const current = prev[currentLecture.name];
      // 同じ項目をクリックしたらトグルOFF
      if (current === itemId) {
        // ストップウォッチ停止
        setSwIsRunning(false);
        return { ...prev, [currentLecture.name]: null };
      }
      // 新しい項目を進行中に設定 → ストップウォッチ開始
      setSwStartTime(Date.now());
      setSwElapsed(0);
      setSwIsRunning(true);
      return { ...prev, [currentLecture.name]: itemId };
    });
  }, [currentLecture]);

  // ストップウォッチリセット
  const handleStopwatchReset = useCallback(() => {
    setSwIsRunning(false);
    setSwElapsed(0);
    setSwStartTime(null);
    if (currentLecture) {
      setActiveItems(prev => ({ ...prev, [currentLecture.name]: null }));
    }
  }, [currentLecture]);

  // データ読み込み完了
  const handleDataLoaded = useCallback((data) => {
    setLectures(data);
    setActiveTab(0);
    setActiveItems({});
    setSwIsRunning(false);
    setSwElapsed(0);
    setSwStartTime(null);
  }, []);

  // データ未読み込み → アップロード画面
  if (!lectures) {
    return <FileUploader onDataLoaded={handleDataLoaded} />;
  }

  return (
    <div className="app">
      {/* ── 固定ヘッダー ── */}
      <header className="app-header glass" id="app-header">
        <CurrentTime />
        <DiffIndicator
          activeItem={currentActiveItem}
          stopwatchElapsed={swElapsed}
        />
        <Stopwatch
          elapsed={swElapsed}
          isRunning={swIsRunning}
          onReset={handleStopwatchReset}
        />
      </header>

      {/* ── タブ ── */}
      <div className="app-tabs">
        <LectureTabs
          lectures={lectures}
          activeIndex={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* ── スケジュール ── */}
      <main className="app-main" id="app-main">
        {currentLecture && (
          <Schedule
            items={currentLecture.items}
            activeId={currentActiveId}
            onItemClick={handleItemClick}
          />
        )}
      </main>

      {/* ── フッター ── */}
      <footer className="app-footer">
        <button
          className="reset-btn"
          onClick={() => {
            setLectures(null);
            setActiveItems({});
            handleStopwatchReset();
          }}
          id="reset-button"
        >
          📂 別のファイルを読み込む
        </button>
      </footer>
    </div>
  );
}
