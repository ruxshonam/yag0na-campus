import { StudentLocation, SeatPosture } from '../types/campus';

export interface RoomMeta {
  id: StudentLocation;
  label: string;
  shortLabel: string;
  teacher?: string;
  color: string;
  hex: number;
  badgeCls: string;
  anchor: [number, number, number];
}

export const CAMPUS_ROOMS: RoomMeta[] = [
  {
    id: 'entering',
    label: "Kirish yo'lagi (Kiryapti)",
    shortLabel: 'Kiryapti',
    color: '#22d3ee',
    hex: 0x22d3ee,
    badgeCls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    anchor: [0, 0, 10.5],
  },
  {
    id: 'reception',
    label: 'Qabulxona (Javlonbek)',
    shortLabel: 'Qabulxona',
    teacher: 'Javlonbek',
    color: '#f59e0b',
    hex: 0xf59e0b,
    badgeCls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    anchor: [0, 0.25, 2.5],
  },
  {
    id: 'robotics_room',
    label: 'Robototexnika & Grafik (Nurasyit)',
    shortLabel: 'Robot/Grafik',
    teacher: 'Nurasyit',
    color: '#38bdf8',
    hex: 0x38bdf8,
    badgeCls: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    anchor: [-4.6, 0.25, -2.5],
  },
  {
    id: 'web_canva_room',
    label: 'Canva & Veb Dasturlash (Ruxshona)',
    shortLabel: 'Canva/Veb',
    teacher: 'Ruxshona',
    color: '#a855f7',
    hex: 0xa855f7,
    badgeCls: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    anchor: [4.6, 0.25, -2.5],
  },
  {
    id: 'ai_lab',
    label: 'AI Laboratoriya',
    shortLabel: 'AI Lab',
    color: '#10b981',
    hex: 0x10b981,
    badgeCls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    anchor: [0, 0.25, -4.6],
  },
  {
    id: 'courtyard',
    label: 'Hovli / Dam olish joyi',
    shortLabel: 'Hovli',
    color: '#84cc16',
    hex: 0x84cc16,
    badgeCls: 'bg-lime-500/15 text-lime-300 border-lime-500/30',
    anchor: [-7.5, 0, 8.2],
  },
  {
    id: 'absent',
    label: 'Tashqarida / Uyida',
    shortLabel: 'Yo\'q',
    color: '#64748b',
    hex: 0x64748b,
    badgeCls: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    anchor: [0, 0, 15.5],
  },
];

export const ROOM_MAP: Record<StudentLocation, RoomMeta> = CAMPUS_ROOMS.reduce((acc, r) => {
  acc[r.id] = r;
  return acc;
}, {} as Record<StudentLocation, RoomMeta>);

export const POSTURE_OPTIONS: Array<{
  id: SeatPosture;
  label: string;
  short: string;
  badgeCls: string;
}> = [
  {
    id: 'sitting_focused',
    label: "Darsda diqqat bilan o'tiribdi",
    short: "O'tiribdi",
    badgeCls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'working_pc',
    label: 'Kompyuterda amaliyot qilyapti',
    short: 'PC da',
    badgeCls: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  },
  {
    id: 'walking',
    label: "Yo'lakda / xonada yuryapti",
    short: 'Yuryapti',
    badgeCls: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  },
  {
    id: 'break',
    label: 'Tanaffusda',
    short: 'Tanaffus',
    badgeCls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  {
    id: 'absent',
    label: 'Darsda emas / Uyida',
    short: 'Yo\'q',
    badgeCls: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
];

export const POSTURE_MAP = POSTURE_OPTIONS.reduce((acc, p) => {
  acc[p.id] = p;
  return acc;
}, {} as Record<SeatPosture, (typeof POSTURE_OPTIONS)[number]>);

// 12 numbered classroom desks (6 in Left Robotics/Design room, 6 in Right Canva/Web room)
export interface DeskPosition {
  seatNumber: number;
  room: StudentLocation;
  x: number;
  z: number;
}

export const CLASSROOM_DESKS: DeskPosition[] = [
  // Left room: Robototexnika & Grafik Dizayn (Nurasyit)
  { seatNumber: 1, room: 'robotics_room', x: -6.2, z: -1.1 },
  { seatNumber: 2, room: 'robotics_room', x: -3.6, z: -1.1 },
  { seatNumber: 3, room: 'robotics_room', x: -6.2, z: -2.8 },
  { seatNumber: 4, room: 'robotics_room', x: -3.6, z: -2.8 },
  { seatNumber: 5, room: 'robotics_room', x: -6.2, z: -4.5 },
  { seatNumber: 6, room: 'robotics_room', x: -3.6, z: -4.5 },
  // Right room: Canva & Veb Dasturlash (Ruxshona)
  { seatNumber: 7, room: 'web_canva_room', x: 3.6, z: -1.1 },
  { seatNumber: 8, room: 'web_canva_room', x: 6.2, z: -1.1 },
  { seatNumber: 9, room: 'web_canva_room', x: 3.6, z: -2.8 },
  { seatNumber: 10, room: 'web_canva_room', x: 6.2, z: -2.8 },
  { seatNumber: 11, room: 'web_canva_room', x: 3.6, z: -4.5 },
  { seatNumber: 12, room: 'web_canva_room', x: 6.2, z: -4.5 },
];
