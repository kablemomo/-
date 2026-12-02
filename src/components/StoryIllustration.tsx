import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type {
  ReadingLanguageMode,
  SceneMood,
  SceneVariant,
  StoryCharacter,
  StoryTheme,
  VocabularyItem,
} from '../types/story';

interface StoryIllustrationProps {
  imageSrc?: string;
  alt: string;
  character: StoryCharacter;
  theme: StoryTheme;
  sceneMood?: SceneMood;
  sceneVariant?: SceneVariant;
  caption?: string;
  animateScene?: boolean;
  vocabulary?: VocabularyItem[];
  languageMode?: ReadingLanguageMode;
  activeWordId?: string | null;
  onWordClick?: (word: VocabularyItem) => void;
  className?: string;
}

const SKY_GRADIENTS: Record<SceneMood, [string, string, string]> = {
  twilight: ['#2D2954', '#1B2447', '#0E1324'],
  moonrise: ['#1E284D', '#151E3B', '#0C1020'],
  starlight: ['#131B38', '#0E142B', '#080B18'],
  dreaming: ['#0E142C', '#0A0E20', '#060812'],
};

const THEME_ACCENT: Record<StoryTheme, string> = {
  clouds: '#F0C679',
  forest: '#9CC494',
  moon: '#F3D08A',
  ocean: '#89B8D8',
  stars: '#E8B86D',
};

