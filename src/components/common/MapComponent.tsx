
'use client';

import type { FC } from 'react';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';

interface TreeLocation {
  latitude: number;
  longitude: number;
  id: string;
  name?: string;
}

interface MapComponentProps {
  trees?: TreeLocation[];
  center?: { latitude: number; longitude: number };
  zoom?: number;
  interactive?: boolean; // To indicate if it's for selection or display
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
}

const MapComponent: FC<MapComponentProps> = ({ trees, center, zoom, interactive = false, onLocationSelect }) => {
  // In a real implementation, you'd integrate a map library here, e.g., Vis.GL or Leaflet.
  // For now, it's a static placeholder.

  const handleMapClick = () => {
    if (interactive && onLocationSelect) {
      // Using Central Park, New York as demo coordinates
      onLocationSelect({ latitude: 40.7829, longitude: -73.9654 });
    }
  };

  const placeholderText = interactive
    ? "Carte Interactive (Cliquez pour sélectionner des coordonnées de démonstration)"
    : "Carte Interactive (Lieux des Arbres)";

  return (
    <Card className="w-full overflow-hidden shadow-lg">
      <CardContent className="p-0">
        <div
          className="relative w-full aspect-[16/9] bg-gray-200"
          onClick={handleMapClick}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          role={interactive ? 'button' : undefined}
          tabIndex={interactive ? 0 : undefined}
          onKeyDown={interactive ? (e) => (e.key === 'Enter' || e.key === ' ') && handleMapClick() : undefined}
        >
          <Image
            src="https://placehold.co/800x450.png"
            alt="Map placeholder showing tree locations"
            layout="fill"
            objectFit="cover"
            data-ai-hint="world map"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <p className="text-white text-lg text-center font-semibold p-4 bg-black/50 rounded-md">
              {placeholderText}
            </p>
          </div>

          {/* Decorative pins for homepage or when no specific trees are passed in display mode */}
          {!trees && !interactive && (
            <>
              <div
                className="absolute w-3 h-3 bg-accent rounded-full border-2 border-white pointer-events-none shadow-md"
                style={{ left: '25%', top: '40%' }}
                title="Point d'intérêt A"
              />
              <div
                className="absolute w-3 h-3 bg-accent rounded-full border-2 border-white pointer-events-none shadow-md"
                style={{ left: '50%', top: '60%' }}
                title="Point d'intérêt B"
              />
              <div
                className="absolute w-3 h-3 bg-accent rounded-full border-2 border-white pointer-events-none shadow-md"
                style={{ left: '70%', top: '30%' }}
                title="Point d'intérêt C"
              />
            </>
          )}

          {/* Specific tree markers */}
          {trees && !interactive && trees.map((tree, index) => (
            <div
              key={tree.id}
              className="absolute w-3 h-3 bg-primary rounded-full border-2 border-white pointer-events-none shadow-md"
              style={{
                // Dummy positioning - adjust if needed for better visual representation
                left: `${(10 + (index * 20)) % 80 + 10}%`, // Increased spacing
                top: `${(15 + (index * 25)) % 70 + 15}%`   // Increased spacing
              }}
              title={tree.name || `Tree ${tree.id}`}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default MapComponent;
