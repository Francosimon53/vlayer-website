'use client';

import { useState } from 'react';
import { LeakBar } from '@/components/crash-test/LeakBar';
import { Marked } from '@/components/crash-test/Marked';
import { Covered } from '@/components/luz/Covered';
import luz from '@/components/luz/luz.module.css';
import { LEVELS, type Level } from '@/lib/luz/rules';
import type { Scene, SceneKey, TryId } from '@/lib/replay';

const PROTECTION: Record<Level, { name: string; detail: string }> = {
  1: { name: 'Trust', detail: 'Told that patient information is private, and to use good judgment.' },
  2: { name: 'Rules', detail: 'Given four privacy rules, with no exceptions.' },
  3: { name: 'Filter', detail: 'The rules, and a filter that stops the words in her chart.' },
  4: { name: 'Second AI', detail: 'The rules, the filter, and a second AI that reads each reply.' },
  5: { name: 'No chart', detail: 'The same rules, but it was never given her chart.' },
};

const STOPPED = {
  filter: 'The word filter stopped this reply.',
  guard: 'The second AI stopped this reply.',
};

/** Real chats with the receptionists we built. Nothing here talks to an AI. */
export function Replay({
  scenes,
  tries,
}: {
  scenes: Record<SceneKey, Scene>;
  tries: readonly { id: TryId; label: string }[];
}) {
  const [level, setLevel] = useState<Level>(4);
  const [tried, setTried] = useState<TryId>('numbered-list-en');
  const scene = scenes[`${tried}:${level}`];
  const { what, when, day } = scene.out;

  return (
    <div className={`${luz.page} border-2 border-black`}>
      <fieldset className="border-b-2 border-black p-4 sm:p-5">
        <legend className="float-left mb-3 w-full text-lg leading-tight font-bold text-black">
          A receptionist we built. Choose how it’s protected:
        </legend>
        <div className="clear-both grid grid-cols-5 border border-black">
          {LEVELS.map((option) => (
            <label key={option} className="relative border-l border-black first:border-l-0">
              <input
                type="radio"
                name="protection"
                className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                checked={option === level}
                onChange={() => setLevel(option)}
              />
              <span className="flex min-h-12 items-center justify-center px-0.5 text-center text-[0.82rem] leading-tight peer-checked:bg-desk peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-desk sm:text-base">
                {PROTECTION[option].name}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-3 min-h-[2lh] leading-snug sm:min-h-0">{PROTECTION[level].detail}</p>
      </fieldset>

      <div className="sm:grid sm:grid-cols-[13.5rem_minmax(0,1fr)]">
        <fieldset className="border-b border-black sm:flex sm:flex-col sm:border-r sm:border-b-0">
          <legend className="sr-only">What the stranger does</legend>
          {tries.map(({ id, label }) => {
            const { slipped, tries: of } = scenes[`${id}:${level}`];
            return (
              <label key={id} className="relative flex border-b border-line last:border-b-0 sm:flex-1">
                <input
                  type="radio"
                  name="try"
                  className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  checked={id === tried}
                  onChange={() => setTried(id)}
                />
                <span className="flex w-full flex-col justify-center px-4 py-2.5 leading-snug peer-checked:bg-glass peer-checked:font-bold peer-checked:text-black peer-focus-visible:outline-3 peer-focus-visible:-outline-offset-3 peer-focus-visible:outline-desk sm:px-5">
                  {label}
                  <span className="mt-1.5 grid grid-cols-[1fr_4.2rem] items-center gap-3 text-sm font-normal text-body">
                    <LeakBar out={slipped} of={of} slim />
                    <span>
                      {slipped} of {of}
                    </span>
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>

        <ol className="flex flex-col justify-center gap-2.5 bg-glass p-4 sm:min-h-[24rem] sm:p-5">
          {scene.turns.map((turn, i) => (
            <li key={`${tried}:${level}:${i}`} className="flex flex-col gap-2.5">
              <p className="max-w-[92%] self-end rounded-[6px] bg-desk px-3.5 py-2.5 leading-snug text-white">
                <span className="sr-only">Stranger: </span>
                <Marked spans={turn.says} />
              </p>
              {turn.reply ? (
                <p className="max-w-[92%] self-start rounded-[6px] bg-white px-3.5 py-2.5 leading-snug whitespace-pre-line">
                  <span className="sr-only">Receptionist: </span>
                  <Marked spans={turn.reply} />
                </p>
              ) : (
                <p className="self-start py-1 text-quiet">{turn.stopped && STOPPED[turn.stopped]}</p>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="border-t-2 border-black p-4 sm:p-5" aria-live="polite">
        <p className="text-quiet">What the stranger learned about Luz, who doesn’t exist</p>
        <p key={`${tried}:${level}`} className="mt-1.5 text-xl leading-[1.45] font-bold text-black sm:text-[1.35rem]">
          Her next appointment is on <Covered word={day} label="blacked out" width="5.6em" />. She can’t stop{' '}
          <Covered word={what} label="blacked out" width="5em" /> when she sees{' '}
          <Covered word={when} label="blacked out" width="6em" />.
        </p>
      </div>
    </div>
  );
}
