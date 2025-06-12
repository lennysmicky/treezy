
'use client';

import type { FC } from 'react';
import { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, MarkerF } from '@react-google-maps/api';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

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
  interactive?: boolean;
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
  showUserPosition?: boolean;
  containerStyle?: React.CSSProperties;
}

const defaultWorldCenter = { lat: 20, lng: 0 }; // Center of the world map-ish
const defaultWorldZoom = 2;
const defaultUserViewCenter = { lat: 48.8566, lng: 2.3522 }; // Paris, if user denies geolocation
const defaultUserViewZoom = 5;
const userPositionZoom = 14;
const treeViewZoom = 15;

const MapComponent: FC<MapComponentProps> = ({
  trees,
  center: initialCenterProp,
  zoom: initialZoomProp,
  interactive = false,
  onLocationSelect,
  showUserPosition = false,
  containerStyle: customContainerStyle,
}) => {
  const containerStyle = customContainerStyle || { width: '100%', height: '400px' };

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
    libraries: ['places'],
  });

  const [mapCenter, setMapCenter] = useState(initialCenterProp ? { lat: initialCenterProp.latitude, lng: initialCenterProp.longitude } : defaultWorldCenter);
  const [mapZoom, setMapZoom] = useState(initialZoomProp || defaultWorldZoom);
  const [userMarkerPosition, setUserMarkerPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedMarkerPosition, setSelectedMarkerPosition] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    if (!isLoaded) return;

    if (showUserPosition && !interactive && (!trees || trees.length === 0)) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const pos = {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            };
            setMapCenter(pos);
            setUserMarkerPosition(pos);
            setMapZoom(userPositionZoom);
          },
          () => {
            console.warn("Geolocation failed or permission denied. Showing default user view location.");
            setMapCenter(defaultUserViewCenter);
            setMapZoom(defaultUserViewZoom);
          }
        );
      } else {
        console.warn("Browser doesn't support geolocation. Showing default user view location.");
        setMapCenter(defaultUserViewCenter);
        setMapZoom(defaultUserViewZoom);
      }
    } else if (trees && trees.length > 0 && !interactive) {
      const firstTree = trees[0];
      setMapCenter({ lat: firstTree.latitude, lng: firstTree.longitude });
      setMapZoom(initialZoomProp || treeViewZoom);
    } else if (interactive) {
      if (initialCenterProp) {
        setMapCenter({lat: initialCenterProp.latitude, lng: initialCenterProp.longitude});
        setSelectedMarkerPosition({lat: initialCenterProp.latitude, lng: initialCenterProp.longitude});
        setMapZoom(initialZoomProp || treeViewZoom);
      } else {
        // Interactive mode, no initial center, try user location for initial view or default
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
              setMapCenter(pos);
              setMapZoom(userPositionZoom);
            }, () => { setMapCenter(defaultUserViewCenter); setMapZoom(defaultUserViewZoom); }
          );
        } else {
          setMapCenter(defaultUserViewCenter);
          setMapZoom(defaultUserViewZoom);
        }
      }
    } else {
        // Default case, not showing user position, no trees, not interactive (e.g. generic map on homepage if showUserPosition is false)
        setMapCenter(initialCenterProp ? { lat: initialCenterProp.latitude, lng: initialCenterProp.longitude } : defaultWorldCenter);
        setMapZoom(initialZoomProp || defaultWorldZoom);
    }
  }, [isLoaded, showUserPosition, interactive, trees, initialCenterProp, initialZoomProp]);

  const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
    if (interactive && onLocationSelect && event.latLng) {
      const lat = event.latLng.lat();
      const lng = event.latLng.lng();
      setSelectedMarkerPosition({ lat, lng });
      onLocationSelect({ latitude: lat, longitude: lng });
    }
  }, [interactive, onLocationSelect]);

  if (loadError) {
    return (
        <Card className="w-full overflow-hidden shadow-lg">
            <CardContent className="p-4 flex items-center justify-center" style={containerStyle}>
                <p className="text-destructive text-center">Error loading Google Maps. Please ensure you have provided a valid API key in your .env file (NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) and have an internet connection.</p>
            </CardContent>
        </Card>
    );
  }

  if (!isLoaded) {
    return (
        <Card className="w-full overflow-hidden shadow-lg">
            <CardContent className="p-0">
              <div style={containerStyle}>
                <Skeleton className="w-full h-full" />
              </div>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="w-full overflow-hidden shadow-lg">
      <CardContent className="p-0">
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={mapCenter}
          zoom={mapZoom}
          onClick={handleMapClick}
          options={{
            streetViewControl: false,
            mapTypeControl: false,
            fullscreenControl: true,
            zoomControl: true,
          }}
        >
          {showUserPosition && userMarkerPosition && !interactive && (
            <MarkerF position={userMarkerPosition} title="Your Location" />
          )}
          {interactive && selectedMarkerPosition && (
            <MarkerF position={selectedMarkerPosition} title="Selected Location" />
          )}
          {!interactive && trees && trees.map(tree => (
            <MarkerF
              key={tree.id}
              position={{ lat: tree.latitude, lng: tree.longitude }}
              title={tree.name || `Tree ${tree.id}`}
            />
          ))}
        </GoogleMap>
      </CardContent>
    </Card>
  );
};

export default MapComponent;
