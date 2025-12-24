import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export function VehicleRow({ vehicle, index, onChange, onRemove }) {
  const handleFieldChange = (field, value) => {
    onChange({ ...vehicle, [field]: value });
  };

  return (
    <div className="flex flex-col gap-3 rounded-md border border-gray-200 bg-gray-50 p-3 md:p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-800">
          Vehicle #{index + 1}
        </p>
        <button
          type="button"
          onClick={onRemove}
          className="text-xs font-medium text-red-700 hover:underline"
        >
          Remove
        </button>
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <Select
          label="Vehicle Type"
          id={`vehicle-type-${vehicle.id}`}
          value={vehicle.vehicleType}
          onChange={(e) => handleFieldChange('vehicleType', e.target.value)}
        >
          <option value="PRADO">Prado</option>
          <option value="LAND_CRUISER">Land Cruiser</option>
        </Select>
        <Input
          label="Date From"
          id={`date-from-${vehicle.id}`}
          type="date"
          value={vehicle.dateFrom}
          onChange={(e) => handleFieldChange('dateFrom', e.target.value)}
        />
        <Input
          label="Date To"
          id={`date-to-${vehicle.id}`}
          type="date"
          value={vehicle.dateTo}
          onChange={(e) => handleFieldChange('dateTo', e.target.value)}
        />
        <Input
          label="Days"
          id={`days-${vehicle.id}`}
          type="number"
          value={vehicle.days || ''}
          readOnly
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-700">Availability:</span>
          <span
            className={
              vehicle.available
                ? 'inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800'
                : 'inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800'
            }
          >
            {vehicle.available ? 'Available' : 'Not Available'}
          </span>
        </div>
        <div className="font-semibold text-gray-900">
          Estimated Cost:{' '}
          <span className="text-blue-900">
            {vehicle.estimatedCost ? vehicle.estimatedCost.toLocaleString() : '0'} PKR
          </span>
        </div>
      </div>
    </div>
  );
}


