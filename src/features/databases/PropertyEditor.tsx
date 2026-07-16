import type { DatabaseProperty } from "../../lib/domain";

export function PropertyEditor({ properties, onAddProperty }: { properties: DatabaseProperty[]; onAddProperty: () => void }) {
  return (
    <div className="property-strip">
      {properties.map((property) => <span key={property.id}>{property.name}</span>)}
      <button onClick={onAddProperty}>+ Property</button>
    </div>
  );
}
