export function SopAgreement({ accepted, onChange }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
      <h2 className="mb-3 text-lg font-semibold text-gray-900">
        SOP Agreement
      </h2>
      <div className="mb-3 space-y-2 text-sm text-gray-700">
        <p>
          The undersigned applicant undertakes to comply with all approved
          Standard Operating Procedures (SOPs) for the use of bulletproof
          vehicles issued by the Transport Department, Government of Punjab.
        </p>
        <p>
          The vehicle shall be used strictly for official purposes, and all
          movements shall be logged and made available for audit and review as
          required.
        </p>
      </div>
      <label className="flex items-start gap-2 text-sm text-gray-900">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-900 focus:ring-blue-900"
          checked={accepted}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span>
          I have read and understood the above SOPs and agree to abide by them.
        </span>
      </label>
    </section>
  );
}


