'use client';

import { useState } from 'react';
import AdminShell from '../../_components/AdminShell';
import TabPill from '../../_components/TabPill';
import type { IconName } from '@/components/Icon';
import QrManagement from './QrManagement';
import StatsOverview from './StatsOverview';
import StoreLocationSettings from './StoreLocationSettings';
import NoticeManagement from './NoticeManagement';
import AdminAccountSettings from './AdminAccountSettings';
import AuditLogView from './AuditLogView';
import DataBackup from './DataBackup';
import SmsSettings from './SmsSettings';
import ManagerAccountSettings from './ManagerAccountSettings';

type Section = 'qr' | 'location' | 'notice' | 'sms' | 'stats' | 'account' | 'manager' | 'audit' | 'backup';

const SECTIONS: { key: Section; label: string; icon: IconName }[] = [
  { key: 'qr', label: 'QR 관리', icon: 'qr' },
  { key: 'location', label: '매장 위치', icon: 'pin' },
  { key: 'notice', label: '알림/이벤트', icon: 'mega' },
  { key: 'sms', label: '문자 발송', icon: 'send' },
  { key: 'stats', label: '통계', icon: 'chart' },
  { key: 'account', label: '계정', icon: 'lock' },
  { key: 'manager', label: '매니저 계정', icon: 'user' },
  { key: 'audit', label: '활동이력', icon: 'list' },
  { key: 'backup', label: '데이터 백업', icon: 'save' },
];

export default function AdminSettings() {
  const [section, setSection] = useState<Section>('qr');

  return (
    <AdminShell
      active="settings"
      eyebrow="SETTINGS"
      title="설정"
      description="매장 및 관리자 관련 설정을 관리하는 화면입니다."
    >

        <div className="flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <TabPill key={s.key} label={s.label} icon={s.icon} active={section === s.key} onClick={() => setSection(s.key)} />
          ))}
        </div>

        {section === 'qr' && (
          <div className="max-w-2xl">
            <QrManagement />
          </div>
        )}
        {section === 'location' && (
          <div className="max-w-2xl">
            <StoreLocationSettings />
          </div>
        )}
        {section === 'notice' && (
          <div className="max-w-2xl">
            <NoticeManagement />
          </div>
        )}
        {section === 'sms' && (
          <div className="max-w-2xl">
            <SmsSettings />
          </div>
        )}
        {section === 'stats' && <StatsOverview />}
        {section === 'account' && <AdminAccountSettings />}
        {section === 'manager' && <ManagerAccountSettings />}
        {section === 'audit' && <AuditLogView />}
        {section === 'backup' && <DataBackup />}
    </AdminShell>
  );
}
