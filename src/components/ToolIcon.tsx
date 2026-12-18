import React from 'react';
import {
  Braces,
  FileCode2,
  FileDiff,
  GitCompare,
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
    case 'json-diff':
      return <GitCompare className={className} />;
    case 'yaml-diff':
      return <Split className={className} />;
    case 'text-diff':
      return <FileDiff className={className} />;
    case 'regex':
      return <Regex className={className} />;
  }
};
