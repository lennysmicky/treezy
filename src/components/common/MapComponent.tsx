
'use client';

import type { FC } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';
import Image from 'next/image';

interface TreeLocation {
  latitude: number;
  longitude: number;
  id: string; // Added id for key prop when mapping trees
  name?: string;
}

interface MapComponentProps {
  trees?: TreeLocation[];
  center?: { latitude: number; longitude: number };
  zoom?: number;
  interactive?: boolean;
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
  showUserPosition?: boolean;
  containerStyle?: React.CSSProperties; // For placeholder, direct style is fine
  // Removed width/height props as placeholder used containerStyle
}

const MapComponent: FC<MapComponentProps> = ({
  trees,
  center,
  zoom,
  interactive = false,
  onLocationSelect,
  showUserPosition = false,
  containerStyle,
}) => {
  const defaultCenter = { latitude: 40.7128, longitude: -74.0060 }; // Default to New York
  const displayCenter = center || (trees && trees.length > 0 ? trees[0] : defaultCenter);
  const displayZoom = zoom || (trees && trees.length > 0 ? 12 : 5);

  const handleMapClick = () => {
    if (interactive && onLocationSelect) {
      // Simulate selecting the center for simplicity with placeholder
      onLocationSelect({ latitude: displayCenter.latitude, longitude: displayCenter.longitude });
    }
  };

  // Example pins for placeholder when no trees and not interactive mode without user position
  const examplePins = [
    { x: '20%', y: '30%', color: 'hsl(var(--primary))', title: 'Sample Location 1' },
    { x: '50%', y: '60%', color: 'hsl(var(--accent))', title: 'Sample Location 2' },
    { x: '75%', y: '40%', color: 'hsl(var(--secondary))', title: 'Sample Location 3' },
  ];

  const effectiveStyle = containerStyle || { width: '100%', height: '400px' }; // Default size

  return (
    // The main div takes the styling for width and height
    <div style={effectiveStyle} className="overflow-hidden shadow-lg rounded-lg border bg-card">
      <div
          className="relative w-full h-full bg-muted cursor-pointer flex flex-col" // Ensure it fills the parent
          onClick={handleMapClick}
          role={interactive ? "button" : undefined}
          tabIndex={interactive ? 0 : undefined}
          aria-label={interactive ? "Select location on map" : "Map view"}
        >
        <CardHeader className="pb-2 z-10 bg-card/80 backdrop-blur-sm rounded-t-lg">
          <CardTitle className="font-headline flex items-center text-lg">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            Interactive Map Placeholder
          </CardTitle>
          {interactive && <CardDescription className="text-xs">Click on the map to select a location.</CardDescription>}
        </CardHeader>
        <div className="relative flex-grow w-full h-full"> {/* This div will contain the image and pins */}
            <Image
              src={`https://placehold.co/800x600.png?text=Map+View%0ALat:${displayCenter.latitude.toFixed(2)},Lon:${displayCenter.longitude.toFixed(2)}%0AZoom:${displayZoom}`}
              alt="Map placeholder"
              layout="fill"
              objectFit="cover"
              data-ai-hint="world map"
            />
            {showUserPosition && !trees?.length && !interactive && ( // User position marker
              <div
                className="absolute rounded-full w-3 h-3 bg-blue-500 border-2 border-white shadow-md"
                style={{ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}
                title="Your Approximate Position (Simulated)"
              ></div>
            )}
            {trees && trees.length > 0 && trees.map((tree, index) => ( // Tree markers
              <div
                key={tree.id}
                className="absolute rounded-full w-2.5 h-2.5 border-2 border-white shadow"
                style={{
                  // Simple positioning logic for placeholder, not geographically accurate
                  top: `${20 + (index * 15) % 60}%`,
                  left: `${30 + (index * 10) % 70}%`,
                  backgroundColor: `hsl(var(--chart-${(index % 5) + 1}))`,
                  transform: 'translate(-50%, -50%)'
                }}
                title={tree.name || `Tree ${tree.id}`}
              ></div>
            ))}
            {!trees?.length && !interactive && !showUserPosition && examplePins.map((pin, index) => ( // Default example pins
              <div
                key={`pin-${index}`}
                className="absolute rounded-full w-2.5 h-2.5 shadow"
                style={{
                  top: pin.y,
                  left: pin.x,
                  backgroundColor: pin.color,
                  transform: 'translate(-50%, -50%)'
                }}
                title={pin.title}
              ></div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default MapComponent;
