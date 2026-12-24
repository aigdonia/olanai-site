import React from 'react';

const QUESTIONS = [
  ['What if we stop halfway?', 'There is no long-term contract. You pay for the milestones we delivered, and everything in them is yours to keep.'],
  ['What if the scope changes?', 'New work becomes its own milestone, with a price you agree to before we start it.'],
  ["Who looks after it once it's live?", 'Post-launch support is included. After that you can stay with us or hand it to any other team, because you own the code.'],
  ['Do we have to replace the tools we already use?', 'No. We get the most out of what you have before we add anything new.'],
  // PLACEHOLDER: needs a real answer before launch.
  ['Where does our data live?', '[YOUR ANSWER ON HOSTING, REGIONS AND AI PROVIDERS]'],
];

export const Faq: React.FC = () => (
  <section className="oa-section flex flex-wrap gap-x-[72px] gap-y-10">
    <h2 className="oa-h2 flex-[1_1_280px]">Fair questions</h2>
    <div className="min-w-0 flex-[2_1_340px] max-desk:flex-[1_1_100%]">
      {QUESTIONS.map(([question, answer], i) => (
        <details key={question} open={i === 0} className="border-b border-line py-[22px] first:pt-0 last:border-0 last:pb-0">
          <summary className="cursor-pointer py-1.5 text-[21px] leading-[1.35] font-semibold">{question}</summary>
          <p className="mt-2.5 text-mist">{answer}</p>
        </details>
      ))}
    </div>
  </section>
);
