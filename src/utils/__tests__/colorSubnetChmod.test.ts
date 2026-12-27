import { describe, expect, it } from 'vitest';
import {
  bestTextColor,
  contrastRatio,
  formatHsl,
  formatRgb,
  generatePalette,
  hslToRgb,
  hsvToRgb,
  parseColor,
  rgbToHex,
  rgbToHsl,
  rgbToHsv,
  BLACK,
  WHITE,
} from '../colorUtils';
import {
  calculateSubnet,
  ipInSubnet,
  maskToPrefix,
  parseCidr,
  parseIpv4,
  prefixToMask,
  splitSubnet,
} from '../subnetUtils';
import {
  applySymbolicClause,
  describeMode,
  modeToOctal,
  modeToSymbolic,
  parseOctalMode,
  parseSymbolicMode,
} from '../chmodUtils';

describe('colorUtils', () => {
  it('parses hex in all lengths, with optional #', () => {
    expect(parseColor('#2ac984')).toEqual({ r: 42, g: 201, b: 132, a: 1 });
    expect(parseColor('2AC984')).toEqual({ r: 42, g: 201, b: 132, a: 1 });
    expect(parseColor('#fff')).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseColor('#f008')).toEqual({ r: 255, g: 0, b: 0, a: 0x88 / 255 });
    expect(parseColor('#ff000080')?.a).toBeCloseTo(0.5, 2);
    expect(parseColor('#12')).toBeNull();
    expect(parseColor('not-a-color')).toBeNull();
    expect(parseColor('')).toBeNull();
  });

  it('parses rgb/hsl/hsv in comma and space syntax', () => {
    expect(parseColor('rgb(42, 201, 132)')).toEqual({ r: 42, g: 201, b: 132, a: 1 });
    expect(parseColor('rgb(42 201 132 / 50%)')?.a).toBe(0.5);
    expect(parseColor('rgba(255, 0, 0, 0.25)')?.a).toBe(0.25);
    expect(parseColor('hsl(0, 100%, 50%)')).toEqual({ r: 255, g: 0, b: 0, a: 1 });
    expect(parseColor('hsl(120 100% 25%)')).toEqual({ r: 0, g: 128, b: 0, a: 1 });
    expect(parseColor('hsv(240, 100%, 100%)')).toEqual({ r: 0, g: 0, b: 255, a: 1 });
    expect(parseColor('hsl(480, 100%, 50%)')).toEqual({ r: 0, g: 255, b: 0, a: 1 });
    expect(parseColor('rgb(1, 2)')).toBeNull();
  });

  it('converts between RGB, HSL and HSV with known values', () => {
    const red = { r: 255, g: 0, b: 0, a: 1 };
    expect(rgbToHsl(red)).toEqual({ h: 0, s: 100, l: 50 });
    expect(rgbToHsv(red)).toEqual({ h: 0, s: 100, v: 100 });
    expect(rgbToHsl({ r: 128, g: 128, b: 128, a: 1 })).toEqual({ h: 0, s: 0, l: 50 });
    expect(hslToRgb({ h: 210, s: 100, l: 50 })).toEqual({ r: 0, g: 128, b: 255 });
    expect(hsvToRgb({ h: 60, s: 100, v: 100 })).toEqual({ r: 255, g: 255, b: 0 });
    // Round-trip through HSL/HSV stays within rounding of the original.
    const c = parseColor('#2ac984')!;
    for (const back of [hslToRgb(rgbToHsl(c)), hsvToRgb(rgbToHsv(c))]) {
      expect(Math.abs(back.r - 42)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.g - 201)).toBeLessThanOrEqual(1);
      expect(Math.abs(back.b - 132)).toBeLessThanOrEqual(1);
    }
  });

  it('formats hex/rgb/hsl, carrying alpha only when present', () => {
    expect(rgbToHex({ r: 42, g: 201, b: 132, a: 1 })).toBe('#2ac984');
    expect(rgbToHex({ r: 255, g: 0, b: 0, a: 0.5 })).toBe('#ff000080');
    expect(formatRgb({ r: 1, g: 2, b: 3, a: 1 })).toBe('rgb(1, 2, 3)');
    expect(formatRgb({ r: 1, g: 2, b: 3, a: 0.5 })).toBe('rgba(1, 2, 3, 0.5)');
    expect(formatHsl({ r: 255, g: 0, b: 0, a: 1 })).toBe('hsl(0, 100%, 50%)');
  });

  it('builds shade/tint palettes and harmonies', () => {
    const palette = generatePalette(parseColor('#2ac984')!, 5);
    expect(palette.shades).toHaveLength(5);
    expect(palette.tints).toHaveLength(5);
    // Shades darken monotonically, tints lighten monotonically.
    const lum = (c: { r: number; g: number; b: number }) => c.r + c.g + c.b;
    for (let i = 1; i < 5; i++) {
      expect(lum(palette.shades[i])).toBeLessThan(lum(palette.shades[i - 1]));
      expect(lum(palette.tints[i])).toBeGreaterThan(lum(palette.tints[i - 1]));
    }
    expect(rgbToHex(generatePalette({ r: 255, g: 0, b: 0, a: 1 }).complementary)).toBe('#00ffff');
    expect(generatePalette({ r: 255, g: 0, b: 0, a: 1 }).triadic.map((c) => rgbToHex(c))).toEqual([
      '#00ff00',
      '#0000ff',
    ]);
  });

  it('computes WCAG contrast (black on white = 21:1)', () => {
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5);
    expect(contrastRatio(WHITE, WHITE)).toBeCloseTo(1, 5);
    expect(bestTextColor(WHITE)).toBe('#000000');
    expect(bestTextColor(BLACK)).toBe('#ffffff');
  });
});

