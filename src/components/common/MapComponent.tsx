
'use client';

import type { FC } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin } from 'lucide-react';

interface TreeLocation {
  latitude: number;
  longitude: number;
  id: string;
  name?: string;
  address?: string; // Ajout de l'adresse ici pour l'utiliser
}

interface MapComponentProps {
  trees?: TreeLocation[];
  center?: { latitude: number; longitude: number; address?: string };
  zoom?: number; // Moins pertinent maintenant
  interactive?: boolean;
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
  showUserPosition?: boolean; // Moins pertinent maintenant
  containerStyle?: React.CSSProperties;
}

const MapComponent: FC<MapComponentProps> = ({
  trees,
  center,
  zoom, // zoom n'est plus utilisé visuellement
  interactive = false,
  onLocationSelect,
  showUserPosition, // showUserPosition n'est plus utilisé visuellement
  containerStyle,
}) => {
  const defaultCenter = { latitude: 40.7128, longitude: -74.0060, address: "Default Location" };
  let displayData: { latitude: number; longitude: number; address?: string; name?: string };

  if (center) {
    displayData = center;
  } else if (trees && trees.length > 0) {
    displayData = trees[0];
  } else {
    displayData = defaultCenter;
  }

  const handleInteraction = () => {
    if (interactive && onLocationSelect) {
      onLocationSelect({ latitude: displayData.latitude, longitude: displayData.longitude });
    }
  };

  const effectiveStyle = containerStyle || { width: '100%', minHeight: '250px' }; // Ajustement de la hauteur min

  return (
    <div style={effectiveStyle} className="overflow-hidden shadow-lg rounded-lg border bg-card">
      <div
        className="relative w-full h-full flex flex-col p-4"
        onClick={interactive ? handleInteraction : undefined}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={interactive ? "Select location" : "Location information"}
      >
        <CardHeader className="pb-2 pt-0 px-0">
          <CardTitle className="font-headline flex items-center text-lg">
            <MapPin className="w-5 h-5 mr-2 text-primary" />
            Location Information
          </CardTitle>
          <CardDescription className="text-xs">
            {interactive ? "Click the area to use displayed coordinates, or enter manually below." : "Geographic location details."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-grow flex flex-col items-center justify-center text-center px-0">
          <MapPin className="w-16 h-16 text-primary opacity-80 my-4" />
          {displayData.name && <p className="text-lg font-semibold text-foreground">{displayData.name}</p>}
          {displayData.address && <p className="text-md text-muted-foreground">{displayData.address}</p>}
          <p className="mt-1 text-sm text-foreground">
            Lat: {displayData.latitude.toFixed(5)}, Lon: {displayData.longitude.toFixed(5)}
          </p>
          {interactive && (
            <p className="text-xs text-muted-foreground mt-3">(Click to use these coordinates in form)</p>
          )}
        </CardContent>
      </div>
    </div>
  );
};

export default MapComponent;
