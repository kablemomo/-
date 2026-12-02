import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Music2, Pause, Play, Timer, Volume2 } from 'lucide-react';
import { LULLABY_TRACKS, musicBoxEngine, type LullabyId } from '../audio/musicBoxEngine';

interface MusicBoxBarProps {
  expandedPanel: boolean;
  onToggleExpanded: () => void;
}

const TIMER_OPTIONS = [
  { minutes: 0, label: 'เปิดต่อเนื่อง' },
  { minutes: 5, label: '5 นาที' },
  { minutes: 15, label: '15 นาที' },
  { minutes: 30, label: '30 นาที' },
];

function formatCountdown(secondsLeft: number): string {
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function MusicBoxBar({ expandedPanel, onToggleExpanded }: MusicBoxBarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [trackId, setTrackId] = useState<LullabyId>('twinkle');
  const [volume, setVolume] = useState(35);
  const [timerMinutes, setTimerMinutes] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const timerIntervalRef = useRef<number | null>(null);

  const activeTrack = LULLABY_TRACKS.find((t) => t.id === trackId) ?? LULLABY_TRACKS[0];

  useEffect(() => {
    return () => {
      musicBoxEngine.stop();
      if (timerIntervalRef.current !== null) {
        window.clearInterval(timerIntervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (timerIntervalRef.current !== null) {
      window.clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (!isPlaying || timerMinutes === 0) {
      setRemainingSeconds(0);
      return;
    }

    const totalSeconds = timerMinutes * 60;
    setRemainingSeconds(totalSeconds);

    timerIntervalRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          musicBoxEngine.stop();
          setIsPlaying(false);
          setTimerMinutes(0);
          return 0;
        }
        const next = prev - 1;
        // Soft 15-second fade out before stopping so child stays asleep
        if (next <= 15) {
          musicBoxEngine.fadeVolumeRatio(next / 15);
        }
        return next;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current !== null) {
        window.clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [isPlaying, timerMinutes]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      musicBoxEngine.stop();
      setIsPlaying(false);
    } else {
      musicBoxEngine.setVolume(volume / 100);
      musicBoxEngine.start(trackId);
      setIsPlaying(true);
    }
  };

  const handleSelectTrack = (id: LullabyId) => {
    setTrackId(id);
    musicBoxEngine.setTrack(id);
    if (!isPlaying) {
      musicBoxEngine.setVolume(volume / 100);
      musicBoxEngine.start(id);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (nextVal: number) => {
    setVolume(nextVal);
    musicBoxEngine.setVolume(nextVal / 100);
  };

  return (
    <aside
      aria-label="เครื่องเล่นกล่องดนตรีกล่อมนอน"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#F4EFE6]/10 bg-[#121624]/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {expandedPanel && (
          <div className="border-b border-[#F4EFE6]/10 py-4">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <p className="mb-2.5 text-xs font-medium text-[#B6B0A4]">
                  ทำนองกล่องดนตรี (Music Box Melody)
                </p>
                <div className="flex flex-wrap gap-2">
                  {LULLABY_TRACKS.map((track) => {
                    const selected = track.id === trackId;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => handleSelectTrack(track.id)}
                        className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-left text-xs transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'border-[#E8B86D]/70 bg-[#E8B86D]/15 text-[#F4EFE6]'
                            : 'border-[#F4EFE6]/10 bg-[#171B2A] text-[#B6B0A4] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                        }`}
                      >
                        {track.nameTh}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1 max-w-xs">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#B6B0A4]">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="h-3.5 w-3.5 text-[#E8B86D]" />
                      <span>ระดับเสียงเบา-ดัง</span>
                    </span>
                    <span className="tabular-nums text-[#F4EFE6]">{volume}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={volume}
                    aria-label="ปรับระดับเสียงกล่องดนตรี"
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    className="lullaby-slider w-full cursor-pointer"
                  />
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs text-[#B6B0A4]">
                    <Timer className="h-3.5 w-3.5 text-[#E8B86D]" />
                    <span>ตั้งเวลาค่อยๆ หรี่เสียงปิด</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {TIMER_OPTIONS.map((opt) => {
                      const active = timerMinutes === opt.minutes;
                      return (
                        <button
                          key={opt.minutes}
                          type="button"
                          onClick={() => setTimerMinutes(opt.minutes)}
                          className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#E8B86D] font-medium text-[#0E111B]'
                              : 'bg-[#171B2A] text-[#B6B0A4] hover:text-[#F4EFE6]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'หยุดเสียงกล่องดนตรี' : 'เล่นเสียงกล่องดนตรี'}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                isPlaying
                  ? 'bg-[#E8B86D] text-[#0E111B] hover:bg-[#eec583]'
                  : 'border border-[#F4EFE6]/15 bg-[#171B2A] text-[#F4EFE6] hover:border-[#E8B86D]/60'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-medium text-[#F4EFE6]">
                <Music2 className={`h-3.5 w-3.5 shrink-0 ${isPlaying ? 'text-[#E8B86D]' : 'text-[#B6B0A4]'}`} />
                <span className="truncate">{activeTrack.nameTh}</span>
              </div>
              <p className="truncate text-xs text-[#B6B0A4]">
                {isPlaying ? 'กำลังบรรเลงกล่องดนตรีเบาๆ' : 'กดเล่นเพื่อเปิดเสียงกล่องดนตรีกล่อมนอน'}
                {isPlaying && remainingSeconds > 0 ? ` · ปิดอัตโนมัติใน ${formatCountdown(remainingSeconds)}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Volume2 className="h-4 w-4 text-[#B6B0A4]" />
              <input
                type="range"
                min={5}
                max={100}
                value={volume}
                aria-label="ระดับเสียงกล่องดนตรี"
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="lullaby-slider w-24 cursor-pointer"
              />
            </div>

            <button
              type="button"
              onClick={onToggleExpanded}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F4EFE6]/12 bg-[#171B2A] px-3 py-1.5 text-xs text-[#F4EFE6] transition-colors hover:border-[#F4EFE6]/25 whitespace-nowrap shrink-0"
            >
              <span>เลือกเพลงและเวลา</span>
              {expandedPanel ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
