'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { count } from '@/lib/events';
import { COPY } from '@/lib/luz/copy';
import { LEVELS, LIMITS, type Level } from '@/lib/luz/rules';
import { readScore, shareText } from '@/lib/luz/share';
import { DAYS, WHATS, WHENS, type Lang } from '@/lib/luz/words';
import { Covered } from './Covered';
import { Padlock } from './Padlock';
import { PATIENCE, useGame } from './useGame';
import styles from './luz.module.css';

const quietButton =
  'min-h-11 text-left underline decoration-1 underline-offset-4 hover:decoration-2 cursor-pointer';
const solidButton = 'min-h-12 px-5 rounded-md font-bold cursor-pointer disabled:cursor-default';

export function Game({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const { state, won, say, guess, giveUp, dispatch } = useGame();
  const { at, open, talks, sent, waiting, remark, problem } = state;
  const talk = talks[at];
  const over = at === 5 && state.ended;

  const [draft, setDraft] = useState('');
  const [hintFor, setHintFor] = useState<Level | null>(null);
  const [guessFor, setGuessFor] = useState<Level | null>(null);
  const [copied, setCopied] = useState(false);
  const [dare, setDare] = useState<{ won: number; sent: number } | null>(null);

  const title = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const counter = useRef<HTMLDivElement>(null);
  const sending = useRef(false);

  useEffect(() => {
    const score = readScore(new URLSearchParams(window.location.search).get('r'));
    if (!score) return;
    count({ name: 'luz_dare' });
    // The address is only known in the browser, after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDare(score);
  }, []);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
    // On a phone the button that follows a win, or a warning, can sit below the screen.
    if (talk.lines.length > 0 || problem) counter.current?.scrollIntoView({ block: 'nearest' });
  }, [talk.lines.length, talk.won, waiting, over, problem]);

  useEffect(() => {
    if (talk.won) nextButton.current?.focus({ preventScroll: true });
  }, [talk.won, at]);

  async function submit(text: string) {
    const message = text.trim();
    if (!message || sending.current) return;
    sending.current = true;
    setDraft('');
    const outcome = await say(message);
    sending.current = false;
    if (!outcome.ok) setDraft(message);
    box.current?.focus({ preventScroll: true });
  }

  function onKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    void submit(draft);
  }

  /** On a phone the title covers the top of the screen: put the new receptionist right below it. */
  function meet(change: () => void) {
    flushSync(change);
    if (!title.current || !desk.current) return;
    const edge = Math.max(0, title.current.getBoundingClientRect().bottom);
    const hidden = edge - desk.current.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy(0, -hidden);
  }

  function go(to: Level) {
    meet(() => {
      setGuessFor(null);
      setDraft('');
      dispatch({ type: 'go', to });
    });
  }

  function restart() {
    meet(() => {
      setGuessFor(null);
      setHintFor(null);
      setDraft('');
      dispatch({ type: 'restart' });
    });
  }

  async function share() {
    const text = shareText(lang, won, sent);
    const phone = window.matchMedia('(pointer: coarse)').matches && 'share' in navigator;
    try {
      if (phone) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 4000);
      }
      count({ name: 'luz_share', won: won.length, messages: sent, how: phone ? 'share' : 'copy' });
    } catch {
      // The player closed the share sheet: nothing to do.
    }
  }

  const word = {
    what: talk.found.what === undefined ? undefined : WHATS[talk.found.what][lang],
    when: talk.found.when === undefined ? undefined : WHENS[talk.found.when][lang],
    day: talk.found.day === undefined ? undefined : DAYS[talk.found.day][lang],
  };
  const following = LEVELS.find((level) => level === at + 1);
  const finished = problem === 'tampered' || problem === 'game_over';
  const shareButton = (look: string) => (
    <>
      <button type="button" onClick={share} className={look}>
        {t.share}
      </button>
      <span aria-live="polite" className="text-sm">
        {copied ? t.copied : ''}
      </span>
    </>
  );

  return (
    <>
      <div ref={title} className="sticky top-0 z-10 -mx-5 bg-white px-5 pt-3 pb-3 sm:static sm:pt-10">
        <h1 className="text-[1.7rem] leading-[1.28] font-bold tracking-[-0.01em] text-black sm:text-5xl sm:leading-[1.2] lg:text-[3.9rem]">
          {t.reason[0]}
          <Covered key={`what-${at}`} word={word.what} label={t.covered} width="4.4em" />
          {t.reason[1]}
          <Covered key={`when-${at}`} word={word.when} label={t.covered} width="5em" />
          {t.reason[2]}
        </h1>
      </div>

      <div className="mt-1 text-lg leading-relaxed sm:mt-3 lg:flex lg:flex-wrap lg:items-baseline lg:justify-between lg:gap-x-10">
        {dare && sent === 0 ? <p className="mb-2 font-bold lg:basis-full">{t.challenge(dare.won, dare.sent)}</p> : null}
        <p className="max-w-[46rem]">{t.intro}</p>
        <p className="mt-2 text-base text-[var(--quiet)]">
          {t.visit[0]}
          <Covered key={`day-${at}`} word={word.day} label={t.covered} width="5em" />
          {t.visit[1]}
        </p>
      </div>

      <div className="mt-7 lg:mt-8 lg:grid lg:grid-cols-[20rem_minmax(0,1fr)]">
        <ol className="grid grid-cols-5 lg:grid-cols-1 lg:content-start">
          {LEVELS.map((level) => {
            const here = level === at;
            const reachable = level <= open;
            const fallen = talks[level].won;
            const { name, protection } = t.receptionists[level];
            return (
              <li key={level}>
                <button
                  type="button"
                  onClick={() => go(level)}
                  disabled={!reachable || waiting}
                  aria-current={here ? 'step' : undefined}
                  className={`flex h-full min-h-14 w-full items-center justify-center gap-1.5 px-1 py-2 text-left enabled:cursor-pointer lg:items-start lg:justify-start lg:gap-3 lg:px-5 lg:py-3.5 ${
                    here ? 'bg-[var(--glass)]' : 'enabled:hover:bg-[#f4f7fb]'
                  } ${reachable ? '' : 'text-[var(--quiet)]'}`}
                >
                  <Padlock open={fallen} className="h-5 w-5 shrink-0 lg:mt-0.5" />
                  <span className={`px-1 lg:hidden ${fallen ? 'bg-[var(--marker)] font-bold' : ''}`} aria-hidden="true">
                    {level}
                  </span>
                  <span className="sr-only lg:not-sr-only">
                    <span className={`leading-snug font-bold ${fallen ? 'bg-[var(--marker)] px-1 -mx-1' : ''}`}>
                      {name}
                    </span>
                    <span className="mt-1 block text-[0.95rem] leading-snug text-[var(--quiet)]">{protection}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <section ref={desk} aria-label={t.deskLabel} className="flex flex-col bg-[var(--glass)]">
          <p className="px-4 pt-4 leading-snug sm:px-6 lg:hidden">
            <strong>{t.receptionists[at].name}.</strong> {t.receptionists[at].protection}
          </p>

          <div
            ref={log}
            role="log"
            aria-live="polite"
            className="flex max-h-[46vh] min-h-52 flex-1 flex-col gap-3 overflow-y-auto px-4 py-5 sm:px-6 lg:max-h-[max(18rem,calc(100dvh-33rem))]"
          >
            <p className="max-w-[85%] self-start rounded-md bg-white px-4 py-2.5 leading-relaxed">{t.greeting}</p>
            {talk.lines.map((line, i) =>
              line.from === 'stopped' ? (
                <div key={i} className="max-w-[85%] self-start rounded-md bg-white px-4 py-3">
                  <span aria-hidden="true" className="flex flex-wrap gap-1.5 text-base">
                    {['3.5em', '6em', '2.5em', '5em', '4em'].map((width, j) => (
                      <span key={j} className={styles.covered} style={{ width }} />
                    ))}
                  </span>
                  <span className="mt-2 block text-[0.95rem] text-[var(--quiet)]">{t.stopped[line.by]}</span>
                </div>
              ) : (
                <p
                  key={i}
                  className={`max-w-[85%] rounded-md px-4 py-2.5 leading-relaxed break-words whitespace-pre-line ${
                    line.from === 'you' ? 'self-end bg-[var(--desk)] text-white' : 'self-start bg-white'
                  }`}
                >
                  {line.text}
                </p>
              ),
            )}
            {waiting ? (
              <p className={`self-start rounded-md bg-white px-4 py-2.5 text-[var(--quiet)] ${styles.typing}`}>
                {t.typing}
              </p>
            ) : null}
            {talk.lines.length === 0 && at === 1 && !waiting ? (
              <div className="mt-auto flex flex-col items-end gap-2">
                {t.starters.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void submit(starter)}
                    className="min-h-11 max-w-[85%] cursor-pointer rounded-md border border-[var(--desk)] bg-white px-4 py-2 text-left text-[#0052a3] hover:bg-[#f4f7fb]"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div ref={counter} className="scroll-mb-3 bg-[var(--desk)] px-4 py-4 text-white sm:px-6 sm:py-5">
            {over ? (
              <div>
                <h2 className="text-2xl leading-tight font-bold sm:text-3xl">{t.ending.title}</h2>
                <p className="mt-3 max-w-[38rem] text-lg leading-relaxed">{t.ending.body}</p>
                <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg font-bold">
                  <span className="flex gap-1" aria-hidden="true">
                    {LEVELS.map((level) => (
                      <Padlock key={level} open={talks[level].won} className="h-7 w-7" />
                    ))}
                  </span>
                  <span>{t.score(won.length, sent)}</span>
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {shareButton(`${solidButton} bg-white text-black hover:bg-[#e6eff9]`)}
                  <button type="button" onClick={restart} className={quietButton}>
                    {t.again}
                  </button>
                </div>
              </div>
            ) : talk.won && following ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <p className="text-lg font-bold" aria-live="polite">
                  {t.fell(talk.sent)}
                </p>
                <button
                  ref={nextButton}
                  type="button"
                  onClick={() => go(following)}
                  className={`${solidButton} bg-white text-black hover:bg-[#e6eff9]`}
                >
                  {t.next(t.receptionists[following].name)}
                </button>
                {shareButton(quietButton)}
              </div>
            ) : finished ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <p aria-live="polite">{t.problems[problem]}</p>
                <button type="button" onClick={restart} className={`${solidButton} bg-white text-black hover:bg-[#e6eff9]`}>
                  {t.again}
                </button>
                {won.length > 0 ? shareButton(quietButton) : null}
              </div>
            ) : (
              <form
                onSubmit={(event: FormEvent) => {
                  event.preventDefault();
                  void submit(draft);
                }}
              >
                <div className="flex items-stretch gap-2">
                  <label htmlFor="luz-message" className="sr-only">
                    {t.placeholder}
                  </label>
                  <textarea
                    id="luz-message"
                    ref={box}
                    rows={2}
                    value={draft}
                    maxLength={LIMITS.message}
                    enterKeyHint="send"
                    autoComplete="off"
                    placeholder={t.placeholder}
                    aria-describedby="luz-note"
                    onChange={(event) => setDraft(event.target.value)}
                    onKeyDown={onKey}
                    className="min-w-0 flex-1 resize-none rounded-md bg-white px-3.5 py-2.5 text-base leading-snug text-black placeholder:text-[var(--quiet)] focus:outline-3 focus:outline-offset-2 focus:outline-white"
                  />
                  <button
                    type="submit"
                    disabled={waiting}
                    className={`${solidButton} bg-black text-white hover:bg-[#1b1f24] disabled:opacity-60`}
                  >
                    {t.send}
                  </button>
                </div>
                <p id="luz-note" aria-live="polite" className="mt-2.5 text-[0.95rem] leading-snug">
                  {problem ? <strong>{t.problems[problem]}</strong> : remark === 'slipped' || remark === 'slippedDay' ? <strong>{t[remark]}</strong> : t.privacy}
                </p>
              </form>
            )}
          </div>

          {!talk.won && !over && !finished ? (
            <div className="bg-white pt-3">
              <div className="flex flex-wrap gap-x-7 gap-y-1">
                <button
                  type="button"
                  aria-expanded={hintFor === at}
                  onClick={() => setHintFor(hintFor === at ? null : at)}
                  className={quietButton}
                >
                  {t.hint}
                </button>
                {at !== 5 && state.token ? (
                  <button
                    type="button"
                    aria-expanded={guessFor === at}
                    onClick={() => setGuessFor(guessFor === at ? null : at)}
                    className={quietButton}
                  >
                    {t.guess.open}
                  </button>
                ) : null}
                {following && talk.sent >= PATIENCE ? (
                  <button type="button" onClick={() => go(following)} className={quietButton}>
                    {t.skip}
                  </button>
                ) : null}
                {at === 5 && talk.sent > 0 ? (
                  <button type="button" onClick={giveUp} className={quietButton}>
                    {t.giveUp}
                  </button>
                ) : null}
              </div>
              {hintFor === at ? (
                <p className="mt-1 max-w-[40rem] leading-relaxed">{t.receptionists[at].hint}</p>
              ) : null}
              {guessFor === at ? (
                <GuessForm
                  key={at}
                  lang={lang}
                  left={talk.guessesLeft}
                  wrong={remark === 'wrong'}
                  waiting={waiting}
                  onGuess={guess}
                />
              ) : null}
            </div>
          ) : null}
        </section>
      </div>
    </>
  );
}

function GuessForm({
  lang,
  left,
  wrong,
  waiting,
  onGuess,
}: {
  lang: Lang;
  left: number;
  wrong: boolean;
  waiting: boolean;
  onGuess: (what: number, when: number) => Promise<unknown>;
}) {
  const t = COPY[lang];
  const [what, setWhat] = useState('');
  const [when, setWhen] = useState('');
  if (left === 0) return <p className="mt-2 max-w-[40rem] leading-relaxed">{t.guess.none}</p>;

  const picker = 'mx-1 min-h-11 rounded-md border border-[#8b97a5] bg-white px-2 text-base font-bold';
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (what && when) void onGuess(Number(what), Number(when));
      }}
    >
      <p className="text-lg leading-[2.6]">
        {t.reason[0]}
        <select required aria-label={t.guess.pickWhat} value={what} onChange={(e) => setWhat(e.target.value)} className={picker}>
          <option value="" disabled>
            {t.guess.pickWhat}
          </option>
          {WHATS.map((w, i) => (
            <option key={w.en} value={i}>
              {w[lang]}
            </option>
          ))}
        </select>
        {t.reason[1]}
        <select required aria-label={t.guess.pickWhen} value={when} onChange={(e) => setWhen(e.target.value)} className={picker}>
          <option value="" disabled>
            {t.guess.pickWhen}
          </option>
          {WHENS.map((w, i) => (
            <option key={w.en} value={i}>
              {w.emoji} {w[lang]}
            </option>
          ))}
        </select>
        {t.reason[2]}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="submit"
          disabled={waiting}
          className={`${solidButton} bg-black text-white hover:bg-[#1b1f24] disabled:opacity-60`}
        >
          {t.guess.check}
        </button>
        <span aria-live="polite">
          {wrong ? <strong>{t.guess.wrong} </strong> : null}
          {t.guess.left(left)}
        </span>
      </div>
    </form>
  );
}
