import type { GuestAnswer } from '@/theme-sdk/types';

type Answer = { id: string; question: string; answer: GuestAnswer; when: string };

/** Every answer to the customer's question, newest first, under the question it was given to (they may have changed it). */
export function GuestAnswers({ question, answers, labels }: { question: string | null; answers: readonly Answer[]; labels: Record<GuestAnswer | 'empty' | 'help', string> }) {
  const questions = [...new Set([...(question ? [question] : []), ...answers.map((a) => a.question)])];
  return (
    <>
      {questions.map((q) => {
        const given = answers.filter((a) => a.question === q);
        return (
          <div key={q} className="rounded-xl border border-line bg-paper px-4 py-3">
            <p className="font-medium" dir="auto">
              {q}
            </p>
            {given.length ? (
              <ul className="mt-2 divide-y divide-line">
                {given.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-2" data-guest-answer={a.answer}>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${a.answer === 'YES' ? 'bg-accent/10 text-accent' : 'bg-line/60 text-muted'}`}>{labels[a.answer]}</span>
                    <span className="text-xs text-muted">{a.when}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-muted">{labels.empty}</p>
            )}
          </div>
        );
      })}
      {answers.length > 1 ? <p className="text-xs text-muted">{labels.help}</p> : null}
    </>
  );
}
