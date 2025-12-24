export function PriceSummary({ vehicles, totalCost }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Price Summary
      </h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                #
              </th>
              <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                Vehicle Type
              </th>
              <th className="border-b border-gray-200 px-3 py-2 text-left font-medium text-gray-700">
                Period
              </th>
              <th className="border-b border-gray-200 px-3 py-2 text-right font-medium text-gray-700">
                Days
              </th>
              <th className="border-b border-gray-200 px-3 py-2 text-right font-medium text-gray-700">
                Estimated Cost (PKR)
              </th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((v, index) => (
              <tr key={v.id} className="odd:bg-white even:bg-gray-50">
                <td className="border-b border-gray-200 px-3 py-2">
                  {index + 1}
                </td>
                <td className="border-b border-gray-200 px-3 py-2">
                  {v.vehicleType === 'PRADO' ? 'Prado' : 'Land Cruiser'}
                </td>
                <td className="border-b border-gray-200 px-3 py-2">
                  {v.dateFrom && v.dateTo
                    ? `${v.dateFrom} to ${v.dateTo}`
                    : '-'}
                </td>
                <td className="border-b border-gray-200 px-3 py-2 text-right">
                  {v.days || '-'}
                </td>
                <td className="border-b border-gray-200 px-3 py-2 text-right">
                  {v.estimatedCost
                    ? v.estimatedCost.toLocaleString()
                    : '0'}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-gray-100">
              <td
                colSpan={4}
                className="px-3 py-2 text-right text-sm font-semibold text-gray-900"
              >
                Grand Total:
              </td>
              <td className="px-3 py-2 text-right text-sm font-semibold text-blue-900">
                {totalCost ? totalCost.toLocaleString() : '0'} PKR
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}


