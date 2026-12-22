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
  }
};
