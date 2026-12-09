export function DataTable({ columns, data, onRowClick, emptyMessage = 'No records found.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-border-warm bg-surface p-6 text-center text-sm text-slate-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border-warm bg-surface overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border-warm bg-[#EAEFF4] text-xs font-semibold text-charcoal uppercase tracking-wider">
              {columns.map((col) => (
                <th key={col.key} className={`px-4 py-3 whitespace-nowrap ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border-warm text-sm">
            {data.map((row, idx) => (
              <tr
                key={row.id || idx}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`h-[54px] transition-colors duration-150 ${
                  onRowClick ? 'cursor-pointer hover:bg-ivory/70' : 'hover:bg-ivory/40'
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-2.5 whitespace-nowrap ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
