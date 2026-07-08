import { motion } from 'framer-motion';

export default function Table({ columns, data, keyField = 'id', renderRow, isLoading }) {
  if (isLoading) {
    return (
      <div className="w-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="animate-pulse flex space-x-4 p-6">
          <div className="flex-1 space-y-4 py-1">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-5/6"></div>
              <div className="h-4 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr>
            {columns.map((col, index) => (
              <th
                key={index}
                scope="col"
                className={`px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider ${col.className || ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-200">
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-12 text-center text-slate-500">
                No records found.
              </td>
            </tr>
          ) : (
            data.map((item, index) => (
              <motion.tr
                key={item[keyField]}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: index * 0.05 }}
                className="hover:bg-slate-50 transition-colors"
              >
                {renderRow(item)}
              </motion.tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
