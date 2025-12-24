import { Input } from '@/components/ui/Input';

export function ApplicantInfo({ applicant, onChange }) {
  const handleFieldChange = (field, value) => {
    onChange({ ...applicant, [field]: value });
  };

  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Applicant Information
      </h2>
      <div className="grid gap-4 md:grid-cols-2">
        <Input
          label="Organization / Department"
          id="organization"
          value={applicant.organization}
          onChange={(e) => handleFieldChange('organization', e.target.value)}
        />
        <Input
          label="Name of Applicant"
          id="name"
          value={applicant.name}
          onChange={(e) => handleFieldChange('name', e.target.value)}
        />
        <Input
          label="Designation"
          id="designation"
          value={applicant.designation}
          onChange={(e) => handleFieldChange('designation', e.target.value)}
        />
        <Input
          label="Contact Number"
          id="contact"
          value={applicant.contact}
          onChange={(e) => handleFieldChange('contact', e.target.value)}
        />
        <Input
          label="Email"
          id="email"
          type="email"
          value={applicant.email}
          onChange={(e) => handleFieldChange('email', e.target.value)}
        />
        <Input
          label="Office Address"
          id="officeAddress"
          value={applicant.officeAddress}
          onChange={(e) => handleFieldChange('officeAddress', e.target.value)}
        />
      </div>
    </section>
  );
}


