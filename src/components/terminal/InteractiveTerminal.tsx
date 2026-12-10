import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { isSafeNavigationHref } from '../../lib/links';
import { getAutocompleteSuggestions } from '../../lib/terminal/autocomplete';
import {
  executeTerminalCommand,
  isValidPersistedCommand,
  MAX_TERMINAL_HISTORY,
  MAX_TERMINAL_OUTPUT_BLOCKS,
} from '../../lib/terminal/handlers';
import { MAX_TERMINAL_INPUT_LENGTH, parseTerminalCommand } from '../../lib/terminal/parser';
import {
  readSafeSessionHistory,
  writeSafeSessionHistory,
} from '../../lib/terminal/storage';
import type {
  TerminalLine,
  TerminalOutputBlock,
  TerminalPayload,
  VirtualCwd,
} from '../../lib/terminal/types';

export interface InteractiveTerminalProps {
  readonly payload: TerminalPayload;
}

const QUICK_COMMANDS = [
  'help',
  'whoami',
  'ls projects/',
  'cat projects/tracelens',
  'skills',
  'certifications',
  'contact',
] as const;

function buildInitialBlocks(payload: TerminalPayload): TerminalOutputBlock[] {
  const whoamiResult = executeTerminalCommand('whoami', payload, { cwd: '~', history: [] });
  const lsResult = executeTerminalCommand('ls projects/', payload, { cwd: '~', history: [] });
  return [
    {
      id: 'init-whoami',
      command: 'whoami',
      cwd: '~',
      lines: whoamiResult.lines,
    },
    {
      id: 'init-ls-projects',
      command: 'ls projects/',
      cwd: '~',
      lines: lsResult.lines,
    },
  ];
}

function lineColorClass(kind: TerminalLine['kind']): string {
  switch (kind) {
    case 'accent':
      return 'text-[#7CC4FA]';
    case 'muted':
      return 'text-[#94A3B8]';
    case 'warning':
      return 'text-[#EAB308]';
    case 'error':
      return 'text-[#EF4444]';
    default:
      return 'text-[#E2E8F0]';
  }
}

