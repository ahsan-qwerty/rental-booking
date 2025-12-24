import { Textarea } from '@/components/ui/Textarea';

export function PurposeSection({ purpose, onChange }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Purpose of Requisition
      </h2>
      <Textarea
        label="Please describe the official purpose for which the bulletproof vehicle is required"
        id="purpose"
        rows={4}
        value={purpose}
        onChange={(e) => onChange(e.target.value)}
      />
    </section>
  );
}


