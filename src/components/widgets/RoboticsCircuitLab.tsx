import React, { useState } from 'react';
import { Cpu, Zap, RefreshCw, Send, CheckCircle2, Play, Sparkles, BookOpen } from 'lucide-react';

interface RoboticsCircuitLabProps {
  onAskTutor: (question: string) => void;
}

interface ComponentItem {
  id: string;
  name: string;
  tag: string;
  icon: string;
  pins: { pin: string; target: string; color: string; desc: string }[];
  arduinoCode: string;
  description: string;
}

const COMPONENTS: ComponentItem[] = [
  {
    id: 'hc-sr04',
    name: 'HC-SR04 Ultratovush Sensori',
    tag: 'Masofa o\'lchash (2cm - 400cm)',
    icon: '📡',
    description:
      'Tovush to\'lqinlari aks-sadosi orqali to\'siqqacha bo\'lgan masofani aniqlaydi. Robot ko\'zi vazifasini bajaradi.',
    pins: [
      { pin: 'VCC', target: 'Arduino 5V', color: 'bg-red-500', desc: '5V doimiy elektr quvvati' },
      { pin: 'TRIG', target: 'Arduino D9 (Digital PWM)', color: 'bg-amber-500', desc: '10µs impuls yuborish' },
      { pin: 'ECHO', target: 'Arduino D10 (Digital)', color: 'bg-blue-500', desc: 'Qaytgan to\'lqinni qabul qilish' },
      { pin: 'GND', target: 'Arduino GND', color: 'bg-slate-700', desc: 'Umumiy yer (Ground)' },
    ],
    arduinoCode: `const int trigPin = 9;
const int echoPin = 10;

void setup() {
  Serial.begin(9600);
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
}

void loop() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);

  long duration = pulseIn(echoPin, HIGH);
  int distanceCm = duration * 0.034 / 2;

  Serial.print("Masofa: ");
  Serial.print(distanceCm);
  Serial.println(" sm");
  delay(200);
}`,
  },
  {
    id: 'sg90',
    name: 'SG90 Micro Servo Motor',
    tag: 'Burchakli harakat (0° - 180°)',
    icon: '🦾',
    description:
      'Robot manipulyatori va datchiklarni kerakli burchakka burish uchun aniq PWM signali orqali boshqariladi.',
    pins: [
      { pin: 'Jigarrang (Brown)', target: 'Arduino GND', color: 'bg-amber-900', desc: 'Yer (GND)' },
      { pin: 'Qizil (Red)', target: 'Arduino 5V', color: 'bg-red-500', desc: '5V Quvvat' },
      { pin: 'To\'q sariq (Orange)', target: 'Arduino D9 (~PWM)', color: 'bg-orange-500', desc: 'PWM boshqaruv signali' },
    ],
    arduinoCode: `#include <Servo.h>

Servo myServo;

void setup() {
  myServo.attach(9); // 9-raqamli PWM piniga ulaymiz
}

void loop() {
  // 0 dan 180 gradusga silliq burish
  for (int pos = 0; pos <= 180; pos += 15) {
    myServo.write(pos);
    delay(100);
  }
  // 180 dan 0 gradusga qaytarish
  for (int pos = 180; pos >= 0; pos -= 15) {
    myServo.write(pos);
    delay(100);
  }
}`,
  },
  {
    id: 'l298n',
    name: 'L298N Dual H-Bridge Motor Drayveri',
    tag: '2 ta DC motor boshqaruvi',
    icon: '⚡',
    description:
      'G\'ildirakli robotlarning ikki motorini oldinga, orqaga va turli tezliklarda aylantirish uchun kuchli drayver.',
    pins: [
      { pin: '12V / VMS', target: 'Batareya (+) 7V-12V', color: 'bg-red-600', desc: 'Motorlar quvvati' },
      { pin: 'GND', target: 'Batareya (-) va Arduino GND', color: 'bg-slate-800', desc: 'Umumiy massa' },
      { pin: '5V Out', target: 'Arduino 5V / VIN', color: 'bg-red-400', desc: 'Arduino ni oziqlantirish' },
      { pin: 'IN1, IN2', target: 'Arduino D4, D5', color: 'bg-cyan-500', desc: 'Chap motor yo\'nalishi' },
      { pin: 'IN3, IN4', target: 'Arduino D6, D7', color: 'bg-teal-500', desc: 'O\'ng motor yo\'nalishi' },
    ],
    arduinoCode: `// Motor A (Chap)
const int in1 = 4;
const int in2 = 5;
// Motor B (O'ng)
const int in3 = 6;
const int in4 = 7;

void setup() {
  pinMode(in1, OUTPUT);
  pinMode(in2, OUTPUT);
  pinMode(in3, OUTPUT);
  pinMode(in4, OUTPUT);
}

void oldinga() {
  digitalWrite(in1, HIGH);
  digitalWrite(in2, LOW);
  digitalWrite(in3, HIGH);
  digitalWrite(in4, LOW);
}

void toxtash() {
  digitalWrite(in1, LOW);
  digitalWrite(in2, LOW);
  digitalWrite(in3, LOW);
  digitalWrite(in4, LOW);
}

void loop() {
  oldinga();
  delay(2000);
  toxtash();
  delay(1000);
}`,
  },
];

