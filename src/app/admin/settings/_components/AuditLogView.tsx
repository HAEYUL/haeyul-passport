'use client';

import { useState, useEffect, useCallback } from 'react';
import { getAuditLogs, type AuditLogItem } from '@/app/admin/actions';
import { AUDIT_ACTION_LABELS as ACTION_LABELS } from '@/lib/constants';

function formatDateTimeKR(iso: string): string {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * 방문취소·할인권복구·고객삭제·회원탈퇴·QR재발행·SMS발송 등
 * 지금까지 DB에만 쌓이고 있던 활동 이력을 관리자가 화면에서 볼 수 있게 합니다.
 */
export default function AuditLogView() {
  const [logs, setLogs] = useState<AuditLogItem[] | null>(null);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [action, setAction] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchLogs = useCallback(async () => {
    setLogs(null);
    const result = await getAuditLogs({
      query: query.trim() || undefined,
      action: action || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
    });
    if (result.success && result.data) {
      setLogs(result.data);
      setError('');
    } else if (!result.success) {
      setError(result.error || '활동 이력을 불러올 수 없습니다.');
    }
  }, [query, action, dateFrom, dateTo]);

  useEffect(() => {
    const timer = setTimeout(fetchLogs, 300);
    return () => clearTimeout(timer);
  }, [fetchLogs]);

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#6B6B5E]">
        최근 활동 이력입니다 (방문취소·할인권복구·고객삭제·회원탈퇴·QR재발행·문자발송 등). 최근 300건 안에서 검색합니다.
      </p>

      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="고객명·사유 검색"
          className="flex-1 min-w-[200px] px-4 py-2.5 text-[15px] border-2 border-[#D4D0C8] rounded-xl
                     bg-white placeholder-[#B0B0A0] focus:border-[#2D5A3D] focus:outline-none transition-colors duration-200"
        />
        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="px-3 py-2.5 text-sm border-2 border-[#D4D0C8] rounded-xl bg-white focus:border-[#2D5A3D] focus:outline-none"
        >
          <option value="">전체 작업</option>
          {Object.entries(ACTION_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="px-3 py-2.5 text-sm border-2 border-[#D4D0C8] rounded-xl bg-white focus:border-[#2D5A3D] focus:outline-none"
        />
        <span className="self-center text-[#6B6B5E] text-sm">~</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="px-3 py-2.5 text-sm border-2 border-[#D4D0C8] rounded-xl bg-white focus:border-[#2D5A3D] focus:outline-none"
        />
      </div>

      {error && (
        <div className="bg-[#FFF3E4] border border-[#EAC28E] text-[#7A4A16] px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {!logs ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 rounded-xl bg-[#E8E8E0] animate-pulse" />
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-card border border-[#E8E4DA] text-center">
          <p className="text-[15px] text-[#6B6B5E]">조건에 맞는 활동 이력이 없습니다.</p>
        </div>
      ) : (
        <div className="rtable-md overflow-x-auto bg-white rounded-2xl shadow-card border border-[#E8E4DA]">
          <table className="rtable w-full text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-[#F0EDE6] text-left text-xs text-[#6B6B5E]">
                <th className="px-4 py-3 font-medium">시각</th>
                <th className="px-4 py-3 font-medium">작업</th>
                <th className="px-4 py-3 font-medium">대상</th>
                <th className="px-4 py-3 font-medium">처리자</th>
                <th className="px-4 py-3 font-medium">사유</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-[#F0EDE6] last:border-0">
                  <td className="rt-title px-4 py-3 text-[#6B6B5E] whitespace-nowrap">{formatDateTimeKR(log.createdAt)}</td>
                  <td data-label="작업" className="px-4 py-3 font-semibold text-[#2D5A3D] whitespace-nowrap">
                    {ACTION_LABELS[log.action] || log.action}
                  </td>
                  <td data-label="대상" className="px-4 py-3 text-[#555] whitespace-nowrap">{log.targetType}</td>
                  <td data-label="처리자" className="px-4 py-3 text-[#555] whitespace-nowrap">
                    {log.adminUsername || <span className="text-[#999]">고객 본인</span>}
                  </td>
                  <td data-label="사유" className="rt-full px-4 py-3 text-[#6B6B5E]">{log.reason || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
