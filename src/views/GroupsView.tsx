import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  Users,
  CheckCircle2,
  Plus,
  CornerDownLeft,
  ChevronRight,
  Search,
  Trash2,
  Pencil,
  Check,
  X,
  Clock,
  NotebookPen,
  AlertCircle,
  Loader2,
  History,
  UserPlus,
  Sparkles,
  Phone,
  MessageSquare,
  BellRing,
  Settings,
  Copy,
  AlertTriangle,
  Send,
} from 'lucide-react';
import {
  AttendanceSettings,
  AttendanceStatus,
  DailyActivityLog,
  GroupDay,
  GroupMember,
  SmsGatewayInfo,
  SmsOutboxMessage,
  StudyGroup,
  VisitorProfile,
} from '../types/campus';
import {
  addGroupMember,
  addMemberDailyLog,
  checkGroupAttendance,
  clearSmsOutbox,
  createGroup,
  deleteGroupMember,
  deleteMemberDailyLog,
  getAttendanceSettings,
  getGroups,
  getSmsOutbox,
  setMemberAttendance,
  updateAttendanceSettings,
  updateGroupMember,
  updateMemberDailyLog,
} from '../services/api';

interface GroupsViewProps {
  visitorProfile?: VisitorProfile | null;
}

const TOPIC_PRESETS = [
  'Robototexnika',
  "Sun'iy Intellekt",
  'Grafik Dizayn',
  'Python / Veb',
  'Kompyuter',
  'Uyga vazifa',
];

