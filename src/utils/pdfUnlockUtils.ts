/**
 * Unlock (decrypt) a PDF locally with qpdf compiled to WebAssembly.
 * The file and password never leave the browser tab: qpdf runs against
 * an in-memory virtual filesystem and the result is handed back as bytes.
 * Only for PDFs the user owns or is authorized to unlock — the password
 * must be known; this does not crack or guess passwords.
 */

export function unlockedFilename(name: string): string {
  const base = name.replace(/\.pdf$/i, '').trim() || 'document';
  return `${base}-unlocked.pdf`;
}

export type UnlockErrorKind = 'wrong-password' | 'not-encrypted-or-corrupt' | 'failed';

export function classifyUnlockError(
  stderr: string,
  exitCode: number,
  context?: { encrypted: boolean; passwordSupplied: boolean }
): UnlockErrorKind {
  const text = stderr.toLowerCase();
  if (/invalid password|password.*(incorrect|wrong)|incorrect password/.test(text)) {
    return 'wrong-password';
  }
  if (/not encrypted|no encryption|damaged|corrupt|unable to find|not a pdf|header/.test(text)) {
    return 'not-encrypted-or-corrupt';
  }
  // The qpdf WASM build does not route stderr through printErr, so fall
  // back to context: an encrypted file that qpdf rejects (exit 2) with a
  // password supplied is overwhelmingly a wrong password.
  if (context && exitCode !== 0) {
    if (context.encrypted) return 'wrong-password';
    return 'not-encrypted-or-corrupt';
  }
  return 'failed';
}

/** Cheap trailer scan: encrypted PDFs reference an /Encrypt dictionary. */
export function looksEncrypted(bytes: Uint8Array): boolean {
  const tail = new TextDecoder('latin1').decode(bytes.subarray(Math.max(0, bytes.length - 65536)));
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, Math.min(bytes.length, 65536)));
  return tail.includes('/Encrypt') || head.includes('/Encrypt');
}

export function unlockErrorMessage(kind: UnlockErrorKind): string {
  switch (kind) {
    case 'wrong-password':
      return 'That password did not open this PDF. Check for typos (passwords are case-sensitive) and try again — nothing was uploaded, so retrying is free.';
    case 'not-encrypted-or-corrupt':
      return 'qpdf could not process this file — it may not be encrypted, or it may be corrupt. If it opens normally without a password, it does not need unlocking.';
    default:
      return 'Unlocking failed for this PDF. It may use an encryption scheme qpdf cannot handle, or the file may be damaged.';
  }
}

interface QpdfInstance {
  callMain: (args: string[]) => number;
  FS: {
    writeFile: (path: string, data: Uint8Array) => void;
    readFile: (path: string) => Uint8Array;
    unlink?: (path: string) => void;
  };
}

/**
 * Decrypt `bytes` with the supplied (known) password and return the
 * unencrypted PDF bytes. An empty password is allowed: PDFs that only
 * carry owner restrictions (no open password) unlock with no password.
 * `locateWasm` is injectable for tests; in the browser it defaults to
 * the bundled .wasm asset URL.
 */
export async function unlockPdf(
  bytes: Uint8Array,
  password: string,
  locateWasm?: () => string
): Promise<Uint8Array> {
  const [{ default: createModule }, wasmUrlModule] = await Promise.all([
    import('@neslinesli93/qpdf-wasm'),
    locateWasm ? Promise.resolve(null) : import('@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url'),
  ]);
  const wasmUrl = locateWasm ? locateWasm() : (wasmUrlModule as { default: string }).default;

  let stderr = '';
  const qpdf = (await createModule({
    locateFile: () => wasmUrl,
    noInitialRun: true,
    print: () => {},
    printErr: (line: string) => {
      stderr += `${line}\n`;
    },
  } as never)) as unknown as QpdfInstance;

  qpdf.FS.writeFile('/input.pdf', bytes);
  const args = [
    ...(password ? [`--password=${password}`] : []),
    '--decrypt',
    '/input.pdf',
    '/output.pdf',
  ];
  let exitCode: number;
  try {
    exitCode = qpdf.callMain(args);
  } catch (err) {
    // Emscripten throws ExitStatus for non-zero exits in some builds.
    const status = (err as { status?: number })?.status;
    if (typeof status !== 'number') throw err;
    exitCode = status;
  }

  // qpdf exit codes: 0 = success, 3 = success with warnings (output written).
  if (exitCode === 0 || exitCode === 3) {
    try {
      const out = qpdf.FS.readFile('/output.pdf');
      if (out.length > 0) return out;
    } catch {
      /* fall through to error below */
    }
  }
  throw new Error(
    unlockErrorMessage(
      classifyUnlockError(stderr, exitCode, {
        encrypted: looksEncrypted(bytes),
        passwordSupplied: password.length > 0,
      })
    )
  );
}
