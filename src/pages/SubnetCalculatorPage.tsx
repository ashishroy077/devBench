import React, { useMemo, useState } from 'react';
import {
  calculateSubnet,
  ipInSubnet,
  ipv4ToString,
  parseCidr,
  parseIpv4,
  splitSubnet,
} from '../utils/subnetUtils';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import {
  CopyButton,
  ErrorBanner,
  ToolPageHeader,
  cardSurface,
  hintClass,
  inputClass,
  labelClass,
  monoInputClass,
} from '../components/toolUi';

const EXAMPLES = ['192.168.1.10/24', '10.0.5.200/22', '172.16.0.0/12', '8.8.8.8/32'];

export const SubnetCalculatorPage: React.FC = () => {
  useDocumentMeta({
    title: 'Subnet Calculator — IPv4 CIDR, Netmask & Host Range | DevBench',
    description:
      'Calculate IPv4 network and broadcast addresses, netmask, wildcard mask, usable host range and count from any CIDR — plus subnet splitting and containment checks, in your browser.',
    canonicalPath: '/tools/subnet-calculator',
  });

  const [text, setText] = useState('192.168.1.10/24');
  const [containsText, setContainsText] = useState('');
  const [splitPrefix, setSplitPrefix] = useState<number | null>(null);

  const parsed = useMemo(() => parseCidr(text), [text]);
  const info = parsed ? calculateSubnet(parsed.ip, parsed.prefix) : null;

  const containsIp = containsText.trim() ? parseIpv4(containsText) : null;
  const containsResult =
    parsed && containsText.trim()
      ? containsIp === null
        ? 'invalid'
        : ipInSubnet(containsIp, parsed.ip, parsed.prefix)
          ? 'inside'
          : 'outside'
      : null;

  const effectiveSplit =
    parsed && splitPrefix !== null && splitPrefix > parsed.prefix ? splitPrefix : null;
  const split =
    parsed && effectiveSplit !== null
      ? splitSubnet(parsed.ip, parsed.prefix, effectiveSplit)
      : null;

  const rows: { label: string; value: string; mono?: boolean }[] = info
    ? [
        { label: 'Network (CIDR)', value: info.cidr },
        { label: 'Netmask', value: info.netmask },
        { label: 'Wildcard mask', value: info.wildcardMask },
        { label: 'Broadcast address', value: info.broadcastAddress },
        { label: 'First usable host', value: info.firstHost },
        { label: 'Last usable host', value: info.lastHost },
        { label: 'Total addresses', value: info.totalAddresses.toLocaleString('en-US') },
        { label: 'Usable hosts', value: info.usableHosts.toLocaleString('en-US') },
        { label: 'Address scope', value: info.scope },
        { label: 'IP in binary', value: info.ipBinary },
        { label: 'Netmask in binary', value: info.netmaskBinary },
        { label: 'Network in binary', value: info.networkBinary },
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ToolPageHeader title="Subnet Calculator">
        IPv4 CIDR math in your browser: network, broadcast, netmask, usable hosts, subnet
        splitting and containment checks. Nothing is sent anywhere.
      </ToolPageHeader>

      <section className={`${cardSurface} space-y-5`}>
        <div className="flex flex-wrap items-end gap-4">
          <div className="min-w-60 flex-1 space-y-1.5">
            <label htmlFor="cidr-input" className={labelClass}>
              IP address / CIDR prefix
            </label>
            <input
              id="cidr-input"
              className={monoInputClass}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="192.168.1.10/24 or 192.168.1.10/255.255.255.0"
              spellCheck={false}
            />
          </div>
          <label className="min-w-44 flex-1 space-y-1.5">
            <span className={labelClass}>
              Prefix length {parsed ? `/${parsed.prefix}` : ''}
            </span>
            <input
              type="range"
              min={0}
              max={32}
              value={parsed?.prefix ?? 24}
              disabled={!parsed}
              onChange={(e) => {
                if (parsed) setText(`${ipv4ToString(parsed.ip)}/${e.target.value}`);
              }}
              className="w-full accent-[#2AC984]"
              aria-label="Prefix length"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setText(ex)}
              className="rounded-lg border border-[#E8ECF0] bg-[#F7F8FA] px-2.5 py-1 font-mono text-[11px] text-[#4B5563] hover:border-[#2AC984]/50 hover:text-[#111827] dark:border-[#282B30] dark:bg-[#1C1E22] dark:text-[#9CA3AF] dark:hover:text-white"
            >
              {ex}
            </button>
          ))}
        </div>

        {!parsed && text.trim() && (
          <ErrorBanner message="Not a valid IPv4 CIDR — use four octets 0–255 and a prefix /0–/32 (or a dotted netmask like /255.255.255.0). Leading zeros in octets are rejected." />
        )}

        {info && (
          <>
            {(info.isNetworkAddress || info.isBroadcastAddress) && (
              <p className={hintClass}>
                Note: {info.ip} is the {info.isNetworkAddress ? 'network' : 'broadcast'} address
                of this subnet
                {info.prefix < 31 ? ', so it cannot be assigned to a host.' : '.'}
              </p>
            )}
            {info.prefix === 31 && (
              <p className={hintClass}>
                /31 is a point-to-point link (RFC 3021): both addresses are usable, there is no
                broadcast address.
              </p>
            )}
            <div className="divide-y divide-[#E8ECF0] dark:divide-[#22252A]">
              {rows.map((row) => (
                <div key={row.label} className="flex items-center gap-3 py-2">
                  <span className="w-40 shrink-0 text-xs font-semibold text-[#111827] dark:text-white">
                    {row.label}
                  </span>
                  <code className="min-w-0 flex-1 truncate font-mono text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                    {row.value}
                  </code>
                  <CopyButton text={row.value} />
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {info && parsed && (
        <section className={`${cardSurface} space-y-5`}>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="contains-input" className={labelClass}>
                Is this IP inside {info.cidr}?
              </label>
              <input
                id="contains-input"
                className={monoInputClass}
                value={containsText}
                onChange={(e) => setContainsText(e.target.value)}
                placeholder="192.168.1.200"
                spellCheck={false}
              />
              {containsResult && (
                <p
                  className={`text-xs font-semibold ${
                    containsResult === 'inside'
                      ? 'text-[#138850] dark:text-[#2AC984]'
                      : containsResult === 'outside'
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-[#6B7280] dark:text-[#9CA3AF]'
                  }`}
                >
                  {containsResult === 'inside'
                    ? `Yes — ${containsText.trim()} is inside ${info.cidr}.`
                    : containsResult === 'outside'
                      ? `No — ${containsText.trim()} is outside ${info.cidr}.`
                      : 'That is not a valid IPv4 address.'}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="split-select" className={labelClass}>
                Split into smaller subnets
              </label>
              <select
                id="split-select"
                className={inputClass}
                value={effectiveSplit ?? ''}
                disabled={parsed.prefix >= 32}
                onChange={(e) => setSplitPrefix(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Don’t split</option>
                {Array.from({ length: 32 - parsed.prefix }, (_, i) => parsed.prefix + i + 1).map(
                  (p) => (
                    <option key={p} value={p}>
                      /{p} — {(2 ** (p - parsed.prefix)).toLocaleString('en-US')} subnets
                    </option>
                  )
                )}
              </select>
              <p className={hintClass}>
                Equal-size slices of {info.cidr}, for carving a VPC or LAN into segments.
              </p>
            </div>
          </div>

          {split && (
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs text-[#4B5563] dark:text-[#9CA3AF]">
                <thead>
                  <tr className="border-b border-[#E8ECF0] font-sans text-[11px] uppercase tracking-wide text-[#6B7280] dark:border-[#22252A] dark:text-[#9CA3AF]">
                    <th className="py-2 pr-3 font-semibold">Subnet</th>
                    <th className="py-2 pr-3 font-semibold">Host range</th>
                    <th className="py-2 pr-3 font-semibold">Broadcast</th>
                    <th className="py-2 font-semibold">Usable</th>
                  </tr>
                </thead>
                <tbody>
                  {split.subnets.map((s) => (
                    <tr key={s.cidr} className="border-b border-[#E8ECF0]/60 dark:border-[#22252A]/60">
                      <td className="py-1.5 pr-3">{s.cidr}</td>
                      <td className="py-1.5 pr-3">
                        {s.firstHost} – {s.lastHost}
                      </td>
                      <td className="py-1.5 pr-3">{s.broadcastAddress}</td>
                      <td className="py-1.5">{s.usableHosts.toLocaleString('en-US')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {split.total > split.subnets.length && (
                <p className={`${hintClass} mt-2`}>
                  Showing the first {split.subnets.length} of{' '}
                  {split.total.toLocaleString('en-US')} subnets.
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