export default function InteractiveTerminal({ payload }: InteractiveTerminalProps) {
  const inputId = useId();
  const labelId = useId();
  const outputId = useId();
  const hintId = useId();
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [cwd, setCwd] = useState<VirtualCwd>('~');
  const [blocks, setBlocks] = useState<TerminalOutputBlock[]>(() => buildInitialBlocks(payload));
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [input, setInput] = useState<string>('');
  const [suggestionsDismissed, setSuggestionsDismissed] = useState<boolean>(false);
  const [isExpandedMobile, setIsExpandedMobile] = useState<boolean>(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const outputRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const blockCounterRef = useRef<number>(0);

  const projectSlugs = useMemo(
    () => payload.projects.map((p) => p.slug),
    [payload.projects],
  );

  const suggestions = useMemo(() => {
    if (suggestionsDismissed) return [];
    return getAutocompleteSuggestions(input, projectSlugs, cwd);
  }, [input, projectSlugs, cwd, suggestionsDismissed]);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    setHistory(readSafeSessionHistory(payload));
  }, [payload]);

  useEffect(() => {
    if (outputRef.current) {
      outputRef.current.scrollTop = outputRef.current.scrollHeight;
    }
  }, [blocks]);

  function runCommand(rawCommand: string): void {
    const parsed = parseTerminalCommand(rawCommand);
    const result = executeTerminalCommand(rawCommand, payload, { cwd, history });

    if (result.nextCwd) {
      setCwd(result.nextCwd);
    }

    let nextHistory = history;
    if (result.recordInHistory && parsed.normalized && isValidPersistedCommand(parsed.normalized, payload)) {
      const updated = [...history, parsed.normalized].slice(-MAX_TERMINAL_HISTORY);
      nextHistory = updated;
      setHistory(updated);
      writeSafeSessionHistory(updated);
    }
    setHistoryIndex(-1);

    if (result.clearOutput) {
      setBlocks([]);
      setInput('');
      setSuggestionsDismissed(false);
      setLiveAnnouncement('Terminal output cleared');
      return;
    }

    if (parsed.normalized) {
      blockCounterRef.current += 1;
      const newBlock: TerminalOutputBlock = {
        id: `cmd-${blockCounterRef.current}`,
        command: parsed.normalized,
        cwd,
        lines: result.lines,
      };
      setBlocks((prev) => [...prev, newBlock].slice(-MAX_TERMINAL_OUTPUT_BLOCKS));

      if (parsed.truncated) {
        setLiveAnnouncement('Input exceeded 128-character limit and was rejected');
      } else if (!result.handled) {
        setLiveAnnouncement(`Error executing ${parsed.command || 'command'}`);
      } else if (result.navigation) {
        setLiveAnnouncement(`Navigated to ${result.navigation.label}`);
      } else {
        setLiveAnnouncement(`Executed ${parsed.command}`);
      }
    }

    setInput('');
    setSuggestionsDismissed(false);

    if (result.navigation && isSafeNavigationHref(result.navigation.href)) {
      if (result.navigation.external) {
        window.open(result.navigation.href, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(result.navigation.href);
      }
    }

    // Keep unused variable lint quiet if nextHistory wasn't needed synchronously
    void nextHistory;
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>): void {
    if (e.nativeEvent.isComposing) {
      return;
    }

    if (e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setBlocks([]);
      setLiveAnnouncement('Terminal output cleared');
      return;
    }

    if (e.key === 'Escape') {
      if (suggestions.length > 0) {
        e.preventDefault();
        setSuggestionsDismissed(true);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(input);
      return;
    }

    if (e.key === 'ArrowUp') {
      if (history.length === 0) return;
      e.preventDefault();
      const nextIdx = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx] ?? '');
      setSuggestionsDismissed(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      if (historyIndex === -1) return;
      e.preventDefault();
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx] ?? '');
      }
      setSuggestionsDismissed(true);
      return;
    }

    if (e.key === 'Tab' && !e.shiftKey) {
      if (suggestions.length > 0 && !suggestionsDismissed) {
        e.preventDefault();
        setInput(suggestions[0] ?? input);
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      const target = e.currentTarget;
      const atEnd =
        target.selectionStart === target.value.length &&
        target.selectionEnd === target.value.length;
      if (atEnd && suggestions.length > 0 && !suggestionsDismissed) {
        e.preventDefault();
        setInput(suggestions[0] ?? input);
      }
    }
  }

  const promptPrefix = `${payload.handle}@portfolio ${cwd} %`;

  return (
    <section
      aria-labelledby={labelId}
      className={`rounded-lg border border-[#1E293B] bg-[#111722] shadow-lg overflow-hidden flex flex-col transition-[height] duration-200 ease-out ${
        isExpandedMobile ? 'h-[34rem] sm:h-[30rem]' : 'h-[26rem] sm:h-[30rem]'
      }`}
      data-testid="interactive-terminal"
    >
      {/* Dedicated polite live-status region (restrained announcements only) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
        data-testid="terminal-status"
      >
        {liveAnnouncement}
      </div>

      {/* macOS-inspired window title bar */}
      <div className="shrink-0 grid grid-cols-[minmax(3.5rem,1fr)_auto_minmax(3.5rem,1fr)] items-center gap-2 border-b border-[#1E293B] bg-[#0B0F14] px-4 py-2.5">
        <div className="justify-self-start flex items-center gap-1.5 shrink-0" aria-hidden="true">
          <span className="inline-block h-3 w-3 rounded-full bg-[#FF5F56]" />
          <span className="inline-block h-3 w-3 rounded-full bg-[#FFBD2E]" />
          <span className="inline-block h-3 w-3 rounded-full bg-[#27C93F]" />
        </div>
        <span
          id={labelId}
          className="min-w-0 truncate text-center font-mono text-xs text-[#94A3B8]"
        >
          {payload.handle}@portfolio — zsh
        </span>

        <div className="justify-self-end flex items-center">
          <button
            type="button"
            disabled={!isHydrated}
            aria-expanded={isExpandedMobile}
            aria-controls={outputId}
            aria-label={isExpandedMobile ? 'Compact terminal' : 'Expand terminal'}
            onClick={() => setIsExpandedMobile((prev) => !prev)}
            className="sm:hidden rounded-[6px] border border-[#64748B] px-2 py-0.5 font-mono text-[11px] text-[#94A3B8] hover:border-[#38BDF8] hover:text-[#E2E8F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] disabled:opacity-60"
            data-testid="terminal-height-toggle"
          >
            {isExpandedMobile ? 'Compact' : 'Expand'}
          </button>
        </div>
      </div>

      {/* Scrollable terminal output */}
      <div
        id={outputId}
        ref={outputRef}
        role="region"
        aria-label="Terminal output"
        tabIndex={0}
        onClick={() => {
          if (isHydrated) {
            inputRef.current?.focus();
          }
        }}
        className="terminal-scrollback flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-relaxed text-[#E2E8F0] space-y-3 cursor-text focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#38BDF8]"
        data-testid="terminal-output"
      >
        {blocks.map((block) => (
          <div key={block.id} className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-2 text-[#94A3B8] [overflow-wrap:anywhere]">
              <span className="text-[#38BDF8] shrink-0">
                {payload.handle}@portfolio {block.cwd} %
              </span>
              <span className="text-[#E2E8F0] min-w-0 [overflow-wrap:anywhere]">{block.command}</span>
            </div>
            <div className="space-y-0.5 pl-0 min-w-0">
              {block.lines.map((line, idx) => (
                <div
                  key={`${block.id}-line-${idx}`}
                  className={`${lineColorClass(line.kind)} whitespace-pre-wrap [overflow-wrap:anywhere]`}
                >
                  {line.link && isSafeNavigationHref(line.link.href) ? (
                    <span>
                      {line.text}{' '}
                      <a
                        href={line.link.href}
                        target={line.link.external ? '_blank' : undefined}
                        rel={line.link.external ? 'noopener noreferrer' : undefined}
                        className="btn-terminal ml-1"
                        onClick={(ev) => ev.stopPropagation()}
                      >
                        {line.link.label}
                      </a>
                    </span>
                  ) : (
                    line.text
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Autocomplete suggestion chips (when matching) */}
      {suggestions.length > 0 && (
        <div
          className="shrink-0 flex flex-wrap items-center gap-1.5 border-t border-[#1E293B] bg-[#0B0F14]/70 px-4 py-2 font-mono text-xs"
          aria-label="Autocomplete suggestions"
        >
          <span className="text-[#94A3B8]">Suggestions:</span>
          {suggestions.slice(0, 5).map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setInput(suggestion);
                setSuggestionsDismissed(false);
                inputRef.current?.focus();
              }}
              className="rounded-[6px] border border-[#64748B] bg-[#161F2E] px-2 py-0.5 text-[#7CC4FA] hover:border-[#38BDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Command prompt input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!isHydrated) return;
          runCommand(input);
        }}
        className="shrink-0 flex items-center gap-2 border-t border-[#1E293B] bg-[#0B0F14]/50 px-4 py-2.5 font-mono text-[13px]"
      >
        <label htmlFor={inputId} className="sr-only">
          Portfolio terminal command input
        </label>
        <span aria-hidden="true" className="text-[#38BDF8] shrink-0 select-none">
          {promptPrefix}
        </span>
        <input
          id={inputId}
          ref={inputRef}
          type="text"
          disabled={!isHydrated}
          value={input}
          onChange={(e) => {
            setInput(e.target.value.slice(0, MAX_TERMINAL_INPUT_LENGTH));
            setSuggestionsDismissed(false);
            if (liveAnnouncement) {
              setLiveAnnouncement('');
            }
          }}
          onKeyDown={handleKeyDown}
          maxLength={MAX_TERMINAL_INPUT_LENGTH}
          placeholder='Type "help", "ls projects/", or "cat projects/tracelens"'
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby={hintId}
          className="min-w-0 flex-1 bg-transparent text-[#E2E8F0] placeholder:text-[#94A3B8] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          data-testid="terminal-input"
        />
      </form>

      {/* Accessible keyboard shortcut instructions */}
      <p
        id={hintId}
        className="shrink-0 border-t border-[#1E293B] bg-[#0B0F14]/50 px-4 py-1.5 font-mono text-[11px] leading-snug text-[#94A3B8] [overflow-wrap:anywhere] m-0"
        data-testid="terminal-keyboard-hint"
      >
        Tab or Right Arrow to complete · Esc to dismiss · Up/Down for history
      </p>

      {/* Quick command bar */}
      <div className="shrink-0 flex flex-wrap items-center gap-1.5 border-t border-[#1E293B] bg-[#0B0F14] px-4 py-2 font-mono text-[11px]">
        <span className="text-[#94A3B8] mr-1">Try:</span>
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            disabled={!isHydrated}
            onClick={() => {
              runCommand(cmd);
              inputRef.current?.focus();
            }}
            className="rounded-[6px] border border-[#64748B] bg-[#111722] px-2 py-0.5 text-[#94A3B8] hover:border-[#38BDF8] hover:text-[#E2E8F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8] disabled:opacity-60"
          >
            {cmd}
          </button>
        ))}
      </div>
    </section>
  );
}
