export interface JsonToTsOptions {
  rootName?: string;
  exportInterfaces?: boolean;
  readonlyProps?: boolean;
}

export function toPascalCase(raw: string): string {
  const parts = raw.split(/[^A-Za-z0-9]+/).filter(Boolean);
  let name = parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join('');
  if (!name) name = 'Root';
  if (/^[0-9]/.test(name)) name = `Root${name}`;
  return name;
}

const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const propName = (key: string) => (IDENT.test(key) ? key : JSON.stringify(key));

interface Shape {
  // key -> set of type strings, and how many objects contained the key
  fields: Map<string, { types: Set<string>; seen: number }>;
  count: number;
}

export function jsonToTypescript(value: unknown, options: JsonToTsOptions = {}): string {
  const rootName = toPascalCase(options.rootName?.trim() || 'Root');
  const interfaces = new Map<string, Shape>();
  const order: string[] = [];

  const ensure = (name: string): Shape => {
    let shape = interfaces.get(name);
    if (!shape) {
      shape = { fields: new Map(), count: 0 };
      interfaces.set(name, shape);
      order.push(name);
    }
    return shape;
  };

  const uniqueName = (base: string, sampleKeys: string[]): string => {
    const existing = interfaces.get(base);
    if (!existing) return base;
    const existingKeys = [...existing.fields.keys()].sort().join(',');
    if (existingKeys === [...sampleKeys].sort().join(',')) return base;
    let n = 2;
    while (interfaces.has(`${base}${n}`)) n++;
    return `${base}${n}`;
  };

  const typeOf = (v: unknown, suggestedName: string, forceName = false): string => {
    if (v === null) return 'null';
    if (Array.isArray(v)) {
      if (v.length === 0) return 'unknown[]';
      const itemName = suggestedName.endsWith('s') ? suggestedName.slice(0, -1) : `${suggestedName}Item`;
      const types = [...new Set(v.map((item) => typeOf(item, itemName, true)))];
      const inner = types.length === 1 ? types[0] : `(${types.join(' | ')})`;
      return `${inner}[]`;
    }
    switch (typeof v) {
      case 'string':
        return 'string';
      case 'number':
        return 'number';
      case 'boolean':
        return 'boolean';
      case 'object': {
        const obj = v as Record<string, unknown>;
        const name = forceName ? toPascalCase(suggestedName) : uniqueName(toPascalCase(suggestedName), Object.keys(obj));
        const shape = ensure(name);
        shape.count++;
        for (const [key, val] of Object.entries(obj)) {
          const field = shape.fields.get(key) ?? { types: new Set<string>(), seen: 0 };
          field.types.add(typeOf(val, `${name}${toPascalCase(key)}`));
          field.seen++;
          shape.fields.set(key, field);
        }
        return name;
      }
      default:
        return 'unknown';
    }
  };

  const rootType = typeOf(value, rootName);
  const exp = options.exportInterfaces === false ? '' : 'export ';
  const ro = options.readonlyProps ? 'readonly ' : '';
  const blocks: string[] = [];

  if (!interfaces.has(rootName) || rootType !== rootName) {
    blocks.push(`${exp}type ${rootName} = ${rootType};`);
  }
  for (const name of order) {
    const shape = interfaces.get(name)!;
    const lines = [...shape.fields.entries()].map(([key, field]) => {
      const optional = field.seen < shape.count ? '?' : '';
      return `  ${ro}${propName(key)}${optional}: ${[...field.types].join(' | ')};`;
    });
    blocks.push(`${exp}interface ${name} {\n${lines.join('\n')}\n}`);
  }
  return blocks.join('\n\n') + '\n';
}
