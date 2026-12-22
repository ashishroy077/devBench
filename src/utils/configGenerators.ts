export type GitignorePresetId =
  | 'node'
  | 'python'
  | 'rust'
  | 'go'
  | 'docker'
  | 'env'
  | 'vscode'
  | 'jetbrains'
  | 'macos'
  | 'windows'
  | 'linux';

export const GITIGNORE_PRESETS: { id: GitignorePresetId; label: string; lines: string[] }[] = [
  {
    id: 'env',
    label: 'Secrets & .env',
    lines: ['# Secrets & environment files', '.env', '.env.*', '!.env.example', '*.pem', '*.key'],
  },
  {
    id: 'node',
    label: 'Node / React / Vite',
    lines: ['# Node.js / frontend', 'node_modules/', 'dist/', 'build/', '.next/', 'coverage/', '*.log', 'npm-debug.log*'],
  },
  {
    id: 'python',
    label: 'Python / uv / venv',
    lines: ['# Python', '__pycache__/', '*.py[cod]', '.venv/', 'venv/', '.pytest_cache/', '.mypy_cache/', '.ruff_cache/', 'dist/', '*.egg-info/'],
  },
  {
    id: 'rust',
    label: 'Rust / Cargo',
    lines: ['# Rust', '/target/', '**/*.rs.bk'],
  },
  {
    id: 'go',
    label: 'Go',
    lines: ['# Go', '*.exe', '*.test', '*.out', 'vendor/'],
  },
  {
    id: 'docker',
    label: 'Docker',
    lines: ['# Docker local overrides', 'docker-compose.override.yml', '.docker/'],
  },
  {
    id: 'vscode',
    label: 'VS Code',
    lines: ['# VS Code', '.vscode/*', '!.vscode/extensions.json', '!.vscode/settings.json'],
  },
  {
    id: 'jetbrains',
    label: 'JetBrains',
    lines: ['# JetBrains IDEs', '.idea/', '*.iml'],
  },
  {
    id: 'macos',
    label: 'macOS',
    lines: ['# macOS', '.DS_Store', '.AppleDouble', '._*'],
  },
  {
    id: 'windows',
    label: 'Windows',
    lines: ['# Windows', 'Thumbs.db', 'Desktop.ini', '*.lnk'],
  },
  {
    id: 'linux',
    label: 'Linux',
    lines: ['# Linux', '*~', '.fuse_hidden*', '.Trash-*'],
  },
];

export function generateGitignore(selected: GitignorePresetId[]): string {
  const blocks = GITIGNORE_PRESETS.filter((p) => selected.includes(p.id)).map((p) => p.lines.join('\n'));
  return blocks.length > 0 ? blocks.join('\n\n') + '\n' : '# Select at least one preset above\n';
}

export interface ComposeOptions {
  appName: string;
  hostPort: string;
  containerPort: string;
  db: 'none' | 'postgres' | 'mysql';
  redis: boolean;
  envFile: boolean;
}

export function generateDockerCompose(opts: ComposeOptions): string {
  const app = (opts.appName || 'web').toLowerCase().replace(/[^a-z0-9-_]/g, '');
  const lines: string[] = ['services:', `  ${app}:`, '    build: .', '    ports:', `      - "${opts.hostPort || '8080'}:${opts.containerPort || '3000'}"`];
  if (opts.envFile) {
    lines.push('    env_file:', '      - .env');
  }
  const deps: string[] = [];
  if (opts.db !== 'none') deps.push('db');
  if (opts.redis) deps.push('redis');
  if (deps.length > 0) {
    lines.push('    depends_on:');
    for (const d of deps) lines.push(`      - ${d}`);
  }
  lines.push('    restart: unless-stopped');

  const volumes: string[] = [];
  if (opts.db === 'postgres') {
    volumes.push('db-data');
    lines.push(
      '',
      '  db:',
      '    image: postgres:16-alpine',
      '    environment:',
      '      POSTGRES_DB: app',
      '      POSTGRES_USER: app',
      '      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-change-me}',
      '    volumes:',
      '      - db-data:/var/lib/postgresql/data',
      '    restart: unless-stopped'
    );
  } else if (opts.db === 'mysql') {
    volumes.push('db-data');
    lines.push(
      '',
      '  db:',
      '    image: mysql:8.4',
      '    environment:',
      '      MYSQL_DATABASE: app',
      '      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD:-change-me}',
      '    volumes:',
      '      - db-data:/var/lib/mysql',
      '    restart: unless-stopped'
    );
  }

  if (opts.redis) {
    volumes.push('redis-data');
    lines.push(
      '',
      '  redis:',
      '    image: redis:7-alpine',
      '    volumes:',
      '      - redis-data:/data',
      '    restart: unless-stopped'
    );
  }

  if (volumes.length > 0) {
    lines.push('', 'volumes:');
    for (const v of volumes) lines.push(`  ${v}:`);
  }

  return lines.join('\n') + '\n';
}

export interface NginxOptions {
  mode: 'spa' | 'proxy' | 'redirect';
  domain: string;
  upstreamPort: string;
  targetUrl: string;
  rootPath: string;
  gzip: boolean;
  securityHeaders: boolean;
}

export function generateNginxConfig(opts: NginxOptions): string {
  const domain = opts.domain.trim() || 'example.com';
  const lines: string[] = ['server {', '    listen 80;', `    server_name ${domain} www.${domain};`];

  if (opts.mode === 'redirect') {
    const target = opts.targetUrl.trim() || `https://${domain}`;
    lines.push(`    return 301 ${target}$request_uri;`, '}');
    return lines.join('\n') + '\n';
  }

  if (opts.securityHeaders) {
    lines.push(
      '',
      '    add_header X-Content-Type-Options "nosniff" always;',
      '    add_header X-Frame-Options "SAMEORIGIN" always;',
      '    add_header Referrer-Policy "strict-origin-when-cross-origin" always;'
    );
  }

  if (opts.gzip) {
    lines.push(
      '',
      '    gzip on;',
      '    gzip_types text/plain text/css application/json application/javascript image/svg+xml;',
      '    gzip_min_length 1024;'
    );
  }

  if (opts.mode === 'spa') {
    const root = opts.rootPath.trim() || '/var/www/app/dist';
    lines.push(
      '',
      `    root ${root};`,
      '    index index.html;',
      '',
      '    location / {',
      '        try_files $uri $uri/ /index.html;',
      '    }'
    );
  } else {
    const port = opts.upstreamPort.trim() || '3000';
    lines.push(
      '',
      '    location / {',
      `        proxy_pass http://127.0.0.1:${port};`,
      '        proxy_http_version 1.1;',
      '        proxy_set_header Host $host;',
      '        proxy_set_header X-Real-IP $remote_addr;',
      '        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;',
      '        proxy_set_header X-Forwarded-Proto $scheme;',
      '    }'
    );
  }

  lines.push('}');
  return lines.join('\n') + '\n';
}