function getTodayUz(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'O';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatUzDate(dateStr: string, todayStr: string): string {
  if (dateStr === todayStr) return 'Bugun';
  const [y, m, d] = dateStr.split('-');
  if (!y || !m || !d) return dateStr;
  return `${d}.${m}.${y}`;
}

function toPhoneHref(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  if (digits.length >= 10) return `+${digits}`;
  return phone;
}

function buildSmsHref(phone: string, body: string): string {
  const target = toPhoneHref(phone);
  return `sms:${target}?body=${encodeURIComponent(body)}`;
}

export const GroupsView: React.FC<GroupsViewProps> = ({ visitorProfile }) => {
  const todayStr = useMemo(() => getTodayUz(), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [settings, setSettings] = useState<AttendanceSettings>({
    academyPhones: ['+998 93 038 25 24', '+998 93 263 34 56'],
    directorName: 'Akademiya boshlig‘i',
    directorPhone: '+998 93 038 25 24',
    attendanceOwner: 'Javlonbek',
    dailyDeadlineHour: 18,
    autoSendEnabled: true,
  });
  const [gateway, setGateway] = useState<SmsGatewayInfo>({ configured: false, provider: 'none' });
  const [outbox, setOutbox] = useState<SmsOutboxMessage[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  // Registration input (Enter submits immediately)
  const [memberNameInput, setMemberNameInput] = useState('');
  const [memberParentPhoneInput, setMemberParentPhoneInput] = useState('');
  const [registering, setRegistering] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);
  const [regSuccess, setRegSuccess] = useState<string | null>(null);

  // Group search
  const [memberSearch, setMemberSearch] = useState('');

  // Attendance action status
  const [markingMemberId, setMarkingMemberId] = useState<string | null>(null);
  const [checkingAttendance, setCheckingAttendance] = useState(false);
  const [attendanceNotice, setAttendanceNotice] = useState<{
    type: 'ok' | 'warn' | 'err';
    msg: string;
  } | null>(null);

  // Inline member edit / delete
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [editingMemberName, setEditingMemberName] = useState('');
  const [editingMemberPhone, setEditingMemberPhone] = useState('');
  const [confirmDeleteMemberId, setConfirmDeleteMemberId] = useState<string | null>(null);

  // Selected member parent phone editor inside drawer
  const [drawerParentPhone, setDrawerParentPhone] = useState('');
  const [drawerParentName, setDrawerParentName] = useState('');
  const [savingParentInfo, setSavingParentInfo] = useState(false);

  // Daily activity log form
  const [logText, setLogText] = useState('');
  const [logTopic, setLogTopic] = useState<string>('');
  const [savingLog, setSavingLog] = useState(false);
  const [logFeedback, setLogFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  // Inline log edit / delete
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editingLogText, setEditingLogText] = useState('');
  const [confirmDeleteLogId, setConfirmDeleteLogId] = useState<string | null>(null);

  // Settings panel
  const [showSettings, setShowSettings] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<AttendanceSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // Add custom group form
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupDay, setNewGroupDay] = useState<GroupDay>('Dushanba');
  const [newGroupNumber, setNewGroupNumber] = useState<number>(4);
  const [addingGroup, setAddingGroup] = useState(false);
  const [addGroupError, setAddGroupError] = useState<string | null>(null);

  // Outbox copy feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const logInputRef = useRef<HTMLTextAreaElement | null>(null);

  const fetchAllData = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [groupsData, settingsData, outboxData] = await Promise.all([
        getGroups(),
        getAttendanceSettings(),
        getSmsOutbox(),
      ]);
      setGroups(groupsData);
      if (settingsData?.settings) {
        setSettings(settingsData.settings);
        setSettingsDraft(settingsData.settings);
      }
      if (settingsData?.gateway) setGateway(settingsData.gateway);
      if (outboxData?.messages) setOutbox(outboxData.messages);
      if (outboxData?.gateway) setGateway(outboxData.gateway);

      setSelectedGroupId((prev) => {
        if (prev && groupsData.some((g) => g.id === prev)) return prev;
        return groupsData[0]?.id ?? null;
      });
    } catch (err: unknown) {
      setLoadError(err instanceof Error ? err.message : "Ma'lumotlarni yuklab bo'lmadi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const dushanbaGroups = useMemo(
    () => groups.filter((g) => g.day === 'Dushanba').sort((a, b) => a.number - b.number),
    [groups]
  );
  const seshanbaGroups = useMemo(
    () => groups.filter((g) => g.day === 'Seshanba').sort((a, b) => a.number - b.number),
    [groups]
  );

  const selectedGroup = useMemo(
    () => groups.find((g) => g.id === selectedGroupId) ?? null,
    [groups, selectedGroupId]
  );

  const selectedMember = useMemo(
    () => selectedGroup?.members.find((m) => m.id === selectedMemberId) ?? null,
    [selectedGroup, selectedMemberId]
  );

  useEffect(() => {
    if (selectedMember) {
      setDrawerParentPhone(selectedMember.parentPhone || '');
      setDrawerParentName(selectedMember.parentName || '');
    } else {
      setDrawerParentPhone('');
      setDrawerParentName('');
    }
  }, [selectedMember?.id, selectedMember?.parentPhone, selectedMember?.parentName]);

  const filteredMembers = useMemo(() => {
    if (!selectedGroup) return [];
    const q = memberSearch.trim().toLowerCase();
    if (!q) return selectedGroup.members;
    return selectedGroup.members.filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        (m.parentPhone && m.parentPhone.toLowerCase().includes(q))
    );
  }, [selectedGroup, memberSearch]);

  const totalMembers = useMemo(
    () => groups.reduce((acc, g) => acc + g.members.length, 0),
    [groups]
  );

  const totalPresentSelectedDate = useMemo(
    () =>
      groups.reduce(
        (acc, g) =>
          acc +
          g.members.filter((m) => m.attendance?.[selectedDate] === 'present').length,
        0
      ),
    [groups, selectedDate]
  );

  const totalAbsentSelectedDate = useMemo(
    () =>
      groups.reduce(
        (acc, g) =>
          acc +
          g.members.filter((m) => m.attendance?.[selectedDate] === 'absent').length,
        0
      ),
    [groups, selectedDate]
  );

  const totalTodayReports = useMemo(
    () =>
      groups.reduce(
        (acc, g) =>
          acc +
          g.members.reduce(
            (mAcc, m) => mAcc + m.logs.filter((l) => l.date === selectedDate).length,
            0
          ),
        0
      ),
    [groups, selectedDate]
  );

  const selectedGroupMarkedCount = useMemo(() => {
    if (!selectedGroup) return 0;
    return selectedGroup.members.filter((m) => Boolean(m.attendance?.[selectedDate])).length;
  }, [selectedGroup, selectedDate]);

  const selectedGroupMissedAll =
    Boolean(selectedGroup) &&
    selectedGroup!.members.length > 0 &&
    selectedGroupMarkedCount === 0;

  const groupsMissingAttendance = useMemo(
    () =>
      groups.filter(
        (g) =>
          g.members.length > 0 &&
          g.members.every((m) => !m.attendance?.[selectedDate])
      ),
    [groups, selectedDate]
  );

  const handleSelectGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
    setSelectedMemberId(null);
    setMemberSearch('');
    setRegError(null);
    setRegSuccess(null);
    setLogFeedback(null);
    setAttendanceNotice(null);
    setEditingMemberId(null);
    setConfirmDeleteMemberId(null);
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nameInputRef.current?.focus();
    }, 60);
  };

  const handleRegisterMember = async (customName?: string) => {
    if (!selectedGroup) return;
    const raw = (customName ?? memberNameInput).replace(/\s+/g, ' ').trim();
    if (!raw) {
      setRegError("Iltimos, ism va familiyangizni yozing.");
      return;
    }

    setRegistering(true);
    setRegError(null);
    setRegSuccess(null);
    try {
      const created = await addGroupMember(
        selectedGroup.id,
        raw,
        memberParentPhoneInput.trim()
      );
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id ? { ...g, members: [...g.members, created] } : g
        )
      );
      setMemberNameInput('');
      setMemberParentPhoneInput('');
      setRegSuccess(`"${created.fullName}" ro‘yxatdan o‘tdi! Endi ✓ / ✗ bilan davomat belgilang.`);
      setSelectedMemberId(created.id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Ro'yxatdan o'tib bo'lmadi.";
      setRegError(msg);
      const existing = selectedGroup.members.find(
        (m) => m.fullName.toLowerCase() === raw.toLowerCase()
      );
      if (existing) {
        setSelectedMemberId(existing.id);
      }
    } finally {
      setRegistering(false);
    }
  };

  const handleSetAttendance = async (member: GroupMember, target: AttendanceStatus) => {
    if (!selectedGroup) return;
    const current = member.attendance?.[selectedDate] ?? null;
    const next: AttendanceStatus | null = current === target ? null : target;

    setMarkingMemberId(member.id);
    setAttendanceNotice(null);
    try {
      const res = await setMemberAttendance(selectedGroup.id, member.id, selectedDate, next);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) => (m.id === member.id ? res.member : m)),
              }
            : g
        )
      );
      if (res.gateway) setGateway(res.gateway);
      if (res.smsEntry) {
        setOutbox((prev) => [res.smsEntry!, ...prev]);
        setAttendanceNotice({
          type: res.smsEntry.status === 'sent_gateway' ? 'ok' : 'warn',
          msg:
            res.smsEntry.status === 'sent_gateway'
              ? `${member.fullName} kelmadi — ota-onasiga SMS yuborildi.`
              : `${member.fullName} kelmadi — ota-onasi uchun SMS xabar tayyorlandi (pastdagi ro‘yxatda).`,
        });
      }
    } catch (err: unknown) {
      setAttendanceNotice({
        type: 'err',
        msg: err instanceof Error ? err.message : "Davomatni belgilab bo'lmadi.",
      });
    } finally {
      setMarkingMemberId(null);
    }
  };

  const handleCheckGroupAttendance = async (groupId: string) => {
    setCheckingAttendance(true);
    setAttendanceNotice(null);
    try {
      const res = await checkGroupAttendance(groupId, selectedDate);
      setOutbox(res.outbox);
      setGateway(res.gateway);
      setAttendanceNotice({
        type: res.missedAll ? 'warn' : 'ok',
        msg: res.message,
      });
    } catch (err: unknown) {
      setAttendanceNotice({
        type: 'err',
        msg: err instanceof Error ? err.message : "Tekshiruvda xatolik yuz berdi.",
      });
    } finally {
      setCheckingAttendance(false);
    }
  };

  const handleSaveMemberEdit = async (member: GroupMember) => {
    if (!selectedGroup) return;
    const clean = editingMemberName.replace(/\s+/g, ' ').trim();
    if (clean.length < 2) return;
    try {
      const updated = await updateGroupMember(selectedGroup.id, member.id, {
        fullName: clean,
        parentPhone: editingMemberPhone.trim(),
      });
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) => (m.id === member.id ? updated : m)),
              }
            : g
        )
      );
      setEditingMemberId(null);
    } catch (err: unknown) {
      setRegError(err instanceof Error ? err.message : "Yangilab bo'lmadi.");
    }
  };

  const handleSaveDrawerParentInfo = async () => {
    if (!selectedGroup || !selectedMember) return;
    setSavingParentInfo(true);
    try {
      const updated = await updateGroupMember(selectedGroup.id, selectedMember.id, {
        parentPhone: drawerParentPhone.trim(),
        parentName: drawerParentName.trim(),
      });
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) => (m.id === selectedMember.id ? updated : m)),
              }
            : g
        )
      );
      setLogFeedback({ type: 'ok', msg: "Ota-ona raqami saqlandi." });
    } catch (err: unknown) {
      setLogFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : "Saqlab bo'lmadi.",
      });
    } finally {
      setSavingParentInfo(false);
    }
  };

  const handleDeleteMember = async (member: GroupMember) => {
    if (!selectedGroup) return;
    try {
      await deleteGroupMember(selectedGroup.id, member.id);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? { ...g, members: g.members.filter((m) => m.id !== member.id) }
            : g
        )
      );
      if (selectedMemberId === member.id) {
        setSelectedMemberId(null);
      }
      setConfirmDeleteMemberId(null);
    } catch (err: unknown) {
      setRegError(err instanceof Error ? err.message : "O'chirib bo'lmadi.");
    }
  };

  const handleSaveDailyLog = async () => {
    if (!selectedGroup || !selectedMember) return;
    const clean = logText.trim();
    if (!clean) {
      setLogFeedback({ type: 'err', msg: "Bugun nima qilganingizni yozing." });
      return;
    }

    setSavingLog(true);
    setLogFeedback(null);
    try {
      const created = await addMemberDailyLog(
        selectedGroup.id,
        selectedMember.id,
        clean,
        logTopic || undefined
      );
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) =>
                  m.id === selectedMember.id ? { ...m, logs: [created, ...m.logs] } : m
                ),
              }
            : g
        )
      );
      setLogText('');
      setLogFeedback({ type: 'ok', msg: 'Bugungi hisobotingiz saqlandi!' });
    } catch (err: unknown) {
      setLogFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : "Hisobotni saqlab bo'lmadi.",
      });
    } finally {
      setSavingLog(false);
    }
  };

  const handleUpdateLog = async (log: DailyActivityLog) => {
    if (!selectedGroup || !selectedMember) return;
    const clean = editingLogText.trim();
    if (!clean) return;
    try {
      const updated = await updateMemberDailyLog(
        selectedGroup.id,
        selectedMember.id,
        log.id,
        clean,
        log.topic
      );
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) =>
                  m.id === selectedMember.id
                    ? {
                        ...m,
                        logs: m.logs.map((l) => (l.id === log.id ? updated : l)),
                      }
                    : m
                ),
              }
            : g
        )
      );
      setEditingLogId(null);
    } catch (err: unknown) {
      setLogFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : "Yozuvni yangilab bo'lmadi.",
      });
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (!selectedGroup || !selectedMember) return;
    try {
      await deleteMemberDailyLog(selectedGroup.id, selectedMember.id, logId);
      setGroups((prev) =>
        prev.map((g) =>
          g.id === selectedGroup.id
            ? {
                ...g,
                members: g.members.map((m) =>
                  m.id === selectedMember.id
                    ? { ...m, logs: m.logs.filter((l) => l.id !== logId) }
                    : m
                ),
              }
            : g
        )
      );
      setConfirmDeleteLogId(null);
    } catch (err: unknown) {
      setLogFeedback({
        type: 'err',
        msg: err instanceof Error ? err.message : "Yozuvni o'chirib bo'lmadi.",
      });
    }
  };

  const handleAddGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingGroup(true);
    setAddGroupError(null);
    try {
      const created = await createGroup(newGroupDay, newGroupNumber);
      setGroups((prev) => {
        const next = [...prev, created];
        next.sort((a, b) => {
          if (a.day !== b.day) return a.day === 'Dushanba' ? -1 : 1;
          return a.number - b.number;
        });
        return next;
      });
      setShowAddGroup(false);
      setSelectedGroupId(created.id);
      setSelectedMemberId(null);
    } catch (err: unknown) {
      setAddGroupError(err instanceof Error ? err.message : "Guruh qo'shib bo'lmadi.");
    } finally {
      setAddingGroup(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await updateAttendanceSettings(settingsDraft);
      setSettings(res.settings);
      setSettingsDraft(res.settings);
      setGateway(res.gateway);
      setShowSettings(false);
      setAttendanceNotice({ type: 'ok', msg: 'Davomat va SMS sozlamalari saqlandi.' });
    } catch (err: unknown) {
      setAttendanceNotice({
        type: 'err',
        msg: err instanceof Error ? err.message : "Sozlamalarni saqlab bo'lmadi.",
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleCopyMessage = async (msg: SmsOutboxMessage) => {
    try {
      await navigator.clipboard.writeText(msg.body);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((prev) => (prev === msg.id ? null : prev)), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const visitorFullName = visitorProfile
    ? `${visitorProfile.firstName} ${visitorProfile.lastName}`.trim()
    : '';

  const renderGroupCard = (group: StudyGroup, accent: 'cyan' | 'amber') => {
    const isActive = selectedGroupId === group.id;
    const presentCount = group.members.filter((m) => m.attendance?.[selectedDate] === 'present').length;
    const absentCount = group.members.filter((m) => m.attendance?.[selectedDate] === 'absent').length;
    const missedToday = group.members.length > 0 && presentCount === 0 && absentCount === 0;

    const activeStyles =
      accent === 'cyan'
        ? 'bg-cyan-500/12 border-cyan-400 shadow-lg shadow-cyan-950/50'
        : 'bg-amber-500/12 border-amber-400 shadow-lg shadow-amber-950/50';

    const numBadge =
      accent === 'cyan'
        ? isActive
          ? 'bg-cyan-400 text-slate-950'
          : 'bg-cyan-500/15 text-cyan-300'
        : isActive
        ? 'bg-amber-400 text-slate-950'
        : 'bg-amber-500/15 text-amber-300';

    return (
      <button
        key={group.id}
        type="button"
        onClick={() => handleSelectGroup(group.id)}
        className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
          isActive
            ? activeStyles
            : 'bg-slate-900 border-slate-800 hover:border-slate-600'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl font-black text-base flex items-center justify-center shrink-0 tabular-nums transition-colors ${numBadge}`}
            >
              {group.number}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-white leading-tight truncate">
                {group.day} {group.number}-guruh
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                {group.members.length} ta o‘quvchi
              </div>
            </div>
          </div>
          <ChevronRight
            className={`w-4 h-4 shrink-0 mt-1 transition-transform ${
              isActive ? 'text-white translate-x-0.5' : 'text-slate-500'
            }`}
          />
        </div>

        <div className="pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
          {group.members.length === 0 ? (
            <span className="text-slate-500">O‘quvchi qo‘shilmagan</span>
          ) : missedToday ? (
            <span className="text-rose-400 font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Davomat yo‘q
            </span>
          ) : (
            <span className="flex items-center gap-2 font-semibold tabular-nums">
              <span className="text-emerald-400">✓ {presentCount}</span>
              <span className="text-rose-400">✗ {absentCount}</span>
            </span>
          )}
          <span className="text-slate-400 font-medium">Ochish</span>
        </div>
      </button>
    );
  };

  const todayLogs = selectedMember
    ? selectedMember.logs.filter((l) => l.date === selectedDate)
    : [];
  const pastLogs = selectedMember
    ? selectedMember.logs.filter((l) => l.date !== selectedDate)
    : [];

  const memberAttendanceEntries = selectedMember?.attendance
    ? Object.entries(selectedMember.attendance).sort((a, b) => b[0].localeCompare(a[0]))
    : [];

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold mb-1">
            <CalendarDays className="w-3.5 h-3.5 shrink-0" />
            <span>Kundalik davomat (✓ / ✗) · {formatUzDate(selectedDate, todayStr)}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Guruhlar, Davomat va Hisobot
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
            Har kuni <strong className="text-emerald-300">✓ Keldi</strong> yoki{' '}
            <strong className="text-rose-300">✗ Kelmadi</strong> belgilang. Davomat qilinmasa boshliqqa{' '}
            <strong className="text-amber-300">«Bugun davomat qilmadi — {settings.attendanceOwner}»</strong>{' '}
            xabari tayyorlanadi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            max={todayStr}
            onChange={(e) => {
              if (e.target.value) setSelectedDate(e.target.value);
            }}
            aria-label="Davomat sanasi"
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 tabular-nums"
          />

          <button
            type="button"
            onClick={() => {
              setShowSettings((prev) => !prev);
              setSettingsDraft(settings);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5 text-amber-400" />
            <span>Sozlamalar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowAddGroup((prev) => !prev);
              setAddGroupError(null);
            }}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Guruh qo‘shish</span>
          </button>
        </div>
      </div>

      {/* Official Campus AI Academy Phone Bar & SMS Gateway Status */}
      <div className="px-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="font-bold text-slate-200 flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            Campus AI Academy raqamlari:
          </span>
          {settings.academyPhones.map((phone) => (
            <a
              key={phone}
              href={`tel:${toPhoneHref(phone)}`}
              className="font-mono font-bold text-cyan-300 hover:text-cyan-200 tabular-nums"
            >
              {phone}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2 text-[11px]">
          {gateway.configured ? (
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Avtomatik SMS ulangan ({gateway.provider})
            </span>
          ) : (
            <span className="text-amber-300 font-medium flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5" />
              SMS shlyuz ulanmagan (1 bosishda SMS / nusxa)
            </span>
          )}
        </div>
      </div>

      {/* Global Missed Attendance Alert */}
      {!loading && groupsMissingAttendance.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-500/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <BellRing className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-white">
                Bugun davomat qilmadi — {settings.attendanceOwner}! ({groupsMissingAttendance.length} ta guruh)
              </div>
              <div className="text-rose-200/90">
                Hamma o‘quvchilarning ota-onasiga xabar bormadi:{' '}
                <span className="font-semibold">
                  {groupsMissingAttendance.map((g) => g.name).join(', ')}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={checkingAttendance}
            onClick={() => handleCheckGroupAttendance(groupsMissingAttendance[0].id)}
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            {checkingAttendance ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>Boshliqqa xabar yuborish</span>
          </button>
        </div>
      )}

      {/* Attendance Settings Panel */}
      {showSettings && settingsDraft && (
        <form
          onSubmit={handleSaveSettings}
          className="p-5 rounded-2xl bg-slate-900 border border-amber-500/35 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Davomat va SMS sozlamalari</h3>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Mas’ul shaxs
              </label>
              <input
                type="text"
                value={settingsDraft.attendanceOwner}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, attendanceOwner: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Boshliq telefoni
              </label>
              <input
                type="text"
                value={settingsDraft.directorPhone}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, directorPhone: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Akademiya raqam 1
              </label>
              <input
                type="text"
                value={settingsDraft.academyPhones[0] || ''}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    academyPhones: [e.target.value, settingsDraft.academyPhones[1] || '+998 93 263 34 56'],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Akademiya raqam 2
              </label>
              <input
                type="text"
                value={settingsDraft.academyPhones[1] || ''}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    academyPhones: [settingsDraft.academyPhones[0] || '+998 93 038 25 24', e.target.value],
                  })
                }
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settingsDraft.autoSendEnabled}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, autoSendEnabled: e.target.checked })
                }
                className="rounded border-slate-600"
              />
              <span>✗ Kelmadi bosilganda ota-onaga avtomatik SMS tayyorlash/yuborish</span>
            </label>
            <button
              type="submit"
              disabled={savingSettings}
              className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer"
            >
              {savingSettings ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400">
            Haqiqiy fon SMS yuborish uchun server muhitida <code className="text-cyan-300">ESKIZ_EMAIL</code> va{' '}
            <code className="text-cyan-300">ESKIZ_PASSWORD</code> (Eskiz.uz) yoki{' '}
            <code className="text-cyan-300">SMS_WEBHOOK_URL</code> o‘zgaruvchilarini sozlang.
          </p>
        </form>
      )}

      {/* Add Group Inline Drawer */}
      {showAddGroup && (
        <form
          onSubmit={handleAddGroup}
          className="p-4 rounded-2xl bg-slate-900 border border-slate-700 flex flex-wrap items-end gap-3"
        >
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Hafta kuni
            </label>
            <select
              value={newGroupDay}
              onChange={(e) => setNewGroupDay(e.target.value as GroupDay)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="Dushanba">Dushanba</option>
              <option value="Seshanba">Seshanba</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-400 mb-1">
              Guruh raqami
            </label>
            <input
              type="number"
              min={1}
              max={20}
              value={newGroupNumber}
              onChange={(e) => setNewGroupNumber(Number(e.target.value))}
              className="w-24 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-400 tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={addingGroup}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs cursor-pointer"
          >
            {addingGroup ? 'Qo‘shilmoqda...' : 'Saqlash'}
          </button>
          <button
            type="button"
            onClick={() => setShowAddGroup(false)}
            className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs cursor-pointer"
          >
            Bekor
          </button>
          {addGroupError && (
            <p className="w-full text-xs text-rose-400" role="alert">
              {addGroupError}
            </p>
          )}
        </form>
      )}

      {/* Compact Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-slate-400 font-medium">Jami o‘quvchilar</div>
          <div className="text-xl sm:text-2xl font-black text-white mt-0.5 tabular-nums">
            {totalMembers}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-emerald-400 font-medium">✓ Keldi ({formatUzDate(selectedDate, todayStr)})</div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400 mt-0.5 tabular-nums">
            {totalPresentSelectedDate}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-rose-400 font-medium">✗ Kelmadi</div>
          <div className="text-xl sm:text-2xl font-black text-rose-400 mt-0.5 tabular-nums">
            {totalAbsentSelectedDate}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[11px] text-cyan-300 font-medium">Kunlik hisobotlar</div>
          <div className="text-xl sm:text-2xl font-black text-cyan-300 mt-0.5 tabular-nums">
            {totalTodayReports}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center gap-2 text-sm text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
          <span>Guruhlar yuklanmoqda...</span>
        </div>
      ) : loadError ? (
        <div className="p-6 rounded-2xl bg-slate-900 border border-rose-500/40 text-center space-y-2">
          <AlertCircle className="w-6 h-6 text-rose-400 mx-auto" />
          <p className="text-sm text-white font-semibold">{loadError}</p>
          <button
            type="button"
            onClick={fetchAllData}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white cursor-pointer"
          >
            Qayta yuklash
          </button>
        </div>
      ) : (
        <>
          {/* Dushanba Groups */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
              <span>Dushanba guruhlari</span>
              <span className="text-xs font-mono text-slate-400">({dushanbaGroups.length} ta)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {dushanbaGroups.map((g) => renderGroupCard(g, 'cyan'))}
            </div>
          </section>

          {/* Seshanba Groups */}
          <section className="space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>Seshanba guruhlari</span>
              <span className="text-xs font-mono text-slate-400">({seshanbaGroups.length} ta)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {seshanbaGroups.map((g) => renderGroupCard(g, 'amber'))}
            </div>
          </section>

          {/* Selected Group Workspace */}
          {selectedGroup && (
            <section
              ref={workspaceRef}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 scroll-mt-24"
            >
              {/* Left: Group Attendance Roster & Enter-to-Register */}
              <div className="lg:col-span-7 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div>
                    <h3 className="text-lg font-black text-white">{selectedGroup.name}</h3>
                    <p className="text-xs text-slate-400">
                      <span className="text-emerald-400 font-semibold">✓</span> = keldi ·{' '}
                      <span className="text-rose-400 font-semibold">✗</span> = kelmadi (ota-onaga xabar)
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={checkingAttendance || selectedGroup.members.length === 0}
                    onClick={() => handleCheckGroupAttendance(selectedGroup.id)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {checkingAttendance ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <BellRing className="w-3.5 h-3.5" />
                    )}
                    <span>Davomatni tekshirish</span>
                  </button>
                </div>

                {selectedGroupMissedAll && (
                  <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-xs text-rose-200 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      <strong>{formatUzDate(selectedDate, todayStr)} davomat qilmadi — {settings.attendanceOwner}.</strong>{' '}
                      Hamma o‘quvchilarning ota-onasiga xabar bormadi.
                    </span>
                  </div>
                )}

                {attendanceNotice && (
                  <div
                    className={`p-3 rounded-xl border text-xs font-medium ${
                      attendanceNotice.type === 'ok'
                        ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
                        : attendanceNotice.type === 'warn'
                        ? 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                        : 'bg-rose-950/35 border-rose-500/40 text-rose-200'
                    }`}
                  >
                    {attendanceNotice.msg}
                  </div>
                )}

                {/* Enter-to-Register Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRegisterMember();
                  }}
                  className="space-y-2.5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div className="relative sm:col-span-5">
                      <UserPlus className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={nameInputRef}
                        type="text"
                        value={memberNameInput}
                        onChange={(e) => {
                          setMemberNameInput(e.target.value);
                          if (regError) setRegError(null);
                        }}
                        placeholder="Ism va familiya"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div className="relative sm:col-span-4">
                      <Phone className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={memberParentPhoneInput}
                        onChange={(e) => setMemberParentPhoneInput(e.target.value)}
                        placeholder="Ota-ona tel (+998...)"
                        className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white font-mono placeholder:font-sans placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={registering}
                      className="sm:col-span-3 px-3 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      {registering ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <span>Qo‘shish</span>
                          <CornerDownLeft className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>

                  {visitorFullName &&
                    !selectedGroup.members.some(
                      (m) => m.fullName.toLowerCase() === visitorFullName.toLowerCase()
                    ) && (
                      <button
                        type="button"
                        onClick={() => handleRegisterMember(visitorFullName)}
                        disabled={registering}
                        className="text-xs text-cyan-300 hover:text-cyan-200 font-medium inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Tezkor qo‘shilish: {visitorFullName}</span>
                      </button>
                    )}

                  {regError && (
                    <p className="text-xs text-rose-400 font-medium" role="alert">
                      {regError}
                    </p>
                  )}
                  {regSuccess && (
                    <p className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{regSuccess}</span>
                    </p>
                  )}
                </form>

                {/* Member Search */}
                {selectedGroup.members.length > 3 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={memberSearch}
                      onChange={(e) => setMemberSearch(e.target.value)}
                      placeholder="O‘quvchi yoki telefon qidirish..."
                      className="w-full pl-8 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-slate-600"
                    />
                  </div>
                )}

                {/* Members Attendance List */}
                <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                  {filteredMembers.length === 0 ? (
                    <div className="p-8 rounded-xl bg-slate-950 border border-dashed border-slate-800 text-center space-y-1.5">
                      <Users className="w-7 h-7 text-slate-600 mx-auto" />
                      <p className="text-xs font-semibold text-slate-300">
                        {selectedGroup.members.length === 0
                          ? "Hali bu guruhda o‘quvchi yo‘q"
                          : "Qidiruv bo‘yicha o‘quvchi topilmadi"}
                      </p>
                      {selectedGroup.members.length === 0 && (
                        <p className="text-[11px] text-slate-500">
                          Ism-familiya (va ixtiyoriy ota-ona telefonini) yozib Enter tugmasini bosing.
                        </p>
                      )}
                    </div>
                  ) : (
                    filteredMembers.map((member) => {
                      const isSelected = selectedMemberId === member.id;
                      const status = member.attendance?.[selectedDate] ?? null;
                      const isMarking = markingMemberId === member.id;
                      const isEditing = editingMemberId === member.id;
                      const isConfirmDelete = confirmDeleteMemberId === member.id;
                      const latestToday = member.logs.find((l) => l.date === selectedDate);

                      return (
                        <div
                          key={member.id}
                          className={`p-3 rounded-xl border transition-all ${
                            isSelected
                              ? 'bg-slate-800/90 border-cyan-400'
                              : status === 'present'
                              ? 'bg-emerald-950/15 border-emerald-500/30'
                              : status === 'absent'
                              ? 'bg-rose-950/15 border-rose-500/35'
                              : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          {isEditing ? (
                            <div className="flex flex-wrap items-center gap-2">
                              <input
                                type="text"
                                value={editingMemberName}
                                onChange={(e) => setEditingMemberName(e.target.value)}
                                placeholder="Ism familiya"
                                className="flex-1 min-w-[140px] px-2.5 py-1.5 rounded-lg bg-slate-900 border border-cyan-400 text-xs text-white focus:outline-none"
                              />
                              <input
                                type="text"
                                value={editingMemberPhone}
                                onChange={(e) => setEditingMemberPhone(e.target.value)}
                                placeholder="Ota-ona tel"
                                className="w-36 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveMemberEdit(member)}
                                className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                                aria-label="Saqlash"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMemberId(null)}
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                                aria-label="Bekor"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2.5">
                              {/* Student info button */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedMemberId(member.id);
                                  setLogFeedback(null);
                                  setTimeout(() => logInputRef.current?.focus(), 60);
                                }}
                                className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                              >
                                <div
                                  className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                                    status === 'present'
                                      ? 'bg-emerald-500 text-slate-950'
                                      : status === 'absent'
                                      ? 'bg-rose-500 text-white'
                                      : 'bg-slate-900 text-slate-300 border border-slate-700'
                                  }`}
                                >
                                  {status === 'present' ? (
                                    <Check className="w-4 h-4 stroke-[3]" />
                                  ) : status === 'absent' ? (
                                    <X className="w-4 h-4 stroke-[3]" />
                                  ) : (
                                    getInitials(member.fullName)
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-bold text-white truncate">
                                    {member.fullName}
                                  </div>
                                  <div className="text-[11px] text-slate-400 truncate mt-0.5 tabular-nums">
                                    {latestToday
                                      ? `Hisobot: ${latestToday.text}`
                                      : member.parentPhone
                                      ? `Ota-ona: ${member.parentPhone}`
                                      : 'Ota-ona raqami kiritilmagan'}
                                  </div>
                                </div>
                              </button>

                              {/* ✓ Ptichka & ✗ Xato attendance buttons */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={isMarking}
                                  onClick={() => handleSetAttendance(member, 'present')}
                                  title="Keldi (Ptichka)"
                                  aria-label={`${member.fullName} keldi`}
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                                    status === 'present'
                                      ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-sm'
                                      : 'bg-slate-900 border-slate-700 text-emerald-400 hover:border-emerald-400 hover:bg-emerald-500/15'
                                  }`}
                                >
                                  <Check className="w-4 h-4 stroke-[2.75]" />
                                </button>

                                <button
                                  type="button"
                                  disabled={isMarking}
                                  onClick={() => handleSetAttendance(member, 'absent')}
                                  title="Kelmadi (Xato — ota-onaga SMS)"
                                  aria-label={`${member.fullName} kelmadi`}
                                  className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                                    status === 'absent'
                                      ? 'bg-rose-500 border-rose-400 text-white shadow-sm'
                                      : 'bg-slate-900 border-slate-700 text-rose-400 hover:border-rose-400 hover:bg-rose-500/15'
                                  }`}
                                >
                                  <X className="w-4 h-4 stroke-[2.75]" />
                                </button>

                                {isConfirmDelete ? (
                                  <div className="flex items-center gap-1 ml-1">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMember(member)}
                                      className="px-2 py-1 rounded-md bg-rose-500 text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      O‘chir
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteMemberId(null)}
                                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="hidden sm:flex items-center gap-0.5 ml-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingMemberId(member.id);
                                        setEditingMemberName(member.fullName);
                                        setEditingMemberPhone(member.parentPhone || '');
                                      }}
                                      aria-label="Tahrirlash"
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-200 hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteMemberId(member.id)}
                                      aria-label="O'chirish"
                                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-800 cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right: Student's "Bugun nima qildim?" + Parent Phone + Attendance History */}
              <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
                {!selectedMember ? (
                  <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 space-y-2.5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-cyan-400">
                      <NotebookPen className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-white">
                      O‘z ism-familiyangizni tanlang
                    </h4>
                    <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                      Ro‘yxatdan ismingiz ustiga bosib <strong className="text-slate-200">bugun nima qilganingizni</strong> yozing, ota-ona telefon raqamini kiriting va davomat tarixini ko‘ring.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
                      <div className="min-w-0">
                        <div className="text-[11px] font-semibold text-amber-300">
                          {selectedGroup.name} · O‘quvchi kartochkasi
                        </div>
                        <h3 className="text-lg font-black text-white truncate">
                          {selectedMember.fullName}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedMemberId(null)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer shrink-0"
                        aria-label="Yopish"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Parent Contact Editor */}
                    <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <div className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
                        <Phone className="w-3 h-3 text-cyan-400" />
                        <span>Ota-ona aloqa raqami (✗ kelmaganda xabar uchun)</span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={drawerParentPhone}
                          onChange={(e) => setDrawerParentPhone(e.target.value)}
                          placeholder="+998 93 ..."
                          className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          disabled={savingParentInfo}
                          onClick={handleSaveDrawerParentInfo}
                          className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 text-xs font-semibold cursor-pointer"
                        >
                          {savingParentInfo ? '...' : 'Saqlash'}
                        </button>
                      </div>
                    </div>

                    {/* Topic quick select */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-slate-400">
                        Yo‘nalish (ixtiyoriy)
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {TOPIC_PRESETS.map((topic) => {
                          const active = logTopic === topic;
                          return (
                            <button
                              key={topic}
                              type="button"
                              onClick={() => setLogTopic(active ? '' : topic)}
                              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-amber-400 border-amber-300 text-slate-950 font-bold'
                                  : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                              }`}
                            >
                              {topic}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Daily Log Input */}
                    <div className="space-y-2">
                      <label
                        htmlFor="daily-log-textarea"
                        className="block text-xs font-semibold text-slate-200"
                      >
                        Bugun nima qildingiz?
                      </label>
                      <textarea
                        ref={logInputRef}
                        id="daily-log-textarea"
                        rows={3}
                        value={logText}
                        onChange={(e) => {
                          setLogText(e.target.value);
                          if (logFeedback) setLogFeedback(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSaveDailyLog();
                          }
                        }}
                        placeholder="Bugun qanday mavzu yoki loyiha qildingiz..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-500">
                          Enter — saqlash
                        </span>
                        <button
                          type="button"
                          onClick={handleSaveDailyLog}
                          disabled={savingLog}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
                        >
                          {savingLog ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>Saqlash</span>
                            </>
                          )}
                        </button>
                      </div>
                      {logFeedback && (
                        <p
                          className={`text-xs font-medium ${
                            logFeedback.type === 'ok' ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {logFeedback.msg}
                        </p>
                      )}
                    </div>

                    {/* Today's Logs */}
                    <div className="pt-3 border-t border-slate-800 space-y-2">
                      <div className="text-xs font-bold text-emerald-300 flex items-center justify-between">
                        <span>Bugungi yozuvlar ({todayLogs.length})</span>
                        <span className="text-[10px] font-mono text-slate-400">{selectedDate}</span>
                      </div>
                      {todayLogs.length === 0 ? (
                        <p className="text-xs text-slate-500">Hali yozuv qo‘shilmagan.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                          {todayLogs.map((log) => (
                            <div
                              key={log.id}
                              className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/25 space-y-1"
                            >
                              {editingLogId === log.id ? (
                                <div className="space-y-1.5">
                                  <textarea
                                    rows={2}
                                    value={editingLogText}
                                    onChange={(e) => setEditingLogText(e.target.value)}
                                    className="w-full px-2 py-1 rounded bg-slate-950 border border-cyan-400 text-xs text-white"
                                  />
                                  <div className="flex gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateLog(log)}
                                      className="px-2.5 py-0.5 rounded bg-emerald-500 text-slate-950 font-bold text-[10px] cursor-pointer"
                                    >
                                      Saqlash
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingLogId(null)}
                                      className="px-2.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] cursor-pointer"
                                    >
                                      Bekor
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                                    <span className="flex items-center gap-1.5 tabular-nums">
                                      <Clock className="w-3 h-3" />
                                      {log.time}
                                      {log.topic && (
                                        <span className="text-amber-300 font-semibold">· {log.topic}</span>
                                      )}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      {confirmDeleteLogId === log.id ? (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteLog(log.id)}
                                            className="px-1.5 py-0.5 rounded bg-rose-500 text-white font-bold cursor-pointer"
                                          >
                                            O‘chir
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteLogId(null)}
                                            className="cursor-pointer"
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </>
                                      ) : (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setEditingLogId(log.id);
                                              setEditingLogText(log.text);
                                            }}
                                            className="p-0.5 hover:text-white cursor-pointer"
                                          >
                                            <Pencil className="w-3 h-3" />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setConfirmDeleteLogId(log.id)}
                                            className="p-0.5 hover:text-rose-400 cursor-pointer"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        </>
                                      )}
                                    </span>
                                  </div>
                                  <p className="text-xs text-slate-100 whitespace-pre-wrap">
                                    {log.text}
                                  </p>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Attendance History */}
                    {memberAttendanceEntries.length > 0 && (
                      <div className="pt-3 border-t border-slate-800 space-y-1.5">
                        <div className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                          <History className="w-3.5 h-3.5" />
                          <span>Davomat tarixi</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {memberAttendanceEntries.slice(0, 14).map(([d, st]) => (
                            <span
                              key={d}
                              className={`px-2 py-0.5 rounded-md text-[10px] font-mono tabular-nums border ${
                                st === 'present'
                                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                  : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                              }`}
                            >
                              {formatUzDate(d, todayStr)} {st === 'present' ? '✓' : '✗'}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Past Logs */}
                    {pastLogs.length > 0 && (
                      <div className="pt-3 border-t border-slate-800 space-y-1.5">
                        <div className="text-xs font-bold text-slate-400">
                          Oldingi hisobotlar ({pastLogs.length})
                        </div>
                        <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                          {pastLogs.map((log) => (
                            <div
                              key={log.id}
                              className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-300"
                            >
                              <span className="text-slate-500 font-mono mr-1.5">
                                {formatUzDate(log.date, todayStr)} {log.time}
                              </span>
                              {log.text}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </section>
          )}

          {/* SMS Outbox & Director Alerts Panel */}
          <section className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  <span>Ota-onalar va Boshliqqa SMS Xabarlar Jurnali</span>
                  <span className="text-xs font-mono text-slate-400">({outbox.length})</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Campus AI Academy: {settings.academyPhones.join(' · ')}
                </p>
              </div>
              {outbox.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await clearSmsOutbox();
                    setOutbox([]);
                  }}
                  className="text-xs text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Jurnalni tozalash</span>
                </button>
              )}
            </div>

            {outbox.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-950 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                Hali SMS xabar yaratilmagan. O‘quvchini <strong className="text-rose-400">✗ Kelmadi</strong> deb belgilang yoki <strong className="text-amber-300">Davomatni tekshirish</strong> tugmasini bosing.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {outbox.map((msg) => {
                  const isBoss = msg.targetType === 'boss_missed_attendance';
                  const hasPhone = Boolean(msg.recipientPhone && msg.recipientPhone.replace(/\D/g, '').length >= 9);

                  return (
                    <div
                      key={msg.id}
                      className={`p-3.5 rounded-xl border space-y-2 ${
                        isBoss
                          ? 'bg-amber-950/20 border-amber-500/40'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-bold ${
                              isBoss ? 'text-amber-300' : 'text-cyan-300'
                            }`}
                          >
                            {isBoss ? 'Boshliqqa xabar' : 'Ota-onaga xabar'}
                          </span>
                          <span className="text-slate-400">· {msg.recipientName}</span>
                          {msg.recipientPhone ? (
                            <span className="font-mono text-slate-200 tabular-nums">
                              {msg.recipientPhone}
                            </span>
                          ) : (
                            <span className="text-rose-400">Telefon kiritilmagan</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 tabular-nums">
                          <span
                            className={`text-[10px] font-semibold ${
                              msg.status === 'sent_gateway'
                                ? 'text-emerald-400'
                                : msg.status === 'failed'
                                ? 'text-rose-400'
                                : 'text-amber-300'
                            }`}
                          >
                            {msg.status === 'sent_gateway'
                              ? 'SMS yuborildi'
                              : msg.status === 'failed'
                              ? `Xatolik: ${msg.error || ''}`
                              : 'Tayyor (shlyuz ulanmagan)'}
                          </span>
                          <span className="text-slate-500 font-mono">
                            {formatUzDate(msg.date, todayStr)} {msg.time}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-100 leading-relaxed">{msg.body}</p>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {hasPhone && (
                          <>
                            <a
                              href={buildSmsHref(msg.recipientPhone, msg.body)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              <Send className="w-3 h-3" />
                              <span>SMS yuborish</span>
                            </a>
                            <a
                              href={`tel:${toPhoneHref(msg.recipientPhone)}`}
                              className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-200 text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3" />
                              <span>Qo‘ng‘iroq</span>
                            </a>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span>Nusxalandi</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Nusxa olish</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};
