import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  Activity,
  AlertCircle,
  Binary,
  Check,
  ChevronRight,
  Clipboard,
  Command,
  Copy,
  FileCode2,
  Keyboard,
  RotateCcw,
  Send,
  Terminal,
  Wifi,
} from 'lucide-react';
import { useConvertTextToBinary, useDecodeBinaryToText, useHealthCheck } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import NotFound from '@/pages/not-found';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

const examples = [
  { label: 'Hello, world!', value: 'Hello, world!' },
  { label: 'A quick test', value: 'ASCII' },
];

const decodeExamples = [
  { label: 'Hello, world!', value: '01001000 01100101 01101100 01101100 01101111 00101100 00100000 01110111 01101111 01110010 01101100 01100100 00100001' },
  { label: 'Binary signal', value: '01000010 01101001 01101110 01100001 01110010 01111001' },
  { label: 'A quick test', value: '01000001 01010011 01000011 01001001' },
];

type Mode = 'encode' | 'decode';

function CopyButton({ value, label = 'Copy' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      disabled={!value}
      data-testid="button-copy-result"
      className="signal-copy-button"
      aria-label={copied ? 'Copied' : label}
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}

function StatusPill() {
  const { data, isLoading, isError } = useHealthCheck();
  const status = data?.status?.toLowerCase();
  const online = Boolean(data) && status !== 'error';

  return (
    <div className="status-pill" data-testid="status-service">
      <span className={`status-dot ${isLoading ? 'status-dot-pulse' : online && !isError ? 'status-dot-live' : 'status-dot-down'}`} />
      <span>{isLoading ? 'Checking service' : online && !isError ? 'Customized Converter' : 'Service unavailable'}</span>
    </div>
  );
}

function EmptyResult() {
  return (
    <div className="empty-result" data-testid="state-empty-result">
      <div className="empty-wave" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="eyebrow">Awaiting input</p>
      <h3>Your signal will appear here</h3>
      <p>Type a message on the left, then convert it to inspect every byte.</p>
    </div>
  );
}

function LoadingResult() {
  return (
    <div className="loading-result" data-testid="state-loading-result" aria-label="Converting text">
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-line" />
      <div className="skeleton skeleton-line skeleton-short" />
      <div className="skeleton skeleton-block" />
      <div className="skeleton skeleton-line" />
    </div>
  );
}

function Home() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [result, setResult] = useState<convertPreviewType | null>(null);
  const [copiedInput, setCopiedInput] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const convert = useConvertTextToBinary();
  const decode = useDecodeBinaryToText();
  const mutateRef = useRef(convert.mutate);
  mutateRef.current = convert.mutate;

  const characterCount = [...text].length;
  const progress = Math.min((characterCount / 5000) * 100, 100);

  const binaryGroups = useMemo(() => {
    if (!result) return [];
    return result.characters.map((character) => character.binary);
  }, [result]);

  const submit = useCallback(() => {
    if (!text.trim() || convert.isPending || decode.isPending) return;
    if (mode === 'encode') {
      mutateRef.current(
        { data: { text } },
        {
          onSuccess: (nextResult) => setResult(nextResult),
        },
      );
    } else {
      decode.mutate(
        { data: { binary: text } },
        {
          onSuccess: (nextResult) => setResult(nextResult),
        },
      );
    }
  }, [convert.isPending, decode, mode, text]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        submit();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [submit]);

  const clear = () => {
    setText('');
    setResult(null);
    convert.reset();
    decode.reset();
    textareaRef.current?.focus();
  };

  const loadExample = (value: string) => {
    setText(value);
    setResult(null);
    convert.reset();
    decode.reset();
    textareaRef.current?.focus();
  };

  const switchMode = (nextMode: Mode) => {
    setMode(nextMode);
    setText('');
    setResult(null);
    convert.reset();
    decode.reset();
    textareaRef.current?.focus();
  };

  const isPending = convert.isPending || decode.isPending;
  const isError = convert.isError || decode.isError;

  const copyInput = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedInput(true);
      window.setTimeout(() => setCopiedInput(false), 1800);
    } catch {
      setCopiedInput(false);
    }
  };

  return (
    <main className="app-shell">
      <aside className="side-rail">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span>1</span><span>0</span><span>1</span>
          </div>
          <div>
            <p className="brand-name">ASCII<span>/</span>BIN</p>
            <p className="brand-caption">signal analyzer</p>
          </div>
        </div>

        <div className="rail-rule" />
        <div className="rail-intro">
          <p className="eyebrow rail-eyebrow">Encoding utility 01</p>
          <h1>{mode === 'encode' ? <>Read the<br /><em>signal.</em></> : <>Decode the<br /><em>signal.</em></>}</h1>
          <p>{mode === 'encode' ? 'Translate plain text into the byte-level language machines understand.' : 'Translate 8-bit ASCII groups back into the words they represent.'}</p>
        </div>

        <div className="rail-diagram" aria-hidden="true">
          <div className="diagram-label"><span>LOW</span><span>HIGH</span></div>
          <div className="signal-grid">
            {[1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0].map((bit, index) => (
              <div className={`signal-bit ${bit ? 'signal-bit-high' : ''}`} key={index}>
                <span>{bit}</span>
              </div>
            ))}
          </div>
          <p className="diagram-foot"><Activity size={13} /> 8-bit ASCII / base 2</p>
        </div>

        <div className="rail-help">
          <div className="help-icon"><Keyboard size={15} /></div>
          <div>
            <p>Quick convert</p>
            <span><kbd>⌘</kbd><kbd>↵</kbd> to run</span>
          </div>
        </div>
        <div className="rail-footer"><span>v1.0.0</span><span>UTF-8 compatible</span></div>
      </aside>

      <section className="workbench">
        <header className="topbar">
          <div className="breadcrumb"><span>TOOLS</span><ChevronRight size={13} /><strong>ASCII BINARY</strong></div>
          <StatusPill />
        </header>

        <div className="workspace">
          <section className="input-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Input buffer</p>
                <h2>{mode === 'encode' ? <>Plain text <span>→</span> binary</> : <>Binary <span>→</span> plain text</>}</h2>
              </div>
              <div className="input-meta"><span className="live-indicator" /> {mode === 'encode' ? 'accepts ASCII' : 'accepts 8-bit groups'}</div>
            </div>

            <div className="mode-switch" role="tablist" aria-label="Conversion mode">
              <button type="button" role="tab" aria-selected={mode === 'encode'} className={mode === 'encode' ? 'mode-tab mode-tab-active' : 'mode-tab'} onClick={() => switchMode('encode')}>Encode text</button>
              <button type="button" role="tab" aria-selected={mode === 'decode'} className={mode === 'decode' ? 'mode-tab mode-tab-active' : 'mode-tab'} onClick={() => switchMode('decode')}>Decode binary</button>
            </div>

            <div className="editor-shell">
              <div className="editor-toolbar">
                <div className="toolbar-file"><FileCode2 size={15} /><span>{mode === 'encode' ? 'message.txt' : 'binary.txt'}</span></div>
                <div className="toolbar-actions">
                  <button type="button" onClick={copyInput} disabled={!text} data-testid="button-copy-input" className="icon-button" aria-label="Copy input">
                    {copiedInput ? <Check size={15} /> : <Clipboard size={15} />}
                  </button>
                  <button type="button" onClick={clear} disabled={!text && !result} data-testid="button-clear-input" className="icon-button" aria-label="Clear input"><RotateCcw size={15} /></button>
                </div>
              </div>
              <textarea
                ref={textareaRef}
                value={text}
                onChange={(event) => setText(event.target.value.slice(0, 5000))}
                placeholder={mode === 'encode' ? 'Start typing something...' : 'Paste 8-bit groups, e.g. 01001000 01101001...'}
                spellCheck="false"
                data-testid="input-conversion-text"
                aria-label="Text to convert"
                className="signal-editor"
              />
              <div className="editor-footer">
                <span className="editor-hint"><Terminal size={13} /> {mode === 'encode' ? 'one character = one byte' : 'one group = one character'}</span>
                <span className={characterCount > 4900 ? 'counter-warning' : ''} data-testid="text-character-count">{characterCount.toLocaleString()} / 5,000</span>
              </div>
            </div>

            <div className="example-row">
              <span className="example-label">Try an example</span>
              {(mode === 'encode' ? examples : decodeExamples).map((example) => (
                <button type="button" key={example.label} onClick={() => loadExample(example.value)} data-testid={`button-example-${example.label.replaceAll(' ', '-').toLowerCase()}`} className="example-chip">
                  {example.label}
                </button>
              ))}
            </div>

            <div className="convert-row">
              <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
              <button type="button" onClick={submit} disabled={!text.trim() || isPending} data-testid="button-convert" className="convert-button">
                {isPending ? <><span className="button-loader" /> Converting</> : <><Send size={16} /> {mode === 'encode' ? 'Encode signal' : 'Decode signal'} <kbd>⌘ ↵</kbd></>}
              </button>
            </div>
            {isError && (
              <div className="error-banner" role="alert" data-testid="state-conversion-error">
                <AlertCircle size={17} />
                <span>{mode === 'decode' ? 'Decode failed. Use space-separated 8-bit ASCII groups, then try again.' : 'Conversion failed. Check that the service is available, then try again.'}</span>
                <button type="button" onClick={submit} data-testid="button-retry-conversion">Retry</button>
              </div>
            )}
          </section>

          <section className="output-panel">
            <div className="section-heading output-heading">
              <div>
                <p className="eyebrow">Output stream</p>
                <h2>{mode === 'encode' ? <>Byte <span>readout</span></> : <>Decoded <span>text</span></>}</h2>
              </div>
              {result && !convert.isPending && <CopyButton value={result.binary} label="Copy all" />}
            </div>

            <div className={`result-shell ${result ? 'has-result' : ''}`}>
              {convert.isPending ? <LoadingResult /> : result ? (
                <div className="result-content" data-testid="state-conversion-result">
                  <div className="result-summary">
                    <div className="summary-value"><strong>{result.byteCount}</strong><span>bytes</span></div>
                    <div className="summary-divider" />
                    <div className="summary-value"><strong>{result.characterCount}</strong><span>characters</span></div>
                    <div className="result-source"><span className="status-dot status-dot-live" /> converted just now</div>
                  </div>
                  <div className="binary-display">
                    <div className="binary-label"><span>{mode === 'encode' ? '8-BIT REPRESENTATION' : 'DECODED TEXT'}</span><span>{mode === 'encode' ? 'BASE 2' : 'ASCII'}</span></div>
                    {mode === 'decode' ? (
                      <div className="decoded-text" data-testid="text-decoded-result">{result.text}</div>
                    ) : (
                      <div className="binary-value" data-testid="text-binary-result">
                        {binaryGroups.map((group, index) => (
                          <span className="byte-group" key={`${group}-${index}`}><i>{group.slice(0, 4)}</i>{group.slice(4)}<b>{index < binaryGroups.length - 1 ? ' ' : ''}</b></span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : <EmptyResult />}
            </div>

            {result && (
              <div className="character-section">
                <div className="character-header">
                  <div><p className="eyebrow">Character map</p><h3>Inspect each byte</h3></div>
                  <span>{result.characters.length} signals</span>
                </div>
                <div className="character-list" data-testid="list-character-map">
                  {result.characters.map((character) => (
                    <div className="character-row" key={`${character.position}-${character.binary}`}>
                      <span className="character-position">{String(character.position).padStart(2, '0')}</span>
                      <span className="character-glyph">{character.display === 'space' ? '·' : character.character}</span>
                      <span className="character-name">{character.display}</span>
                      <span className="character-ascii">DEC <strong>{character.ascii}</strong></span>
                      <code>{character.binary}</code>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="workbench-footer">
          <span><Wifi size={13} /> Service health checked automatically</span>
          <span className="footer-separator" />
          <span>ASCII printable range: 0–127</span>
          <span className="footer-spacer" />
          <span><Command size={13} /> Built for clear signals</span>
        </footer>
      </section>
    </main>
  );
}

type convertPreviewType = {
  text: string;
  binary: string;
  characters: Array<{ character: string; display: string; ascii: number; binary: string; position: number }>;
  characterCount: number;
  byteCount: number;
};

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Home} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Router />
      </WouterRouter>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;