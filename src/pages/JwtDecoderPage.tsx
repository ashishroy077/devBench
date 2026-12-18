import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, ShieldCheck, ShieldX } from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { ToolHeader } from '../components/ToolHeader';
import { useShareableState } from '../hooks/useShareableState';
import { downloadTextFile } from '../utils/fileHelpers';
import { decodeJwt, verifyJwtHmac } from '../utils/jwtUtils';

// Valid sample HS256 token signed with secret "devbench-local-secret"
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMDQ5MiIsIm5hbWUiOiJBc2hpc2ggUm95Iiwicm9sZSI6ImFkbWluIiwiaWF0IjoxNzY2MDAwMDAwLCJleHAiOjIwMDAwMDAwMDB9.N0jL9B3N2W8sH7l4sN0p5a3U8aR2n6R1xU_y9b2P9rM';

interface ShareJwtState extends Record<string, unknown> {
  token: string;
}

export const JwtDecoderPage: React.FC<{ embedded?: boolean }> = ({ embedded = false }) => {
  const [token, setToken] = useState(SAMPLE_JWT);
  const [secret, setSecret] = useState('');
  const [sigCheck, setSigCheck] = useState<{
    supported: boolean;
    valid: boolean;
    reason: string;
  } | null>(null);

  const handleRestore = useCallback((state: ShareJwtState) => {
    if (typeof state.token === 'string') setToken(state.token);
  }, []);

  const { copyShareLink, shareFeedback } = useShareableState<ShareJwtState>('/jwt', handleRestore);

  const decoded = useMemo(() => decodeJwt(token), [token]);

  useEffect(() => {
    let cancelled = false;
    if (!secret.trim() || !decoded.valid) {
      setSigCheck(null);
      return;
    }
    verifyJwtHmac(token, secret).then((res) => {
      if (!cancelled) setSigCheck(res);
    });
    return () => {
      cancelled = true;
    };
  }, [token, secret, decoded.valid]);

  return (
    <div
      className={
        embedded
          ? 'flex min-h-full flex-col gap-4'
          : 'mx-auto flex min-h-full max-w-[1400px] flex-col gap-4 p-4 sm:p-6'
      }
    >
      <ToolHeader
        title="JWT Decoder & Inspector"
        onLoadSample={() => {
          setToken(SAMPLE_JWT);
          setSecret('');
        }}
        onCopy={async () => {
          const text = decoded.valid ? decoded.payloadJson : token;
          await navigator.clipboard.writeText(text);
        }}
        onDownload={() => {
          const content = decoded.valid
            ? JSON.stringify({ header: decoded.header, payload: decoded.payload }, null, 2)
            : token;
          downloadTextFile(content, 'decoded-jwt.json', 'application/json;charset=utf-8');
        }}
        onShare={() => copyShareLink({ token })}
        shareFeedback={shareFeedback}
        onClear={() => {
          setToken('');
          setSecret('');
        }}
      />

      {/* Token Input & Segment Preview Bento Card */}
      <div className="rounded-xl border border-[#E8ECF0] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
            Encoded Token (decoded locally, never transmitted)
          </span>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span className="rounded bg-[#F7F8FA] px-2 py-0.5 text-[#4B5563] dark:bg-[#1C1E22] dark:text-[#9CA3AF]">
              alg: {decoded.algorithm}
            </span>
            {decoded.valid ? (
              <span
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold ${
                  decoded.status === 'expired'
                    ? 'bg-[#EF4444]/15 text-[#DC3545] dark:text-[#F87171]'
                    : decoded.status === 'not-yet-valid'
                      ? 'bg-[#F7931A]/15 text-[#D97706] dark:text-[#FBBF24]'
                      : 'bg-[#2AC984]/15 text-[#138850] dark:text-[#2AC984]'
                }`}
              >
                <Clock className="h-3 w-3" />
                {decoded.statusDetail}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-[#EF4444]">
                <AlertCircle className="h-3.5 w-3.5" />
                Invalid JWT
              </span>
            )}
          </div>
        </div>

        <textarea
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={3}
          placeholder="Paste JWT token (eyJ...)..."
          aria-label="Encoded JWT token"
          className="w-full resize-none rounded-lg bg-[#F7F8FA] p-3 font-mono text-xs leading-relaxed text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white break-all"
        />

        {/* Color-Coded Segment Breakdown */}
        {token.trim() && (
          <div className="rounded-lg bg-[#F7F8FA] px-3 py-2 font-mono text-[11px] break-all dark:bg-[#1C1E22]">
            <span className="text-[#F87171]">{decoded.parts.headerRaw}</span>
            {decoded.parts.payloadRaw && (
              <>
                <span className="text-[#8C95A6]">.</span>
                <span className="text-[#A78BFA]">{decoded.parts.payloadRaw}</span>
              </>
            )}
            {decoded.parts.signatureRaw && (
              <>
                <span className="text-[#8C95A6]">.</span>
                <span className="text-[#2AC984]">{decoded.parts.signatureRaw}</span>
              </>
            )}
          </div>
        )}
      </div>

      {!decoded.valid && decoded.error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-4 py-2 text-xs text-[#DC3545] dark:text-[#FCA5A5]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="font-mono">{decoded.error}</span>
        </div>
      )}

      {/* Header & Payload JSON Bento Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#F87171] dark:border-[#22252A]">
            <span>Header (Algorithm &amp; Token Type)</span>
          </div>
          <div className="h-52">
            <CodeEditor
              value={decoded.headerJson}
              language="json"
              readOnly
              borderless
              placeholder="Decoded header appears here..."
              ariaLabel="Decoded JWT header"
            />
          </div>
        </div>

        <div className="flex flex-col rounded-xl border border-[#E8ECF0] bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none overflow-hidden">
          <div className="flex h-9 items-center justify-between border-b border-[#EDF0F4] px-4 text-[11px] font-semibold uppercase tracking-wider text-[#A78BFA] dark:border-[#22252A]">
            <span>Payload (Claims &amp; Data)</span>
          </div>
          <div className="h-52">
            <CodeEditor
              value={decoded.payloadJson}
              language="json"
              readOnly
              borderless
              placeholder="Decoded payload appears here..."
              ariaLabel="Decoded JWT payload"
            />
          </div>
        </div>
      </div>

      {/* Claims Table & Local Signature Verifier */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-[#E8ECF0] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
            Standard Claims
          </h2>
          {decoded.claims.length === 0 ? (
            <div className="py-4 text-xs text-[#8C95A6]">No standard registered claims present.</div>
          ) : (
            <div className="divide-y divide-[#EDF0F4] dark:divide-[#202328] text-xs">
              {decoded.claims.map((claim) => (
                <div key={claim.key} className="flex items-center justify-between gap-4 py-2">
                  <div>
                    <span className="font-mono font-semibold text-[#2AC984]">{claim.key}</span>
                    <span className="ml-2 text-[#8C95A6]">({claim.label})</span>
                  </div>
                  <div className="text-right font-mono text-[#111827] dark:text-white">
                    <div>{claim.value}</div>
                    {claim.formattedDate && (
                      <div className="text-[10.5px] text-[#8C95A6]">{claim.formattedDate}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-xl border border-[#E8ECF0] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)] dark:border-[#22252A] dark:bg-[#151719] dark:shadow-none space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#8C95A6] dark:text-[#7C8492]">
            Verify HMAC Signature (Web Crypto)
          </h2>
          <input
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder="Optional HS256/384/512 secret..."
            aria-label="HMAC secret key"
            className="w-full rounded-lg bg-[#F7F8FA] px-3 py-2 font-mono text-xs text-[#111827] placeholder:text-[#8C95A6] focus:outline-none focus:ring-1 focus:ring-[#2AC984] dark:bg-[#1C1E22] dark:text-white"
          />

          {sigCheck ? (
            <div
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                sigCheck.valid
                  ? 'bg-[#2AC984]/15 text-[#138850] dark:text-[#2AC984]'
                  : 'bg-[#EF4444]/15 text-[#DC3545] dark:text-[#F87171]'
              }`}
            >
              {sigCheck.valid ? (
                <ShieldCheck className="h-4 w-4 shrink-0" />
              ) : (
                <ShieldX className="h-4 w-4 shrink-0" />
              )}
              <span>{sigCheck.reason}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[11px] text-[#8C95A6]">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2AC984]" />
              Verification runs locally using <code className="font-mono">crypto.subtle</code>.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