describe('subnetUtils', () => {
  it('parses IPv4 strictly (no leading-zero octal ambiguity)', () => {
    expect(parseIpv4('192.168.1.1')).toBe(0xc0a80101);
    expect(parseIpv4('0.0.0.0')).toBe(0);
    expect(parseIpv4('255.255.255.255')).toBe(0xffffffff);
    expect(parseIpv4('256.1.1.1')).toBeNull();
    expect(parseIpv4('192.168.01.1')).toBeNull();
    expect(parseIpv4('192.168.1')).toBeNull();
    expect(parseIpv4('a.b.c.d')).toBeNull();
  });

  it('calculates a /24', () => {
    const info = calculateSubnet(parseIpv4('192.168.1.10')!, 24);
    expect(info.cidr).toBe('192.168.1.0/24');
    expect(info.netmask).toBe('255.255.255.0');
    expect(info.wildcardMask).toBe('0.0.0.255');
    expect(info.broadcastAddress).toBe('192.168.1.255');
    expect(info.firstHost).toBe('192.168.1.1');
    expect(info.lastHost).toBe('192.168.1.254');
    expect(info.totalAddresses).toBe(256);
    expect(info.usableHosts).toBe(254);
    expect(info.scope).toBe('Private (RFC 1918)');
    expect(info.isNetworkAddress).toBe(false);
  });

  it('calculates non-octet boundaries and edge prefixes', () => {
    const info = calculateSubnet(parseIpv4('10.0.5.200')!, 22);
    expect(info.networkAddress).toBe('10.0.4.0');
    expect(info.broadcastAddress).toBe('10.0.7.255');
    expect(info.netmask).toBe('255.255.252.0');
    expect(info.usableHosts).toBe(1022);

    const p31 = calculateSubnet(parseIpv4('192.168.1.0')!, 31);
    expect(p31.usableHosts).toBe(2); // RFC 3021 point-to-point
    expect(p31.firstHost).toBe('192.168.1.0');
    expect(p31.lastHost).toBe('192.168.1.1');

    const p32 = calculateSubnet(parseIpv4('8.8.8.8')!, 32);
    expect(p32.totalAddresses).toBe(1);
    expect(p32.usableHosts).toBe(1);
    expect(p32.scope).toBe('Public');

    const p0 = calculateSubnet(parseIpv4('1.2.3.4')!, 0);
    expect(p0.networkAddress).toBe('0.0.0.0');
    expect(p0.broadcastAddress).toBe('255.255.255.255');
    expect(p0.totalAddresses).toBe(4294967296);
  });

  it('parses CIDR with prefix or dotted netmask', () => {
    expect(parseCidr('192.168.1.10/24')).toEqual({ ip: 0xc0a8010a, prefix: 24 });
    expect(parseCidr('192.168.1.10/255.255.255.0')).toEqual({ ip: 0xc0a8010a, prefix: 24 });
    expect(parseCidr('192.168.1.10')).toEqual({ ip: 0xc0a8010a, prefix: 32 });
    expect(parseCidr('192.168.1.10/33')).toBeNull();
    expect(parseCidr('192.168.1.10/255.255.0.255')).toBeNull(); // non-contiguous
    expect(maskToPrefix(parseIpv4('255.255.252.0')!)).toBe(22);
    expect(prefixToMask(22)).toBe(parseIpv4('255.255.252.0'));
  });

  it('checks containment and splits subnets', () => {
    const net = parseIpv4('192.168.1.0')!;
    expect(ipInSubnet(parseIpv4('192.168.1.200')!, net, 24)).toBe(true);
    expect(ipInSubnet(parseIpv4('192.168.2.1')!, net, 24)).toBe(false);

    const split = splitSubnet(net, 24, 26)!;
    expect(split.total).toBe(4);
    expect(split.subnets.map((s) => s.cidr)).toEqual([
      '192.168.1.0/26',
      '192.168.1.64/26',
      '192.168.1.128/26',
      '192.168.1.192/26',
    ]);
    expect(split.subnets[0].usableHosts).toBe(62);
    expect(splitSubnet(net, 24, 24)).toBeNull();
    expect(splitSubnet(net, 24, 33)).toBeNull();
  });
});

