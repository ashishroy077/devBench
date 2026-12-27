// Pure IPv4 CIDR helpers for the Subnet Calculator tool.
// Addresses are handled as unsigned 32-bit numbers (via >>> 0).

export interface SubnetInfo {
  ip: string;
  prefix: number;
  cidr: string;
  netmask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  /** First usable host; equals the network address for /31 and /32. */
  firstHost: string;
  /** Last usable host; equals the broadcast address for /31 and /32. */
  lastHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipBinary: string;
  netmaskBinary: string;
  networkBinary: string;
  /** True when the entered IP is the network address itself. */
  isNetworkAddress: boolean;
  isBroadcastAddress: boolean;
  /** Private (RFC 1918), loopback, link-local, multicast, reserved or public. */
  scope: string;
}

/** Parse a dotted-quad IPv4 address. Rejects leading zeros (ambiguous octal). */
export function parseIpv4(input: string): number | null {
  const parts = input.trim().split('.');
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    if (part.length > 1 && part.startsWith('0')) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value >>> 0;
}

export function ipv4ToString(value: number): string {
  const v = value >>> 0;
  return [(v >>> 24) & 0xff, (v >>> 16) & 0xff, (v >>> 8) & 0xff, v & 0xff].join('.');
}

export function ipv4ToBinary(value: number): string {
  const v = value >>> 0;
  return [24, 16, 8, 0]
    .map((shift) => ((v >>> shift) & 0xff).toString(2).padStart(8, '0'))
    .join('.');
}

export function prefixToMask(prefix: number): number {
  if (prefix <= 0) return 0;
  if (prefix >= 32) return 0xffffffff;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

/** Prefix length for a dotted netmask, or null if the mask is non-contiguous. */
export function maskToPrefix(mask: number): number | null {
  const m = mask >>> 0;
  // A valid mask is some 1s then some 0s: ~mask + 1 must be a power of two.
  const inverted = (~m >>> 0) + 1;
  if ((inverted & (inverted - 1)) !== 0) return null;
  let prefix = 0;
  for (let i = 31; i >= 0 && ((m >>> i) & 1) === 1; i--) prefix++;
  return prefix;
}

export function ipScope(ip: number): string {
  const [a, b, c] = [(ip >>> 24) & 0xff, (ip >>> 16) & 0xff, (ip >>> 8) & 0xff];
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168))
    return 'Private (RFC 1918)';
  if (a === 127) return 'Loopback';
  if (a === 169 && b === 254) return 'Link-local (APIPA)';
  if (a === 100 && b >= 64 && b <= 127) return 'CGNAT shared address space (RFC 6598)';
  if (a >= 224 && a <= 239) return 'Multicast';
  if (a === 0) return 'Reserved ("this network")';
  if (a >= 240) return 'Reserved (Class E)';
  if (
    (a === 192 && b === 0 && c === 2) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  )
    return 'Documentation (TEST-NET)';
  if (a === 192 && b === 0) return 'Reserved (IETF special-purpose)';
  return 'Public';
}

/**
 * Parse "192.168.1.10/24", "192.168.1.10/255.255.255.0" or a bare IP
 * (prefix defaults to /32, or `defaultPrefix` when given).
 */
export function parseCidr(
  input: string,
  defaultPrefix = 32
): { ip: number; prefix: number } | null {
  const raw = input.trim();
  if (!raw) return null;
  const [ipPart, maskPart, ...rest] = raw.split('/');
  if (rest.length > 0) return null;
  const ip = parseIpv4(ipPart);
  if (ip === null) return null;
  if (maskPart === undefined) return { ip, prefix: defaultPrefix };
  const mask = maskPart.trim();
  if (mask.includes('.')) {
    const maskValue = parseIpv4(mask);
    if (maskValue === null) return null;
    const prefix = maskToPrefix(maskValue);
    return prefix === null ? null : { ip, prefix };
  }
  if (!/^\d{1,2}$/.test(mask)) return null;
  const prefix = Number(mask);
  return prefix <= 32 ? { ip, prefix } : null;
}

export function calculateSubnet(ip: number, prefix: number): SubnetInfo {
  const p = Math.min(32, Math.max(0, Math.trunc(prefix)));
  const mask = prefixToMask(p);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const totalAddresses = 2 ** (32 - p);
  // /31: RFC 3021 point-to-point, both addresses usable. /32: single host.
  const usableHosts = p >= 31 ? totalAddresses : totalAddresses - 2;
  const firstHost = p >= 31 ? network : network + 1;
  const lastHost = p >= 31 ? broadcast : broadcast - 1;
  return {
    ip: ipv4ToString(ip),
    prefix: p,
    cidr: `${ipv4ToString(network)}/${p}`,
    netmask: ipv4ToString(mask),
    wildcardMask: ipv4ToString(~mask >>> 0),
    networkAddress: ipv4ToString(network),
    broadcastAddress: ipv4ToString(broadcast),
    firstHost: ipv4ToString(firstHost),
    lastHost: ipv4ToString(lastHost),
    totalAddresses,
    usableHosts,
    ipBinary: ipv4ToBinary(ip),
    netmaskBinary: ipv4ToBinary(mask),
    networkBinary: ipv4ToBinary(network),
    isNetworkAddress: ip === network,
    isBroadcastAddress: ip === broadcast && p < 31,
    scope: ipScope(ip),
  };
}

export function ipInSubnet(ip: number, networkIp: number, prefix: number): boolean {
  const mask = prefixToMask(prefix);
  return ((ip & mask) >>> 0) === ((networkIp & mask) >>> 0);
}

export interface SubnetSlice {
  cidr: string;
  networkAddress: string;
  broadcastAddress: string;
  firstHost: string;
  lastHost: string;
  usableHosts: number;
}

/**
 * Split a subnet into equal smaller subnets of `newPrefix` length.
 * Returns at most `limit` rows plus the true total count.
 */
export function splitSubnet(
  ip: number,
  prefix: number,
  newPrefix: number,
  limit = 16
): { total: number; subnets: SubnetSlice[] } | null {
  if (newPrefix <= prefix || newPrefix > 32) return null;
  const mask = prefixToMask(prefix);
  const network = (ip & mask) >>> 0;
  const total = 2 ** (newPrefix - prefix);
  const size = 2 ** (32 - newPrefix);
  const subnets: SubnetSlice[] = [];
  for (let i = 0; i < Math.min(total, limit); i++) {
    const info = calculateSubnet((network + i * size) >>> 0, newPrefix);
    subnets.push({
      cidr: info.cidr,
      networkAddress: info.networkAddress,
      broadcastAddress: info.broadcastAddress,
      firstHost: info.firstHost,
      lastHost: info.lastHost,
      usableHosts: info.usableHosts,
    });
  }
  return { total, subnets };
}
