import React, { useMemo, useState } from 'react';
import {
  BLACK,
  WHITE,
  bestTextColor,
  contrastRatio,
  formatHsl,
  formatHsv,
  formatRgb,
  generatePalette,
  hslToRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  type RgbaColor,
} from '../utils/colorUtils';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  hintClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

const DEFAULT_COLOR: RgbaColor = { r: 42, g: 201, b: 132, a: 1 };

const Swatch: React.FC<{ color: RgbaColor; label?: string; onPick: (c: RgbaColor) => void }> = ({
  color,
  label,
  onPick,
}) => {
  const hex = rgbToHex(color);
  return (
    <button
      type="button"
      onClick={() => onPick(color)}
      title={`Use ${hex}`}
      className="group min-w-0 flex-1 text-left"
    >
      <span
        className="block h-12 w-full rounded-lg border border-black/10 dark:border-white/10"
        style={{ backgroundColor: hex }}
      />
      <span className="mt-1 block truncate font-mono text-[10px] text-[#6B7280] group-hover:text-[#111827] dark:text-[#9CA3AF] dark:group-hover:text-white">
        {label ?? hex}
      </span>
    </button>
  );
};

export const ColorConverterPage: React.FC = () => {
  useDocumentMeta({
    title: 'Color Converter — HEX, RGB, HSL, HSV & Palette Shades | DevBench',
    description:
      'Convert colors between HEX, RGB, HSL and HSV in your browser, with alpha support, shade/tint/tone palettes, harmonies and WCAG contrast ratios. No uploads.',
    canonicalPath: '/tools/color-converter',
  });

  const [color, setColor] = useState<RgbaColor>(DEFAULT_COLOR);
  const [text, setText] = useState(rgbToHex(DEFAULT_COLOR));
  const [textError, setTextError] = useState<string | null>(null);

  const applyColor = (next: RgbaColor) => {
    setColor(next);
    setText(rgbToHex(next));
    setTextError(null);
  };

  const onTextChange = (value: string) => {
    setText(value);
    const parsed = parseColor(value);
    if (parsed) {
      setColor(parsed);
      setTextError(null);
    } else {
      setTextError(
        value.trim()
          ? 'Not a color I recognize — try #2ac984, rgb(42, 201, 132), hsl(154, 65%, 48%) or hsv(154, 79%, 79%).'
          : null
      );
    }
  };

  const hsl = rgbToHsl(color);
  const palette = useMemo(() => generatePalette(color, 5), [color]);
  const formats: { label: string; value: string }[] = [
    { label: 'HEX', value: rgbToHex(color) },
    { label: 'RGB', value: formatRgb(color) },
    { label: 'HSL', value: formatHsl(color) },
    { label: 'HSV / HSB', value: formatHsv(color) },
    {
      label: 'CSS variable',
      value: `--color: ${rgbToHex(color)};`,
    },
  ];
  const contrastBlack = contrastRatio(color, BLACK);
  const contrastWhite = contrastRatio(color, WHITE);

  const sliderRow = (
    label: string,
    value: number,
    min: number,
    max: number,
    onChange: (n: number) => void
  ) => (
    <label className="flex items-center gap-3 text-xs">
      <span className="w-14 shrink-0 font-semibold text-[#111827] dark:text-white">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1 accent-[#2AC984]"
        aria-label={label}
      />
      <span className="w-10 shrink-0 text-right font-mono text-[#4B5563] dark:text-[#9CA3AF]">
        {value}
      </span>
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Color Converter">
        Convert between HEX, RGB, HSL and HSV, generate shade/tint/tone palettes and check WCAG
        contrast — entirely in your browser.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-56 flex-1 space-y-1.5">
            <label htmlFor="color-input" className={labelClass}>
              Color (HEX, RGB, HSL or HSV)
            </label>
            <input
              id="color-input"
              className={monoInputClass}
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder="#2ac984 or hsl(154, 65%, 48%)"
              spellCheck={false}
            />
          </div>
          <label className="space-y-1.5">
            <span className={labelClass}>Picker</span>
            <input
              type="color"
              aria-label="Pick a color"
              className="block h-9 w-16 cursor-pointer rounded-lg border border-[#E8ECF0] bg-transparent p-0.5 dark:border-[#282B30]"
              value={rgbToHex({ ...color, a: 1 })}
              onChange={(e) => {
                const parsed = parseColor(e.target.value);
                if (parsed) applyColor({ ...parsed, a: color.a });
              }}
            />
          </label>
          <div
            className="flex h-16 min-w-36 flex-1 items-center justify-center rounded-xl border border-black/10 font-mono text-sm font-semibold dark:border-white/10"
            style={{ backgroundColor: rgbToHex({ ...color, a: 1 }), color: bestTextColor(color) }}
          >
            {rgbToHex(color)}
          </div>
        </div>

        {textError && <ErrorBanner message={textError} />}

        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {sliderRow('Red', color.r, 0, 255, (r) => applyColor({ ...color, r }))}
          {sliderRow('Hue', hsl.h, 0, 359, (h) =>
            applyColor({ ...hslToRgb({ ...hsl, h }), a: color.a })
          )}
          {sliderRow('Green', color.g, 0, 255, (g) => applyColor({ ...color, g }))}
          {sliderRow('Saturation', hsl.s, 0, 100, (s) =>
            applyColor({ ...hslToRgb({ ...hsl, s }), a: color.a })
          )}
          {sliderRow('Blue', color.b, 0, 255, (b) => applyColor({ ...color, b }))}
          {sliderRow('Lightness', hsl.l, 0, 100, (l) =>
            applyColor({ ...hslToRgb({ ...hsl, l }), a: color.a })
          )}
          {sliderRow('Alpha %', Math.round(color.a * 100), 0, 100, (a) =>
            applyColor({ ...color, a: a / 100 })
          )}
        </div>

        <div className="divide-y divide-[#E8ECF0] dark:divide-[#22252A]">
          {formats.map((f) => (
            <div key={f.label} className="flex items-center gap-3 py-2">
              <span className="w-24 shrink-0 text-xs font-semibold text-[#111827] dark:text-white">
                {f.label}
              </span>
              <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                {f.value}
              </code>
              <CopyButton text={f.value} />
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 py-2 text-xs text-[#4B5563] dark:text-[#9CA3AF]">
            <span>
              Contrast on black:{' '}
              <strong className="text-[#111827] dark:text-white">{contrastBlack.toFixed(2)}:1</strong>
              {contrastBlack >= 4.5 ? ' (AA text ✓)' : contrastBlack >= 3 ? ' (AA large text ✓)' : ''}
            </span>
            <span>
              Contrast on white:{' '}
              <strong className="text-[#111827] dark:text-white">{contrastWhite.toFixed(2)}:1</strong>
              {contrastWhite >= 4.5 ? ' (AA text ✓)' : contrastWhite >= 3 ? ' (AA large text ✓)' : ''}
            </span>
          </div>
        </div>
      </section>

      <section className={`${cardSurface} space-y-5`}>
        <div>
          <h2 className="text-sm font-bold text-[#111827] dark:text-white">Palette</h2>
          <p className={hintClass}>Click any swatch to load it as the base color.</p>
        </div>
        {(
          [
            ['Shades (toward black)', palette.shades],
            ['Tints (toward white)', palette.tints],
            ['Tones (toward grey)', palette.tones],
          ] as const
        ).map(([label, colors]) => (
          <div key={label} className="space-y-1.5">
            <h3 className={labelClass}>{label}</h3>
            <div className="flex gap-2">
              {colors.map((c) => (
                <Swatch key={rgbToHex(c)} color={c} onPick={applyColor} />
              ))}
            </div>
          </div>
        ))}
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <h3 className={labelClass}>Complementary</h3>
            <div className="flex gap-2">
              <Swatch color={palette.complementary} onPick={applyColor} />
            </div>
          </div>
          <div className="space-y-1.5">
            <h3 className={labelClass}>Analogous (±30°)</h3>
            <div className="flex gap-2">
              {palette.analogous.map((c) => (
                <Swatch key={rgbToHex(c)} color={c} onPick={applyColor} />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <h3 className={labelClass}>Triadic (±120°)</h3>
            <div className="flex gap-2">
              {palette.triadic.map((c) => (
                <Swatch key={rgbToHex(c)} color={c} onPick={applyColor} />
              ))}
            </div>
          </div>
        </div>
        <CopyButton
          label="Copy palette as CSS variables"
          text={[
            `--color: ${rgbToHex(color)};`,
            ...palette.shades.map((c, i) => `--color-shade-${i + 1}: ${rgbToHex(c)};`),
            ...palette.tints.map((c, i) => `--color-tint-${i + 1}: ${rgbToHex(c)};`),
          ].join('\n')}
        />
      </section>
    </div>
  );
};