export const RoboticsCircuitLab: React.FC<RoboticsCircuitLabProps> = ({ onAskTutor }) => {
  const [selectedComp, setSelectedComp] = useState<ComponentItem>(COMPONENTS[0]);
  const [copied, setCopied] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [simDistance, setSimDistance] = useState(38);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedComp.arduinoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulate = () => {
    setSimRunning(true);
    const interval = setInterval(() => {
      setSimDistance(Math.floor(10 + Math.random() * 80));
    }, 400);
    setTimeout(() => {
      clearInterval(interval);
      setSimRunning(false);
    }, 3200);
  };

  return (
    <div className="bg-slate-900 border border-cyan-500/30 rounded-2xl p-4 md:p-6 shadow-xl shadow-cyan-950/20">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base md:text-lg flex items-center gap-2">
              Arduino Sxema va Kod Laboratoriyasi
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-normal border border-cyan-500/30">
                Interaktiv Sxematexnika
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Sensor va motorlarning Arduino Uno ga ulanish sxemasi hamda C++ kodlari
            </p>
          </div>
        </div>

        {/* Component Selector Tabs */}
        <div className="flex gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
          {COMPONENTS.map((comp) => (
            <button
              key={comp.id}
              onClick={() => setSelectedComp(comp)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 ${
                selectedComp.id === comp.id
                  ? 'bg-cyan-500 text-slate-950 font-semibold shadow-md shadow-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span>{comp.icon}</span>
              <span>{comp.name.split(' ')[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Pinout & Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
        {/* Left: Component Pinout Schematic (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950/70 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between">
              <div>
                <span className="text-2xl mr-2">{selectedComp.icon}</span>
                <span className="font-semibold text-white text-sm">{selectedComp.name}</span>
                <p className="text-xs text-cyan-400 font-mono mt-0.5">{selectedComp.tag}</p>
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">{selectedComp.description}</p>

            {/* Pins Table */}
            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                Ulanish Pinlari (Pinout Guide):
              </div>
              <div className="space-y-2">
                {selectedComp.pins.map((p, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${p.color}`} />
                      <span className="font-mono font-bold text-slate-200">{p.pin}</span>
                    </div>
                    <span className="text-cyan-300 font-mono text-[11px] bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/50">
                      ➔ {p.target}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Simulation / Test */}
          <div className="mt-4 pt-3 border-t border-slate-800">
            {selectedComp.id === 'hc-sr04' ? (
              <div className="bg-cyan-950/30 border border-cyan-500/20 rounded-xl p-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-300 font-medium">Masofa sensori simulyatori:</span>
                  <span className="font-mono text-cyan-300 font-bold">{simDistance} sm</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (simDistance / 100) * 100)}%` }}
                  />
                </div>
                <button
                  onClick={handleSimulate}
                  disabled={simRunning}
                  className="mt-3 w-full py-1.5 px-3 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${simRunning ? 'animate-spin' : ''}`} />
                  {simRunning ? "Masofa o'lchanmoqda..." : "Impuls yuborish (Test Ping)"}
                </button>
              </div>
            ) : (
              <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Ushbu sxema xalqaro Arduino standartlariga 100% mos keladi.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Arduino C++ Code (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                sketch_{selectedComp.id.replace('-', '_')}.ino (Arduino C++)
              </span>
              <button
                onClick={handleCopy}
                className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                {copied ? 'Nusxa olindi!' : 'Kodni nusxalash'}
              </button>
            </div>

            <pre className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 text-cyan-200 text-xs font-mono overflow-x-auto max-h-[300px] leading-relaxed">
              <code>{selectedComp.arduinoCode}</code>
            </pre>
          </div>

          {/* Action buttons with Tutor */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={() =>
                onAskTutor(
                  `${selectedComp.name} sxemasidagi kodni har bir qatorini tushuntirib bering va agar to'siq 15 sm dan yaqinlashsa nima qilish kerakligini ko'rsating.`
                )
              }
              className="px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Sparkles className="w-4 h-4" />
              Ustoz Temurdan tushuntirish so'rash
            </button>

            <button
              onClick={() =>
                onAskTutor(
                  `Men ${selectedComp.name} ishlatib amaliy robot yasamoqchiman. Menga bosqichma-bosqich amaliy topshiriq bering.`
                )
              }
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Amaliy topshiriq olish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
