import { useState, useCallback } from 'react';
import { parseExcel, getSampleData } from '../utils/excelParser';
import './FileUploader.css';

export default function FileUploader({ onDataLoaded }) {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const processFile = useCallback(async (file) => {
    setError(null);
    setIsLoading(true);
    try {
      const buffer = await file.arrayBuffer();
      const lectures = parseExcel(buffer);
      if (lectures.length === 0) {
        setError('タイムテーブルのデータが見つかりませんでした。\nExcelの形式を確認してください。');
        setIsLoading(false);
        return;
      }
      onDataLoaded(lectures);
    } catch (e) {
      console.error(e);
      setError('ファイルの読み込みに失敗しました。\n対応形式: .xlsx, .xls');
      setIsLoading(false);
    }
  }, [onDataLoaded]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleDemo = useCallback(() => {
    onDataLoaded(getSampleData());
  }, [onDataLoaded]);

  return (
    <div className="uploader-container">
      <div className="uploader-content">
        {/* ロゴ領域 */}
        <div className="uploader-logo">
          <div className="uploader-logo-icon">⏱</div>
          <h1 className="uploader-title">Lecture Timekeeper</h1>
          <p className="uploader-subtitle">講義タイムテーブル管理</p>
        </div>

        {/* ドロップゾーン */}
        <div
          className={`drop-zone ${isDragging ? 'drop-zone--active' : ''} ${isLoading ? 'drop-zone--loading' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          id="file-drop-zone"
        >
          {isLoading ? (
            <div className="drop-zone-loading">
              <div className="spinner" />
              <span>読み込み中...</span>
            </div>
          ) : (
            <>
              <div className="drop-zone-icon">📄</div>
              <p className="drop-zone-text">
                Excelファイルをドロップ
              </p>
              <p className="drop-zone-hint">または</p>
              <label className="file-select-btn" htmlFor="file-input">
                ファイルを選択
                <input
                  type="file"
                  id="file-input"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  hidden
                />
              </label>
              <p className="drop-zone-format">.xlsx / .xls</p>
            </>
          )}
        </div>

        {error && (
          <div className="uploader-error" role="alert">
            {error}
          </div>
        )}

        {/* デモボタン */}
        <button
          className="demo-btn"
          onClick={handleDemo}
          id="demo-button"
        >
          🎮 サンプルデータで試す
        </button>

        {/* フォーマット説明 */}
        <details className="format-help">
          <summary>📋 Excelフォーマットについて</summary>
          <div className="format-help-content">
            <p><strong>シート名</strong> → 講義名として使用</p>
            <p><strong>列構成</strong> （1行目はヘッダー）:</p>
            <table className="format-table">
              <thead>
                <tr>
                  <th>開始時刻</th>
                  <th>終了時刻</th>
                  <th>内容</th>
                  <th>備考</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>09:00</td>
                  <td>09:15</td>
                  <td>開会挨拶</td>
                  <td>−</td>
                </tr>
                <tr>
                  <td>09:15</td>
                  <td>09:45</td>
                  <td>第1章</td>
                  <td>資料p.1</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}
