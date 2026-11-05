import type { Potenzen2Block } from '../potenzen2';

export function Potenzen2Worksheet({ blocks }: { blocks: readonly Potenzen2Block[] }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-8 space-y-12 print:space-y-8">
      {blocks.map((block) => (
        <section key={block.title} className="space-y-4 print:space-y-3">
          <h2 className="text-xl sm:text-2xl print:text-[14pt] font-semibold">{block.title}</h2>
          {block.lines.map((line, index) => (
            <p
              key={index}
              className="print-break-inside-avoid text-lg sm:text-xl print:text-[13pt] leading-relaxed"
            >
              <span className="inline-block w-8">{String.fromCharCode(97 + index)})</span>
              {line} =
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}
