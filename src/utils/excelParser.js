/**
 * excelParser.js — Excelファイルからタイムテーブルをパースする
 *
 * 期待するExcel構成:
 *   - シート名 = 講義名
 *   - 各シートの列: 開始時刻 | 終了時刻 | 内容 | 備考（任意）
 *   - 1行目はヘッダー行
 *   - 時刻は HH:MM 形式 または Excelシリアル値
 */
import * as XLSX from 'xlsx';

/**
 * Excelのシリアル値（0.0〜1.0）を "HH:MM" 文字列に変換
 */
function serialToTimeString(serial) {
  if (typeof serial === 'string') return serial;
  // Excelのシリアル値は1日を1.0とする小数
  const totalMinutes = Math.round(serial * 24 * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

/**
 * 時刻文字列 "HH:MM" を今日の日付のDateオブジェクトに変換
 */
export function timeStringToDate(timeStr) {
  if (!timeStr) return null;
  const str = String(timeStr).trim();
  const match = str.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setHours(parseInt(match[1], 10));
  d.setMinutes(parseInt(match[2], 10));
  d.setSeconds(0);
  d.setMilliseconds(0);
  return d;
}

/**
 * ヘッダー行から列のインデックスを推定する
 * 柔軟に対応するため、キーワードマッチで判定
 */
function detectColumns(headerRow) {
  const mapping = { start: -1, end: -1, content: -1, note: -1 };
  
  headerRow.forEach((cell, idx) => {
    const val = String(cell || '').toLowerCase().trim();
    if (val.includes('開始') || val.includes('start') || val === 'from') {
      mapping.start = idx;
    } else if (val.includes('終了') || val.includes('end') || val === 'to') {
      mapping.end = idx;
    } else if (val.includes('内容') || val.includes('content') || val.includes('項目') || val.includes('タイトル') || val.includes('title') || val.includes('agenda') || val.includes('topic')) {
      mapping.content = idx;
    } else if (val.includes('備考') || val.includes('note') || val.includes('メモ') || val.includes('memo')) {
      mapping.note = idx;
    }
  });

  // ヘッダーが検出できない場合はデフォルトの列順を使用
  if (mapping.start === -1) mapping.start = 0;
  if (mapping.end === -1) mapping.end = 1;
  if (mapping.content === -1) mapping.content = 2;
  if (mapping.note === -1) mapping.note = 3;

  return mapping;
}

/**
 * Excelファイル（ArrayBuffer）をパースして講義データに変換
 *
 * @param {ArrayBuffer} buffer - Excelファイルのバイナリデータ
 * @returns {Array<{name: string, items: Array<{id, start, end, content, note}>}>}
 */
export function parseExcel(buffer) {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const lectures = [];

  for (const sheetName of workbook.SheetNames) {
    const worksheet = workbook.Sheets[sheetName];
    // ヘッダー付きで全行取得
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

    if (rows.length < 2) continue; // ヘッダー + 最低1データ行

    const columns = detectColumns(rows[0]);
    const items = [];

    for (let i = 1; i < rows.length; i++) {
      const row = rows[i];
      const startRaw = row[columns.start];
      const endRaw = row[columns.end];
      const content = row[columns.content];

      // 空行スキップ
      if (!startRaw && !content) continue;

      const startTime = serialToTimeString(startRaw);
      const endTime = serialToTimeString(endRaw);

      items.push({
        id: `${sheetName}-${i}`,
        start: startTime,
        end: endTime,
        content: String(content || '').trim(),
        note: columns.note >= 0 ? String(row[columns.note] || '').trim() : '',
      });
    }

    if (items.length > 0) {
      lectures.push({
        name: sheetName,
        items,
      });
    }
  }

  return lectures;
}

/**
 * デモ用のサンプルデータ
 */
export function getSampleData() {
  return [
    {
      name: '午前の部',
      items: [
        { id: 'am-1', start: '09:00', end: '09:15', content: '開会挨拶・オリエンテーション', note: '' },
        { id: 'am-2', start: '09:15', end: '09:45', content: '第1章: 基本概念の説明', note: '資料p.1-15' },
        { id: 'am-3', start: '09:45', end: '10:15', content: '第2章: 実践演習①', note: 'ハンズオン' },
        { id: 'am-4', start: '10:15', end: '10:30', content: '☕ 休憩', note: '' },
        { id: 'am-5', start: '10:30', end: '11:00', content: '第3章: 応用テクニック', note: '資料p.16-30' },
        { id: 'am-6', start: '11:00', end: '11:30', content: '第4章: 実践演習②', note: 'ペアワーク' },
        { id: 'am-7', start: '11:30', end: '11:50', content: '質疑応答', note: '' },
        { id: 'am-8', start: '11:50', end: '12:00', content: '午前の部まとめ', note: '' },
      ],
    },
    {
      name: '午後の部',
      items: [
        { id: 'pm-1', start: '13:00', end: '13:10', content: '午後の部開始・振り返り', note: '' },
        { id: 'pm-2', start: '13:10', end: '13:50', content: '第5章: 発展的な内容', note: '資料p.31-50' },
        { id: 'pm-3', start: '13:50', end: '14:30', content: '第6章: グループ演習', note: '4人1組' },
        { id: 'pm-4', start: '14:30', end: '14:45', content: '☕ 休憩', note: '' },
        { id: 'pm-5', start: '14:45', end: '15:30', content: '第7章: 総合演習', note: '個人ワーク' },
        { id: 'pm-6', start: '15:30', end: '15:50', content: '成果発表', note: '各グループ5分' },
        { id: 'pm-7', start: '15:50', end: '16:00', content: '閉会挨拶・アンケート', note: '' },
      ],
    },
  ];
}