describe('chmodUtils', () => {
  it('converts octal <-> symbolic', () => {
    expect(modeToOctal(0o755)).toBe('755');
    expect(modeToOctal(0o4755)).toBe('4755');
    expect(modeToSymbolic(0o755)).toBe('rwxr-xr-x');
    expect(modeToSymbolic(0o644, '-')).toBe('-rw-r--r--');
    expect(modeToSymbolic(0o1777, 'd')).toBe('drwxrwxrwt');
    expect(modeToSymbolic(0o4644)).toBe('rwSr--r--'); // setuid without execute
    expect(parseOctalMode('755')).toBe(0o755);
    expect(parseOctalMode('0755')).toBe(0o755);
    expect(parseOctalMode('888')).toBeNull();
    expect(parseSymbolicMode('rwxr-xr-x')).toBe(0o755);
    expect(parseSymbolicMode('drwxrwxrwt')).toBe(0o1777);
    expect(parseSymbolicMode('-rw-------')).toBe(0o600);
    expect(parseSymbolicMode('rwxrwxrwx')).toBe(0o777);
    expect(parseSymbolicMode('nonsense!')).toBeNull();
    // Round-trip every plain mode.
    for (const mode of [0o000, 0o400, 0o644, 0o755, 0o777, 0o4755, 0o2755, 0o1755]) {
      expect(parseSymbolicMode(modeToSymbolic(mode))).toBe(mode);
      expect(parseOctalMode(modeToOctal(mode))).toBe(mode);
    }
  });

  it('applies symbolic clauses', () => {
    expect(applySymbolicClause(0o644, 'u+x')).toBe(0o744);
    expect(applySymbolicClause(0o777, 'go-w')).toBe(0o755);
    expect(applySymbolicClause(0o777, 'a=rx')).toBe(0o555);
    expect(applySymbolicClause(0o000, 'u=rw,go=r')).toBe(0o644);
    expect(applySymbolicClause(0o644, '+x')).toBe(0o755);
    expect(applySymbolicClause(0o755, 'u+s')).toBe(0o4755);
    expect(applySymbolicClause(0o777, 'o+t')).toBe(0o1777);
    expect(applySymbolicClause(0o644, 'a+X')).toBe(0o644); // no exec bit yet
    expect(applySymbolicClause(0o744, 'a+X')).toBe(0o755);
    expect(applySymbolicClause(0o644, 'u+q')).toBeNull();
    expect(applySymbolicClause(0o644, '')).toBeNull();
  });

  it('describes modes and warns about world-writable', () => {
    const desc = describeMode(0o755);
    expect(desc.lines[0]).toBe('Owner: read, write, execute');
    expect(desc.lines[2]).toBe('Everyone else: read, execute');
    expect(desc.warnings).toHaveLength(0);
    expect(describeMode(0o777).warnings.join(' ')).toMatch(/World-writable/);
    expect(describeMode(0o4755).special.join(' ')).toMatch(/Setuid/);
    expect(describeMode(0o000).lines[0]).toBe('Owner: no access');
  });
});