function CharacterArt({
  character,
  accent,
  sleeping = false,
  yOffset = 0,
}: {
  character: StoryCharacter;
  accent: string;
  sleeping?: boolean;
  yOffset?: number;
}) {
  const eyeLeft = sleeping ? 'M -14 -16 Q -10 -12.5 -6 -16' : 'M -14 -18 Q -10 -14.5 -6 -18';
  const eyeRight = sleeping ? 'M 6 -16 Q 10 -12.5 14 -16' : 'M 6 -18 Q 10 -14.5 14 -18';

  switch (character) {
    case 'bear':
      return (
        <g transform={`translate(200, ${178 + yOffset})`}>
          <ellipse cx="0" cy="48" rx="36" ry="8" fill="#070912" opacity="0.35" />
          <circle cx="-24" cy="-32" r="11.5" fill="#8C6449" />
          <circle cx="24" cy="-32" r="11.5" fill="#8C6449" />
          <circle cx="-24" cy="-32" r="5.5" fill="#CCA080" />
          <circle cx="24" cy="-32" r="5.5" fill="#CCA080" />
          <ellipse cx="0" cy="18" rx="34" ry="31" fill="#7D583F" />
          {/* Soft striped pajamas accent */}
          <path d="M -28 8 Q 0 15 28 8 L 28 24 Q 0 30 -28 24 Z" fill="#9BB5C9" opacity="0.72" />
          <path d="M -26 15 Q 0 21 26 15" stroke="#EAE2D2" strokeWidth="2.5" fill="none" opacity="0.65" />
          {/* Cozy scarf */}
          <path d="M -21 1 Q 0 9 21 1" stroke="#E8B86D" strokeWidth="6" fill="none" strokeLinecap="round" opacity="0.88" />
          <circle cx="0" cy="-14" r="28" fill="#956C50" />
          <ellipse cx="0" cy="-5" rx="14.5" ry="11.5" fill="#DEC1A6" />
          <ellipse cx="-14" cy="-8" rx="4.5" ry="2.8" fill="#D98B7C" opacity="0.42" />
          <ellipse cx="14" cy="-8" rx="4.5" ry="2.8" fill="#D98B7C" opacity="0.42" />
          <ellipse cx="0" cy="-9.5" rx="4.5" ry="3.2" fill="#2A1D17" />
          <path d={eyeLeft} stroke="#2A1D17" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <path d={eyeRight} stroke="#2A1D17" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <path d="M -3.5 -3 Q 0 0 3.5 -3" stroke="#2A1D17" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {/* Glowing honey lantern */}
          <circle cx="40" cy="14" r="22" fill={accent} opacity="0.14" />
          <circle cx="40" cy="14" r="11" fill={accent} opacity="0.28" />
          <rect x="34" y="6" width="12" height="15" rx="4" fill={accent} opacity="0.92" />
          <rect x="33" y="21" width="14" height="3" rx="1.5" fill="#4B3829" />
        </g>
      );
    case 'bunny':
      return (
        <g transform={`translate(200, ${178 + yOffset})`}>
          <ellipse cx="0" cy="42" rx="30" ry="7" fill="#070912" opacity="0.32" />
          <ellipse cx="-11" cy="-48" rx="7.5" ry="23" transform="rotate(-10 -11 -48)" fill="#EFE8DA" />
          <ellipse cx="11" cy="-48" rx="7.5" ry="23" transform="rotate(10 11 -48)" fill="#EFE8DA" />
          <ellipse cx="-11" cy="-48" rx="3.4" ry="14" transform="rotate(-10 -11 -48)" fill="#DFB5AA" />
          <ellipse cx="11" cy="-48" rx="3.4" ry="14" transform="rotate(10 11 -48)" fill="#DFB5AA" />
          <ellipse cx="0" cy="16" rx="28" ry="26" fill="#E7E0D0" />
          <circle cx="0" cy="-14" r="22.5" fill="#F2ECE0" />
          <path d="M -18 5 Q 0 13 18 5" stroke={accent} strokeWidth="7.5" fill="none" strokeLinecap="round" />
          <path d="M 10 8 L 16 22" stroke={accent} strokeWidth="6" fill="none" strokeLinecap="round" />
          <ellipse cx="-11" cy="-9" rx="4" ry="2.4" fill="#E09992" opacity="0.45" />
          <ellipse cx="11" cy="-9" rx="4" ry="2.4" fill="#E09992" opacity="0.45" />
          <path d="M -11 -16 Q -7 -13 -3 -16" stroke="#3B332E" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <path d="M 3 -16 Q 7 -13 11 -16" stroke="#3B332E" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <circle cx="0" cy="-10" r="2.5" fill="#CF8D85" />
        </g>
      );
    case 'owl':
      return (
        <g transform={`translate(200, ${176 + yOffset})`}>
          <ellipse cx="0" cy="4" rx="29" ry="34" fill="#8C7158" />
          <ellipse cx="0" cy="10" rx="19" ry="23" fill="#E1D4C2" />
          <path d="M -8 4 Q -4 8 0 4 Q 4 8 8 4" stroke="#B69D82" strokeWidth="1.6" fill="none" />
          <path d="M -10 14 Q -5 18 0 14 Q 5 18 10 14" stroke="#B69D82" strokeWidth="1.6" fill="none" />
          <circle cx="-10" cy="-10" r="10" fill="#F7F2E8" />
          <circle cx="10" cy="-10" r="10" fill="#F7F2E8" />
          <path d="M -14 -10 Q -10 -7 -6 -10" stroke="#241F1C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M 6 -10 Q 10 -7 14 -10" stroke="#241F1C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <polygon points="0,-6 -4,-1 4,-1" fill={accent} />
          <ellipse cx="-24" cy="8" rx="8" ry="18" transform="rotate(14 -24 8)" fill="#7A614A" />
          <ellipse cx="24" cy="8" rx="8" ry="18" transform="rotate(-14 24 8)" fill="#7A614A" />
        </g>
      );
    case 'sheep':
      return (
        <g transform={`translate(200, ${172 + yOffset})`}>
          <ellipse cx="0" cy="28" rx="70" ry="20" fill="#F4EFE6" opacity="0.2" />
          <circle cx="-24" cy="4" r="17" fill="#EDE7DA" />
          <circle cx="-8" cy="-8" r="19" fill="#F7F2E8" />
          <circle cx="8" cy="-6" r="19" fill="#F7F2E8" />
          <circle cx="23" cy="5" r="16" fill="#EDE7DA" />
          <circle cx="-13" cy="15" r="16" fill="#EDE7DA" />
          <circle cx="11" cy="15" r="16" fill="#EDE7DA" />
          <ellipse cx="24" cy="2" rx="14" ry="12" fill="#DBCDBB" />
          <ellipse cx="14" cy="-6" rx="7.5" ry="4.2" transform="rotate(-25 14 -6)" fill="#C9B7A2" />
          <ellipse cx="28" cy="6" rx="3.4" ry="2" fill="#DE9A90" opacity="0.45" />
          <path d="M 21 0 Q 25 3 29 0" stroke="#3B332E" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      );
    case 'whale':
      return (
        <g transform={`translate(200, ${180 + yOffset})`}>
          <path
            d="M -60 8 C -60 -24, 18 -30, 50 -4 C 62 5, 70 -9, 78 -18 C 76 -2, 72 9, 58 15 C 24 30, -60 28, -60 8 Z"
            fill="#497094"
          />
          <path d="M -50 12 C -26 24, 18 24, 44 12" stroke="#AED1E8" strokeWidth="4" fill="none" opacity="0.6" />
          <circle cx="-28" cy="-8" r="2" fill="#AED1E8" opacity="0.45" />
          <circle cx="-14" cy="-12" r="2.5" fill="#AED1E8" opacity="0.35" />
          <path d="M -34 0 Q -30 3.5 -26 0" stroke="#182636" strokeWidth="2.3" fill="none" strokeLinecap="round" />
          <circle cx="-66" cy="-15" r="9" fill={accent} opacity="0.22" />
          <circle cx="-66" cy="-15" r="3.8" fill={accent} opacity="0.88" />
        </g>
      );
    case 'star':
    default:
      return (
        <g transform={`translate(200, ${168 + yOffset})`}>
          <circle cx="0" cy="0" r="56" fill={accent} opacity="0.1" />
          <circle cx="0" cy="0" r="38" fill={accent} opacity="0.18" />
          <path
            d="M 0 -31 L 9 -10 L 31 -8 L 14 7.5 L 19 30 L 0 18 L -19 30 L -14 7.5 L -31 -8 L -9 -10 Z"
            fill={accent}
          />
          <ellipse cx="-10" cy="3" rx="3.2" ry="2" fill="#D98370" opacity="0.48" />
          <ellipse cx="10" cy="3" rx="3.2" ry="2" fill="#D98370" opacity="0.48" />
          <path d="M -9 -2 Q -6 1.5 -3 -2" stroke="#2D2212" strokeWidth="2.1" fill="none" strokeLinecap="round" />
          <path d="M 3 -2 Q 6 1.5 9 -2" stroke="#2D2212" strokeWidth="2.1" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

function PineTree({ x, baseY, height, color }: { x: number; baseY: number; height: number; color: string }) {
  const w = height * 0.34;
  return (
    <g>
      <rect x={x - 3} y={baseY - 12} width="6" height="16" fill="#231D1A" />
      <polygon points={`${x},${baseY - height} ${x - w * 0.68},${baseY - height * 0.46} ${x + w * 0.68},${baseY - height * 0.46}`} fill={color} />
      <polygon points={`${x},${baseY - height * 0.72} ${x - w * 0.86},${baseY - height * 0.22} ${x + w * 0.86},${baseY - height * 0.22}`} fill={color} />
      <polygon points={`${x},${baseY - height * 0.44} ${x - w},${baseY - 4} ${x + w},${baseY - 4}`} fill={color} />
    </g>
  );
}

function SceneEnvironment({
  variant,
  theme,
  accent,
  animateScene,
}: {
  variant?: SceneVariant;
  theme: StoryTheme;
  accent: string;
  animateScene: boolean;
}) {
  const floatCls = animateScene ? 'bedtime-float' : '';
  const swayCls = animateScene ? 'bedtime-sway' : '';
  const driftCls = animateScene ? 'cloud-drift' : '';
  const glowCls = animateScene ? 'firefly-glow' : '';

  // Cabin / indoor cozy scenes
  if (variant === 'cabin-prep' || variant === 'bedroom-lantern' || variant === 'cozy-quilt') {
    return (
      <g>
        <rect x="0" y="0" width="400" height="300" fill="#1C1724" opacity="0.52" />
        {/* Subtle wooden wall planks */}
        <line x1="0" y1="60" x2="400" y2="60" stroke="#2D231E" strokeWidth="1" opacity="0.45" />
        <line x1="0" y1="120" x2="400" y2="120" stroke="#2D231E" strokeWidth="1" opacity="0.45" />
        <line x1="0" y1="180" x2="400" y2="180" stroke="#2D231E" strokeWidth="1" opacity="0.45" />
        {/* Moonlit window with soft light rays */}
        <polygon points="44,148 156,148 210,255 15,255" fill="#F0CA86" opacity="0.06" />
        <rect x="44" y="40" width="112" height="108" rx="10" fill="#101933" stroke="#574131" strokeWidth="6" />
        <line x1="100" y1="40" x2="100" y2="148" stroke="#574131" strokeWidth="4" />
        <line x1="44" y1="94" x2="156" y2="94" stroke="#574131" strokeWidth="4" />
        <circle cx="128" cy="66" r="19" fill="#F0CA86" opacity="0.16" />
        <circle cx="128" cy="66" r="10.5" fill="#F4D392" opacity="0.9" />
        <circle cx="72" cy="70" r="1.6" fill="#F4EFE6" className={glowCls} />
        <circle cx="84" cy="116" r="2" fill="#E8B86D" className={glowCls} />

        {/* Wooden floor & lush patchwork quilt */}
        <rect x="0" y="224" width="400" height="76" fill="#2B2019" />
        <path d="M 100 232 Q 200 180 315 232 L 315 272 L 100 272 Z" fill="#3B4D6B" />
        <path d="M 128 228 Q 200 202 288 228" stroke="#E8B86D" strokeWidth="3" fill="none" opacity="0.48" />
        <path d="M 148 248 Q 200 234 268 248" stroke="#9BB5C9" strokeWidth="2.2" fill="none" opacity="0.35" />

        {/* Warm glowing bedside lantern */}
        <g transform="translate(328, 198)">
          <circle cx="0" cy="0" r="46" fill="#E8B86D" opacity="0.14" className={glowCls} />
          <circle cx="0" cy="0" r="24" fill="#F0CA86" opacity="0.24" className={glowCls} />
          <rect x="-10" y="-12" width="20" height="26" rx="6" fill="#E8B86D" opacity="0.9" />
          <rect x="-12" y="14" width="24" height="5" rx="2" fill="#4D3B2C" />
        </g>
      </g>
    );
  }

  // Forest / firefly / hollow scenes
  if (
    variant === 'mossy-path' ||
    variant === 'firefly-dance' ||
    variant === 'forest-hollow' ||
    variant === 'branch-perch' ||
    variant === 'night-blossoms' ||
    theme === 'forest'
  ) {
    return (
      <g>
        {/* Layered misty ridges */}
        <path d="M 0 175 Q 90 144 210 168 T 400 162 L 400 240 L 0 240 Z" fill="#131E29" opacity="0.85" />
        <PineTree x={58} baseY={238} height={142} color="#152328" />
        <PineTree x={112} baseY={240} height={162} color="#1B2D30" />
        <PineTree x={302} baseY={240} height={154} color="#152328" />
        <PineTree x={356} baseY={240} height={128} color="#1B2D30" />

        {variant === 'branch-perch' || variant === 'night-blossoms' ? (
          <g>
            <path d="M -10 202 Q 160 182 375 208" stroke="#473A31" strokeWidth="12" fill="none" strokeLinecap="round" />
            <path d="M 10 200 Q 165 180 350 203" stroke="#5A6C4A" strokeWidth="3.5" fill="none" opacity="0.55" />
            {/* Night blossoms */}
            {[
              { x: 76, y: 188, r: 7 },
              { x: 98, y: 184, r: 6 },
              { x: 292, y: 194, r: 7.5 },
              { x: 314, y: 187, r: 5.5 },
              { x: 142, y: 188, r: 5 },
            ].map((b, idx) => (
              <g key={idx} transform={`translate(${b.x}, ${b.y})`}>
                <circle cx="0" cy="0" r={b.r * 1.9} fill="#F4EFE6" opacity="0.14" />
                <circle cx="0" cy="0" r={b.r} fill="#F7F1E3" opacity="0.92" />
                <circle cx="0" cy="0" r={b.r * 0.35} fill="#E8B86D" />
              </g>
            ))}
          </g>
        ) : null}

        {variant === 'forest-hollow' ? (
          <g>
            <rect x="36" y="66" width="72" height="180" rx="18" fill="#2C221D" />
            <ellipse cx="72" cy="154" rx="20" ry="28" fill="#463426" />
            <circle cx="72" cy="158" r="24" fill="#E8B86D" opacity="0.18" />
          </g>
        ) : null}

        {/* Rolling mossy floor + soft mist */}
        <path d="M 0 226 Q 110 204 215 224 T 400 218 L 400 300 L 0 300 Z" fill="#1B2C25" />
        <path d="M 0 216 Q 140 198 280 215 T 400 210" stroke="#9DC2AD" strokeWidth="8" fill="none" opacity="0.09" className={driftCls} />

        {/* Luminous firefly halos */}
        <g className={glowCls}>
          {[
            { x: 96, y: 176, r: 3.2 },
            { x: 148, y: 134, r: 2.6 },
            { x: 256, y: 152, r: 3.4 },
            { x: 302, y: 184, r: 2.8 },
            { x: 176, y: 198, r: 2.4 },
            { x: 64, y: 146, r: 2.2 },
          ].map((f, idx) => (
            <g key={idx}>
              <circle cx={f.x} cy={f.y} r={f.r * 4.5} fill="#E8B86D" opacity="0.18" />
              <circle cx={f.x} cy={f.y} r={f.r} fill="#FCE3A6" />
            </g>
          ))}
        </g>
      </g>
    );
  }

  // Ocean / aurora / jellyfish scenes
  if (variant === 'ocean-glide' || variant === 'aurora-ribbons' || variant === 'jellyfish-glow' || theme === 'ocean') {
    return (
      <g>
        {/* Aurora sky ribbons */}
        <g className={driftCls} opacity="0.62">
          <path d="M -20 88 Q 95 44 215 80 T 420 66" stroke="#E8B86D" strokeWidth="18" fill="none" strokeLinecap="round" opacity="0.28" />
          <path d="M -20 116 Q 125 74 245 106 T 420 94" stroke="#7FAAC7" strokeWidth="22" fill="none" strokeLinecap="round" opacity="0.26" />
        </g>

        {/* Ocean water + soft moonbeam slant */}
        <polygon points="280,82 350,82 260,295 140,295" fill="#F0CA86" opacity="0.05" />
        <path d="M 0 212 Q 100 198 200 214 T 400 212 L 400 300 L 0 300 Z" fill="#13253D" />
        <path d="M 0 244 Q 90 232 180 244 T 360 244 T 420 244" stroke="#89B8D8" strokeWidth="2.5" fill="none" opacity="0.34" className={driftCls} />

        {/* Glowing jellyfish lanterns */}
        <g className={floatCls}>
          <circle cx="76" cy="242" r="18" fill="#E8B86D" opacity="0.16" />
          <path d="M 66 242 Q 76 230 86 242 Z" fill="#F4D392" opacity="0.86" />
          <line x1="71" y1="242" x2="70" y2="258" stroke="#F4D392" strokeWidth="1.4" opacity="0.6" />
          <line x1="76" y1="242" x2="76" y2="262" stroke="#F4D392" strokeWidth="1.4" opacity="0.6" />
          <line x1="81" y1="242" x2="82" y2="257" stroke="#F4D392" strokeWidth="1.4" opacity="0.6" />

          <circle cx="324" cy="236" r="20" fill="#7FAAC7" opacity="0.18" />
          <path d="M 313 236 Q 324 223 335 236 Z" fill="#BEE2F5" opacity="0.85" />
          <line x1="319" y1="236" x2="318" y2="254" stroke="#BEE2F5" strokeWidth="1.4" opacity="0.58" />
          <line x1="324" y1="236" x2="324" y2="258" stroke="#BEE2F5" strokeWidth="1.4" opacity="0.58" />
          <line x1="329" y1="236" x2="330" y2="253" stroke="#BEE2F5" strokeWidth="1.4" opacity="0.58" />
        </g>
      </g>
    );
  }

  // Lake / paper boat / dock scenes
  if (variant === 'paper-fold' || variant === 'mirror-lake' || variant === 'star-ripples' || variant === 'lakeside-dock' || theme === 'moon') {
    return (
      <g>
        <path d="M 0 182 Q 95 148 195 174 T 400 170 L 400 212 L 0 212 Z" fill="#151D34" />
        <rect x="0" y="204" width="400" height="96" fill="#101A31" />
        {/* Shimmering star reflection in mirror lake */}
        <circle cx="316" cy="248" r="18" fill="#F0CA86" opacity="0.1" />
        <ellipse cx="316" cy="250" rx="18" ry="4" fill="#F0CA86" opacity="0.22" />
        <ellipse cx="200" cy="226" rx="102" ry="13" stroke="#E8B86D" strokeWidth="1.6" fill="none" opacity="0.32" className={driftCls} />
        <ellipse cx="200" cy="233" rx="146" ry="19" stroke="#F4EFE6" strokeWidth="1.1" fill="none" opacity="0.18" />

        {/* Paper boat with warm reflection */}
        <g transform="translate(200, 214)" className={swayCls}>
          <polygon points="-46,0 46,0 27,19 -27,19" fill="#F2EAD9" />
          <polygon points="-16,0 0,-24 19,0" fill="#DFD4BE" />
        </g>

        {variant === 'lakeside-dock' ? (
          <g>
            <rect x="0" y="242" width="124" height="14" rx="4" fill="#4A3A2E" />
            <circle cx="96" cy="232" r="22" fill={accent} opacity="0.18" className={glowCls} />
            <circle cx="96" cy="232" r="7.5" fill={accent} opacity="0.92" className={glowCls} />
          </g>
        ) : null}
      </g>
    );
  }

  // Cloud / sky / meadow / starlight scenes
  return (
    <g>
      <g className={driftCls}>
        <ellipse cx="96" cy="184" rx="64" ry="20" fill={variant === 'warm-cloud' ? '#E8B86D' : '#F4EFE6'} opacity="0.18" />
        <ellipse cx="298" cy="166" rx="70" ry="22" fill="#F4EFE6" opacity="0.16" />
      </g>
      <g className={floatCls}>
        <ellipse cx="200" cy="212" rx="98" ry="28" fill={variant === 'warm-cloud' ? '#F0CA86' : '#EAE4D7'} opacity="0.26" />
        <ellipse cx="170" cy="204" rx="42" ry="18" fill="#F7F2E8" opacity="0.22" />
        <ellipse cx="230" cy="206" rx="40" ry="17" fill="#F7F2E8" opacity="0.22" />
      </g>
      <path d="M 0 242 Q 120 214 230 234 T 400 226 L 400 300 L 0 300 Z" fill="#151C30" opacity="0.92" />
      {/* Meadow night blossoms */}
      <circle cx="64" cy="256" r="2.6" fill="#E8B86D" opacity="0.7" />
      <circle cx="118" cy="248" r="2.2" fill="#F4EFE6" opacity="0.65" />
      <circle cx="312" cy="252" r="2.8" fill="#E8B86D" opacity="0.7" />
    </g>
  );
}

function SceneVocabularyPins({
  vocabulary,
  languageMode = 'bilingual',
  activeWordId,
  onWordClick,
}: {
  vocabulary?: VocabularyItem[];
  languageMode?: ReadingLanguageMode;
  activeWordId?: string | null;
  onWordClick?: (word: VocabularyItem) => void;
}) {
  if (!vocabulary || vocabulary.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {vocabulary.map((word) => {
        const isActive = activeWordId === word.id;
        const label =
          languageMode === 'en'
            ? word.wordEn
            : languageMode === 'th'
              ? word.wordTh
              : `${word.wordTh} (${word.wordEn})`;

        return (
          <button
            key={word.id}
            type="button"
            onClick={() => onWordClick?.(word)}
            aria-label={`ฟังคำศัพท์ ${word.wordTh} ${word.wordEn}`}
            style={{
              left: `${word.x}%`,
              top: `${word.y}%`,
            }}
            className={`group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs sm:text-sm font-medium backdrop-blur-md transition-all duration-200 ease-out whitespace-nowrap origin-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8B86D] ${
              isActive
                ? 'z-30 scale-[1.22] border-[#E8B86D] bg-[#252C44]/95 text-[#F7E3BA] shadow-xl shadow-[#E8B86D]/25'
                : 'z-10 border-[#E8B86D]/45 bg-[#0E111B]/85 text-[#F4EFE6] shadow-md shadow-black/35 hover:z-30 hover:scale-[1.22] hover:border-[#E8B86D] hover:bg-[#1E253D]/95 hover:text-[#F7E3BA] hover:shadow-xl hover:shadow-[#E8B86D]/25 focus-visible:z-30 focus-visible:scale-[1.22]'
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 ${
                isActive ? 'bg-[#E8B86D]/25 text-[#F7E3BA]' : 'bg-[#E8B86D]/15 text-[#E8B86D] group-hover:bg-[#E8B86D]/25 group-hover:text-[#F7E3BA]'
              }`}
            >
              <Volume2 className="h-4 w-4 shrink-0" />
            </span>
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function StoryIllustration({
  imageSrc,
  alt,
  character,
  theme,
  sceneMood = 'starlight',
  sceneVariant,
  caption,
  animateScene = false,
  vocabulary,
  languageMode = 'bilingual',
  activeWordId,
  onWordClick,
  className = '',
}: StoryIllustrationProps) {
  const [imgError, setImgError] = useState(false);

  if (imageSrc && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#111524] ${className}`}>
        <img
          src={imageSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-transform duration-700 ${
            animateScene ? 'bedtime-ken-burns' : 'scale-[1.05]'
          }`}
        />

        {/* Soft warm starlight & firefly atmosphere over painted scenes */}
        {animateScene && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <span className="firefly-glow absolute left-[16%] top-[22%] h-2 w-2 rounded-full bg-[#FCE3A6]/80 blur-[0.5px]" />
            <span
              className="firefly-glow absolute left-[74%] top-[28%] h-2.5 w-2.5 rounded-full bg-[#E8B86D]/75 blur-[0.5px]"
              style={{ animationDelay: '1.6s' }}
            />
            <span
              className="firefly-glow absolute left-[48%] top-[16%] h-1.5 w-1.5 rounded-full bg-[#F4EFE6]/75"
              style={{ animationDelay: '2.8s' }}
            />
            <span
              className="firefly-glow absolute left-[28%] top-[68%] h-1.5 w-1.5 rounded-full bg-[#E8B86D]/70"
              style={{ animationDelay: '3.6s' }}
            />
            <span
              className="firefly-glow absolute left-[82%] top-[62%] h-2 w-2 rounded-full bg-[#FCE3A6]/70"
              style={{ animationDelay: '0.9s' }}
            />
          </div>
        )}

        {/* Warm midnight vignette + inner hairline frame so paintings blend effortlessly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E111B]/72 via-transparent to-[#0E111B]/18 ring-1 ring-inset ring-[#F4EFE6]/10"
        />

        <SceneVocabularyPins
          vocabulary={vocabulary}
          languageMode={languageMode}
          activeWordId={activeWordId}
          onWordClick={onWordClick}
        />

        {caption && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-5 py-4">
            <p className="text-xs text-[#F4EFE6]/90 drop-shadow-sm">{caption}</p>
          </div>
        )}
      </div>
    );
  }

  const [skyTop, skyMid, skyBottom] = SKY_GRADIENTS[sceneMood];
  const accent = THEME_ACCENT[theme];
  const gradId = `sky-${character}-${theme}-${sceneMood}-${sceneVariant ?? 'default'}`;
  const moonGlowId = `moon-glow-${gradId}`;
  const isSleeping = sceneVariant === 'deep-slumber' || sceneVariant === 'cloud-nest' || sceneVariant === 'cozy-quilt' || sceneMood === 'dreaming';

  return (
    <div className={`relative overflow-hidden bg-[#111524] ${className}`}>
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label={alt}
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="55%" stopColor={skyMid} />
            <stop offset="100%" stopColor={skyBottom} />
          </linearGradient>
          <radialGradient id={moonGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F5D796" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#E8B86D" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#E8B86D" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill={`url(#${gradId})`} />

        {/* Soft starry sky */}
        <g className={animateScene ? 'star-twinkle' : ''}>
          <circle cx="52" cy="44" r="1.9" fill="#F4EFE6" opacity="0.78" />
          <circle cx="118" cy="72" r="1.6" fill="#E8B86D" opacity="0.86" />
          <circle cx="186" cy="34" r="1.7" fill="#F4EFE6" opacity="0.64" />
          <circle cx="256" cy="62" r="2.2" fill="#E8B86D" opacity="0.82" />
          <circle cx="348" cy="48" r="1.5" fill="#F4EFE6" opacity="0.72" />
          <circle cx="86" cy="116" r="1.4" fill="#F4EFE6" opacity="0.52" />
          <circle cx="218" cy="96" r="1.3" fill="#F4EFE6" opacity="0.46" />
          <circle cx="372" cy="108" r="1.6" fill="#E8B86D" opacity="0.58" />
        </g>

        {/* Warm glowing crescent moon */}
        <circle cx="308" cy="74" r="56" fill={`url(#${moonGlowId})`} />
        <path
          d="M 316 50 A 24 24 0 1 0 328 92 A 20 20 0 1 1 316 50 Z"
          fill="#F5D796"
          opacity="0.95"
        />

        <SceneEnvironment variant={sceneVariant} theme={theme} accent={accent} animateScene={animateScene} />

        <g className={animateScene ? 'bedtime-float' : ''}>
          <CharacterArt
            character={character}
            accent={accent}
            sleeping={isSleeping}
            yOffset={sceneVariant === 'floating-sky' ? -18 : sceneVariant === 'moon-pillow' ? -10 : 0}
          />
        </g>

        {isSleeping && (
          <g fill="#F0CA86" opacity="0.72" fontSize="14" fontFamily="serif">
            <text x="242" y="132">z</text>
            <text x="256" y="117" fontSize="10.5">z</text>
          </g>
        )}
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#F4EFE6]/10"
      />

      <SceneVocabularyPins
        vocabulary={vocabulary}
        languageMode={languageMode}
        activeWordId={activeWordId}
        onWordClick={onWordClick}
      />

      {caption && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#0E111B]/80 to-transparent px-5 py-4">
          <p className="text-xs text-[#F4EFE6]/90">{caption}</p>
        </div>
      )}
    </div>
  );
}

export function NightSkyBackdrop({ illustrated = true }: { illustrated?: boolean }) {
  const [backdropFailed, setBackdropFailed] = useState(false);

  const stars = [
    { top: '8%', left: '12%', size: 2, delay: '0s' },
    { top: '14%', left: '34%', size: 1.5, delay: '1.4s' },
    { top: '10%', left: '68%', size: 2.2, delay: '0.7s' },
    { top: '20%', left: '84%', size: 1.5, delay: '2.2s' },
    { top: '36%', left: '7%', size: 1.8, delay: '3.1s' },
    { top: '42%', left: '92%', size: 2, delay: '1.8s' },
    { top: '64%', left: '16%', size: 1.5, delay: '2.6s' },
    { top: '72%', left: '78%', size: 1.8, delay: '0.4s' },
  ];

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {illustrated && !backdropFailed ? (
        <>
          <img
            src="/src/assets/images/home_bedtime_backdrop_1796206067064.jpg"
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropFailed(true)}
            className="h-full w-full object-cover object-center opacity-55 transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0E111B]/55 via-[#0E111B]/45 to-[#0E111B]/88" />
        </>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 15%, rgba(36, 48, 86, 0.45), transparent 52%), radial-gradient(circle at 80% 75%, rgba(28, 39, 72, 0.35), transparent 50%)',
          }}
        />
      )}

      {stars.map((star, index) => (
        <span
          key={index}
          className="star-twinkle absolute rounded-full bg-[#E8B86D]"
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
          }}
        />
      ))}
    </div>
  );
}
