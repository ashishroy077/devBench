import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { EditorState, Compartment, StateEffect, StateField, RangeSetBuilder } from '@codemirror/state';
import {
  Decoration,
  type DecorationSet,
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  placeholder as cmPlaceholder,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import {
  bracketMatching,
  foldGutter,
  indentUnit,
  HighlightStyle,
  syntaxHighlighting,
} from '@codemirror/language';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { json } from '@codemirror/lang-json';
import { yaml } from '@codemirror/lang-yaml';
import { tags } from '@lezer/highlight';
import { Upload } from 'lucide-react';
import { usePreferences } from '../contexts/PreferencesContext';
import { LARGE_PAYLOAD_THRESHOLD_BYTES } from '../utils/fileHelpers';

export interface CodeEditorHandle {
  jumpTo: (line: number, column: number) => void;
  focus: () => void;
}

interface CodeEditorProps {
  value: string;
  onChange?: (value: string) => void;
  language?: 'json' | 'yaml' | 'text';
  readOnly?: boolean;
  placeholder?: string;
  errorLine?: number | null;
  className?: string;
  borderless?: boolean;
  ariaLabel?: string;
  onLargeFileWarning?: (sizeBytes: number) => void;
}

const setErrorLineEffect = StateEffect.define<number | null>();
const errorLineDecoration = Decoration.line({ class: 'cm-error-line' });

const errorLineField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    for (const effect of tr.effects) {
      if (effect.is(setErrorLineEffect)) {
        if (!effect.value || effect.value < 1 || effect.value > tr.state.doc.lines) {
          return Decoration.none;
        }
        const line = tr.state.doc.line(effect.value);
        const builder = new RangeSetBuilder<Decoration>();
        builder.add(line.from, line.from, errorLineDecoration);
        return builder.finish();
      }
    }
    return decorations.map(tr.changes);
  },
  provide: (f) => EditorView.decorations.from(f),
});

const emeraldDarkTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#151719',
      color: '#E5E7EB',
    },
    '.cm-gutters': {
      backgroundColor: '#151719',
      color: '#4B5563',
      borderRight: '1px solid #22252A',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#1C1E22',
      color: '#9CA3AF',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(42, 201, 132, 0.04)',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#47DE97',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(42, 201, 132, 0.18)',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'rgba(42, 201, 132, 0.16)',
      outline: '1px solid rgba(71, 222, 151, 0.35)',
    },
  },
  { dark: true }
);

const emeraldDarkHighlight = HighlightStyle.define([
  { tag: tags.propertyName, color: '#60A5FA' },
  { tag: tags.string, color: '#47DE97' },
  { tag: tags.number, color: '#F7931A' },
  { tag: [tags.bool, tags.null, tags.atom], color: '#A78BFA' },
  { tag: tags.comment, color: '#6B7280', fontStyle: 'italic' },
  { tag: tags.punctuation, color: '#6B7280' },
  { tag: tags.keyword, color: '#A78BFA' },
]);

const crispLightTheme = EditorView.theme(
  {
    '&': {
      backgroundColor: '#FFFFFF',
      color: '#111827',
    },
    '.cm-gutters': {
      backgroundColor: '#F7F8FA',
      color: '#9CA3AF',
      borderRight: '1px solid #EDF0F4',
    },
    '.cm-activeLineGutter': {
      backgroundColor: '#EDF0F4',
      color: '#374151',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(19, 136, 80, 0.04)',
    },
    '&.cm-focused .cm-cursor': {
      borderLeftColor: '#138850',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(42, 201, 132, 0.18)',
    },
  },
  { dark: false }
);

const crispLightHighlight = HighlightStyle.define([
  { tag: tags.propertyName, color: '#2F76E8' },
  { tag: tags.string, color: '#138850' },
  { tag: tags.number, color: '#D97706' },
  { tag: [tags.bool, tags.null, tags.atom], color: '#7C3AED' },
  { tag: tags.comment, color: '#9CA3AF', fontStyle: 'italic' },
  { tag: tags.punctuation, color: '#9CA3AF' },
  { tag: tags.keyword, color: '#7C3AED' },
]);

function getThemeExtensions(mode: 'dark' | 'light') {
  return mode === 'dark'
    ? [emeraldDarkTheme, syntaxHighlighting(emeraldDarkHighlight)]
    : [crispLightTheme, syntaxHighlighting(crispLightHighlight)];
}

function getLanguageExtension(lang: 'json' | 'yaml' | 'text') {
  if (lang === 'json') return json();
  if (lang === 'yaml') return yaml();
  return [];
}

