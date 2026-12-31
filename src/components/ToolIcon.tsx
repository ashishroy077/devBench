import React from 'react';
import {
  ArrowRightLeft,
  Binary,
  Braces,
  Clock,
  FileCode2,
  FileDiff,
  FileSliders,
  Fingerprint,
  GitCompare,
  KeyRound,
  QrCode,
  Regex,
  Split,
  Database,
  FileText,
  FileCog,
  ImageDown,
  Scaling,
  Files,
  ShieldCheck,
  Palette,
  Network,
  FileLock2,
  LockOpen,
  FileType2,
  RotateCw,
} from 'lucide-react';
import type { ToolId } from '../types/tools';

export const ToolIcon: React.FC<{ id: Exclude<ToolId, 'home'>; className?: string }> = ({
  id,
  className = 'h-4 w-4',
}) => {
  switch (id) {
    case 'json':
      return <Braces className={className} />;
    case 'yaml':
      return <FileCode2 className={className} />;
    case 'convert':
      return <ArrowRightLeft className={className} />;
    case 'json-diff':
      return <GitCompare className={className} />;
    case 'yaml-diff':
      return <Split className={className} />;
    case 'text-diff':
      return <FileDiff className={className} />;
    case 'regex':
      return <Regex className={className} />;
    case 'jwt':
      return <KeyRound className={className} />;
    case 'codec':
      return <Binary className={className} />;
    case 'time-cron':
      return <Clock className={className} />;
    case 'uuid':
      return <Fingerprint className={className} />;
    case 'config-gen':
      return <FileSliders className={className} />;
    case 'qr-barcode':
      return <QrCode className={className} />;
    case 'hash-password':
      return <ShieldCheck className={className} />;
    case 'sql':
      return <Database className={className} />;
    case 'markdown':
      return <FileText className={className} />;
    case 'toml-env':
      return <FileCog className={className} />;
    case 'image':
      return <ImageDown className={className} />;
    case 'pdf-resizer':
      return <Scaling className={className} />;
    case 'pdf-merger':
      return <Files className={className} />;
    case 'unlock-pdf':
      return <LockOpen className={className} />;
    case 'color':
      return <Palette className={className} />;
    case 'subnet':
      return <Network className={className} />;
    case 'chmod':
      return <FileLock2 className={className} />;
    case 'json-typescript':
      return <FileType2 className={className} />;
    case 'rotate-pdf':
      return <RotateCw className={className} />;
  }
};
