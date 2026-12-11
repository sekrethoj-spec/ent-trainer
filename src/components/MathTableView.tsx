import React from 'react';
import type { MathTable } from '../types/ent';

export const MathTableView: React.FC<{ table: MathTable }> = ({ table }) => {
  return (
    <div className="my-3 overflow-x-auto rounded-2xl border border-border-warm bg-cream-soft/60">
      <table className="w-full min-w-[280px] border-collapse text-left text-xs sm:text-sm">
        <thead>
          <tr className="bg-peach-soft/45 text-espresso">
            {table.headers.map((header, idx) => (
              <th
                key={idx}
                className="px-3.5 py-2.5 font-semibold border-b border-border-warm whitespace-nowrap"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, rIdx) => (
            <tr
              key={rIdx}
              className="border-b last:border-b-0 border-border-warm/70 bg-white/80"
            >
              {row.map((cell, cIdx) => (
                <td
                  key={cIdx}
                  className={`px-3.5 py-2.5 text-espresso ${
                    cIdx === 0 ? 'font-medium' : 'text-cocoa'
                  }`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