export const CodeEditor = forwardRef<CodeEditorHandle, CodeEditorProps>(
  (
    {
      value,
      onChange,
      language = 'text',
      readOnly = false,
      placeholder,
      errorLine = null,
      className = '',
      borderless = false,
      ariaLabel,
      onLargeFileWarning,
    },
    ref
  ) => {
    const { prefs } = usePreferences();
    const hostRef = useRef<HTMLDivElement | null>(null);
    const viewRef = useRef<EditorView | null>(null);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const themeComp = useRef(new Compartment()).current;
    const langComp = useRef(new Compartment()).current;
    const readOnlyComp = useRef(new Compartment()).current;
    const fontComp = useRef(new Compartment()).current;
    const indentComp = useRef(new Compartment()).current;

    const [isDragging, setIsDragging] = useState(false);

    useImperativeHandle(ref, () => ({
      jumpTo(line: number, column: number) {
        const view = viewRef.current;
        if (!view) return;
        const clampedLine = Math.max(1, Math.min(line, view.state.doc.lines));
        const lineInfo = view.state.doc.line(clampedLine);
        const clampedCol = Math.max(1, Math.min(column, lineInfo.length + 1));
        const pos = lineInfo.from + clampedCol - 1;
        view.dispatch({
          selection: { anchor: pos },
          effects: EditorView.scrollIntoView(pos, { y: 'center' }),
        });
        view.focus();
      },
      focus() {
        viewRef.current?.focus();
      },
    }));

    useEffect(() => {
      if (!hostRef.current) return;

      const indentStr =
        prefs.tabWidth === 'tab' ? '\t' : ' '.repeat(prefs.tabWidth);

      const state = EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          foldGutter(),
          bracketMatching(),
          highlightSelectionMatches(),
          errorLineField,
          keymap.of([...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab]),
          langComp.of(getLanguageExtension(language)),
          readOnlyComp.of([
            EditorState.readOnly.of(readOnly),
            EditorView.editable.of(!readOnly),
          ]),
          themeComp.of(getThemeExtensions(prefs.theme)),
          fontComp.of(
            EditorView.theme({
              '&': { fontSize: `${prefs.fontSize}px` },
              '.cm-content': { fontFamily: 'inherit', padding: '10px 0' },
              '.cm-gutters': { fontSize: `${Math.max(11, prefs.fontSize - 1)}px` },
            })
          ),
          indentComp.of(indentUnit.of(indentStr)),
          placeholder ? cmPlaceholder(placeholder) : [],
          EditorView.lineWrapping,
          EditorView.updateListener.of((update) => {
            if (update.docChanged && onChangeRef.current) {
              onChangeRef.current(update.state.doc.toString());
            }
          }),
          ariaLabel ? EditorView.contentAttributes.of({ 'aria-label': ariaLabel }) : [],
        ],
      });

      const view = new EditorView({
        state,
        parent: hostRef.current,
      });
      viewRef.current = view;

      return () => {
        view.destroy();
        viewRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
      const view = viewRef.current;
      if (!view) return;
      const current = view.state.doc.toString();
      if (current !== value) {
        view.dispatch({
          changes: { from: 0, to: current.length, insert: value },
        });
      }
    }, [value]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: themeComp.reconfigure(getThemeExtensions(prefs.theme)),
      });
    }, [prefs.theme, themeComp]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: fontComp.reconfigure(
          EditorView.theme({
            '&': { fontSize: `${prefs.fontSize}px` },
            '.cm-content': { fontFamily: 'inherit', padding: '10px 0' },
            '.cm-gutters': { fontSize: `${Math.max(11, prefs.fontSize - 1)}px` },
          })
        ),
      });
    }, [prefs.fontSize, fontComp]);

    useEffect(() => {
      const indentStr =
        prefs.tabWidth === 'tab' ? '\t' : ' '.repeat(prefs.tabWidth);
      viewRef.current?.dispatch({
        effects: indentComp.reconfigure(indentUnit.of(indentStr)),
      });
    }, [prefs.tabWidth, indentComp]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: langComp.reconfigure(getLanguageExtension(language)),
      });
    }, [language, langComp]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: readOnlyComp.reconfigure([
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
        ]),
      });
    }, [readOnly, readOnlyComp]);

    useEffect(() => {
      viewRef.current?.dispatch({
        effects: setErrorLineEffect.of(errorLine ?? null),
      });
    }, [errorLine]);

    const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
      if (readOnly || !onChange) return;
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file.size >= LARGE_PAYLOAD_THRESHOLD_BYTES) {
          onLargeFileWarning?.(file.size);
        }
        const text = await file.text();
        onChange(text);
      }
    };

    const borderClass = borderless
      ? ''
      : 'rounded-xl border border-[#E8ECF0] dark:border-[#24272C]';

    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-white dark:bg-[#151719] ${borderClass} ${className}`}
        onDragOver={(e) => {
          if (!readOnly && e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <div ref={hostRef} className="h-full w-full" />
        {isDragging && !readOnly && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#2AC984]/10 backdrop-blur-[1px] border-2 border-dashed border-[#2AC984] rounded-xl">
            <Upload className="h-5 w-5 text-[#2AC984]" />
            <span className="text-xs font-medium text-[#138850] dark:text-[#47DE97]">
              Drop file to load
            </span>
          </div>
        )}
      </div>
    );
  }
);

CodeEditor.displayName = 'CodeEditor';
