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
  return (
    <Card className="w-full overflow-hidden shadow-lg">
      <CardContent className="p-0">
        <div className="relative w-full aspect-[16/9] bg-gray-200">
          <Image 
            src="https://placehold.co/800x450.png" 
            alt="Map placeholder showing tree locations" 
            layout="fill"
            objectFit="cover"
            data-ai-hint="world map"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <p className="text-white text-xl font-semibold p-4 bg-black/50 rounded-md">
              {interactive ? "Interactive Map (Location Picker)" : "Interactive Map (Tree Locations)"}
            </p>
          </div>
          {/* Example of how tree markers could be hinted if the map was real */}
          {trees && trees.map((tree, index) => (
            <div 
              key={tree.id} 
              className="absolute w-3 h-3 bg-primary rounded-full border-2 border-white"
              style={{ 
                left: `${(index * 5 + 10)}%`, // Dummy positioning
                top: `${(index * 7 + 15)}%`   // Dummy positioning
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
