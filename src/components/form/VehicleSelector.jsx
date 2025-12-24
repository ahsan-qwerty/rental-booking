import { Button } from '@/components/ui/Button';
import { VehicleRow } from './VehicleRow';

export function VehicleSelector({
  vehicles,
  onChangeVehicle,
  onAddVehicle,
  onRemoveVehicle,
}) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Vehicle Requirements
        </h2>
        <Button
          type="button"
          variant="secondary"
          onClick={onAddVehicle}
        >
          Add Vehicle
        </Button>
      </div>
      <div className="flex flex-col gap-4">
        {vehicles.map((vehicle, index) => (
          <VehicleRow
            key={vehicle.id}
            vehicle={vehicle}
            index={index}
            onChange={(updated) => onChangeVehicle(vehicle.id, updated)}
            onRemove={() => onRemoveVehicle(vehicle.id)}
          />
        ))}
      </div>
    </section>
  );
}


