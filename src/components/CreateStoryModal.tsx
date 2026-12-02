import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import type { BedtimeStory, StoryCharacter, StoryTheme } from '../types/story';

interface CreateStoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStoryCreated: (story: BedtimeStory) => void;
}

const CHARACTER_OPTIONS: Array<{ id: StoryCharacter; labelTh: string; labelEn: string }> = [
  { id: 'bear', labelTh: 'พี่หมีน้อย', labelEn: 'Little Bear' },
  { id: 'bunny', labelTh: 'กระต่ายน้อย', labelEn: 'Sleepy Bunny' },
  { id: 'owl', labelTh: 'นกฮูกน้อย', labelEn: 'Baby Owl' },
  { id: 'sheep', labelTh: 'แกะน้อยปุยเมฆ', labelEn: 'Cloud Sheep' },
  { id: 'whale', labelTh: 'วาฬสีคราม', labelEn: 'Blue Whale' },
  { id: 'star', labelTh: 'ดาวดวงน้อย', labelEn: 'Tiny Star' },
];

const THEME_OPTIONS: Array<{ id: StoryTheme; labelTh: string; labelEn: string }> = [
  { id: 'clouds', labelTh: 'ล่องลอยบนปุยเมฆ', labelEn: 'Floating Clouds' },
  { id: 'forest', labelTh: 'ป่าสนหิ่งห้อย', labelEn: 'Firefly Forest' },
  { id: 'moon', labelTh: 'คืนพระจันทร์เสี้ยว', labelEn: 'Crescent Moon' },
  { id: 'ocean', labelTh: 'ทะเลดาวอันสงบ', labelEn: 'Quiet Starlit Sea' },
  { id: 'stars', labelTh: 'นับแสงดาวก่อนนอน', labelEn: 'Counting Stars' },
];

const LENGTH_OPTIONS = [
  { pages: 4, label: 'สั้น 2–3 นาที', sub: '4 หน้า' },
  { pages: 6, label: 'กลาง 4 นาที', sub: '6 หน้า' },
  { pages: 9, label: 'ยาว 5–6 นาที', sub: '9 หน้า' },
];

export function CreateStoryModal({ isOpen, onClose, onStoryCreated }: CreateStoryModalProps) {
  const [childName, setChildName] = useState('');
  const [character, setCharacter] = useState<StoryCharacter>('bear');
  const [theme, setTheme] = useState<StoryTheme>('clouds');
  const [pageCount, setPageCount] = useState(9);
  const [customNote, setCustomNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!childName.trim()) {
      setErrorMessage('กรุณากรอกชื่อน้องก่อนเริ่มสร้างนิทาน');
      return;
    }

    setErrorMessage(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/stories/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childName: childName.trim(),
          character,
          theme,
          pageCount,
          customNote: customNote.trim(),
        }),
      });

      const payload = (await response.json()) as { story?: BedtimeStory; error?: string };

      if (!response.ok || !payload.story) {
        throw new Error(payload.error || 'เกิดข้อผิดพลาดในการสร้างนิทาน กรุณาลองใหม่อีกครั้ง');
      }

      onStoryCreated(payload.story);
      setChildName('');
      setCustomNote('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'ไม่สามารถสร้างนิทานได้ในขณะนี้');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-story-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070910]/80 p-4 backdrop-blur-sm"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#F4EFE6]/12 bg-[#171B2A] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-[#E8B86D]">แต่งนิทานเฉพาะตัวด้วย AI · ไทย &amp; English</p>
            <h2 id="create-story-title" className="mt-1 font-display text-2xl font-medium text-[#F4EFE6]">
              สร้างนิทานก่อนนอนเรื่องใหม่
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGenerating}
            aria-label="ปิดหน้าต่าง"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#F4EFE6]/10 text-[#B6B0A4] transition-colors hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="child-name-input" className="block text-sm font-medium text-[#F4EFE6]">
              ชื่อของเด็ก (ตัวเอกในนิทาน)
            </label>
            <input
              id="child-name-input"
              type="text"
              maxLength={40}
              value={childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder="เช่น น้องข้าวปั้น หรือ Emma"
              className="mt-2 w-full rounded-xl border border-[#F4EFE6]/14 bg-[#0E111B] px-4 py-3 text-sm text-[#F4EFE6] placeholder-[#B6B0A4]/50 focus:border-[#E8B86D] focus:outline-none"
              disabled={isGenerating}
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#F4EFE6]">เพื่อนร่วมเดินทางในความฝัน</span>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CHARACTER_OPTIONS.map((item) => {
                const active = character === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setCharacter(item.id)}
                    className={`min-h-[44px] rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#E8B86D] bg-[#E8B86D]/14 text-[#F4EFE6]'
                        : 'border-[#F4EFE6]/10 bg-[#0E111B]/70 text-[#B6B0A4] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    <span className="block text-xs font-medium">{item.labelTh}</span>
                    <span className="block text-[11px] opacity-75">{item.labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#F4EFE6]">บรรยากาศของเรื่อง</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {THEME_OPTIONS.map((item) => {
                const active = theme === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setTheme(item.id)}
                    className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'border-[#E8B86D] bg-[#E8B86D]/14 text-[#F4EFE6]'
                        : 'border-[#F4EFE6]/10 bg-[#0E111B]/70 text-[#B6B0A4] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    {item.labelTh}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#F4EFE6]">ความยาวนิทาน</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {LENGTH_OPTIONS.map((opt) => {
                const active = pageCount === opt.pages;
                return (
                  <button
                    key={opt.pages}
                    type="button"
                    disabled={isGenerating}
                    onClick={() => setPageCount(opt.pages)}
                    className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-[#E8B86D] bg-[#E8B86D]/16 text-[#F4EFE6]'
                        : 'border-[#F4EFE6]/10 bg-[#0E111B]/70 text-[#B6B0A4] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    <span className="block text-xs font-medium whitespace-nowrap">{opt.label}</span>
                    <span className="block text-[11px] opacity-75 tabular-nums">{opt.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="custom-note-input" className="block text-sm font-medium text-[#F4EFE6]">
              สิ่งที่อยากใส่เพิ่ม (ไม่บังคับ)
            </label>
            <input
              id="custom-note-input"
              type="text"
              maxLength={120}
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="เช่น ชอบกอดผ้าห่มผืนโปรด หรือเพิ่งหัดแปรงฟันเอง"
              className="mt-2 w-full rounded-xl border border-[#F4EFE6]/14 bg-[#0E111B] px-3.5 py-2.5 text-sm text-[#F4EFE6] placeholder-[#B6B0A4]/50 focus:border-[#E8B86D] focus:outline-none"
              disabled={isGenerating}
            />
          </div>

          {errorMessage && (
            <div role="alert" className="rounded-xl border border-[#E58D7A]/40 bg-[#E58D7A]/10 px-4 py-3 text-xs text-[#F7CFC6]">
              {errorMessage}
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isGenerating}
              className="min-h-[44px] rounded-xl px-4 py-2 text-sm text-[#B6B0A4] transition-colors hover:text-[#F4EFE6] disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={isGenerating}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#E8B86D] px-6 py-2.5 text-sm font-semibold text-[#0E111B] transition-colors hover:bg-[#eec583] disabled:opacity-70 whitespace-nowrap shrink-0"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>กำลังแต่งนิทาน 2 ภาษา...</span>
                </>
              ) : (
                <span>แต่งนิทานเรื่องนี้</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
