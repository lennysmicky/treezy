
'use client';

import type { FC } from 'react';
import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L, { type LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';
// Card and CardContent are removed from direct map wrapping, but Skeleton might still use Card if styled that way.
// For the map itself, we'll use a div with Tailwind classes.
import { Skeleton } from '@/components/ui/skeleton';

// Fix for default Leaflet icon path issue with bundlers like Webpack (used by Next.js)
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: iconRetinaUrl.src,
    iconUrl: iconUrl.src,
    shadowUrl: shadowUrl.src,
  });
}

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
  width?: string; // e.g., "100%", "500px"
  height?: string; // e.g., "400px", "50vh"
}

const defaultWorldCenter: LatLngExpression = [20, 0];
const defaultWorldZoom = 2;
const defaultUserViewCenter: LatLngExpression = [48.8566, 2.3522]; // Paris
const defaultUserViewZoom = 5;
const userPositionZoom = 14;
const treeViewZoom = 15;

const MapEventsHandler: FC<{
  onLocationSelect?: (location: { latitude: number; longitude: number }) => void;
  setClickedPosition: (position: LatLngExpression | null) => void;
}> = ({ onLocationSelect, setClickedPosition }) => {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        const { lat, lng } = e.latlng;
        setClickedPosition([lat, lng]);
        onLocationSelect({ latitude: lat, longitude: lng });
      }
    },
  });
  return null;
};

const ChangeView: FC<{ center: LatLngExpression; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (map && center && typeof zoom === 'number') {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
};

const MapComponent: FC<MapComponentProps> = ({
  trees,
  center: initialCenterProp,
  zoom: initialZoomProp,
  interactive = false,
  onLocationSelect,
  showUserPosition = false,
  width: customWidth = '100%',
  height: customHeight = '400px',
}) => {
  const outerContainerStyle = useMemo(() => ({
    width: customWidth,
    height: customHeight,
  }), [customWidth, customHeight]);

  const mapContainerStyle = useMemo(() => ({
    height: '100%',
    width: '100%',
  }), []);

  const [mapCenter, setMapCenter] = useState<LatLngExpression>(initialCenterProp ? [initialCenterProp.latitude, initialCenterProp.longitude] : defaultWorldCenter);
  const [mapZoom, setMapZoom] = useState(initialZoomProp || defaultWorldZoom);
  const [userMarkerPosition, setUserMarkerPosition] = useState<LatLngExpression | null>(null);
  const [clickedPosition, setClickedPosition] = useState<LatLngExpression | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    let active = true;

    const setInitialView = (center: LatLngExpression, zoom: number) => {
      if (active) {
        setMapCenter(center);
        setMapZoom(zoom);
        setIsLoading(false);
      }
    };

    if (showUserPosition && !interactive && (!trees || trees.length === 0)) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const pos: LatLngExpression = [position.coords.latitude, position.coords.longitude];
            if (active) {
              setUserMarkerPosition(pos);
              setInitialView(pos, userPositionZoom);
            }
          },
          () => {
            console.warn("Geolocation failed or permission denied.");
            setInitialView(defaultUserViewCenter, defaultUserViewZoom);
          }
        );
      } else {
        console.warn("Browser doesn't support geolocation.");
        setInitialView(defaultUserViewCenter, defaultUserViewZoom);
      }
    } else if (trees && trees.length > 0 && !interactive) {
      const firstTree = trees[0];
      setInitialView([firstTree.latitude, firstTree.longitude], initialZoomProp || treeViewZoom);
    } else if (interactive) {
      if (initialCenterProp && typeof initialCenterProp.latitude === 'number' && typeof initialCenterProp.longitude === 'number') {
        const initialPos: LatLngExpression = [initialCenterProp.latitude, initialCenterProp.longitude];
        if (active) setClickedPosition(initialPos);
        setInitialView(initialPos, initialZoomProp || treeViewZoom);
      } else {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
                const currentPos: LatLngExpression = [position.coords.latitude, position.coords.longitude];
                if(active) setInitialView(currentPos, userPositionZoom);
            },
            () => {
                if(active) setInitialView(defaultUserViewCenter, defaultUserViewZoom);
            }
          );
        } else {
            if(active) setInitialView(defaultUserViewCenter, defaultUserViewZoom);
        }
      }
    } else {
      setInitialView(initialCenterProp ? [initialCenterProp.latitude, initialCenterProp.longitude] : defaultWorldCenter, initialZoomProp || defaultWorldZoom);
    }
    
    return () => { active = false; };

  }, [showUserPosition, interactive, trees, initialCenterProp, initialZoomProp]);


  if (isLoading) {
    return (
      // The Skeleton can still be sized using the outerContainerStyle or direct style prop
      <div style={outerContainerStyle} className="bg-muted rounded-lg shadow-lg border">
        <Skeleton className="w-full h-full" />
      </div>
    );
  }

  return (
    <div style={outerContainerStyle} className="overflow-hidden shadow-lg rounded-lg border bg-card">
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={mapContainerStyle} // MapContainer fills the sized parent div
        scrollWheelZoom={true}
      >
        <ChangeView center={mapCenter} zoom={mapZoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {interactive && (
          <MapEventsHandler onLocationSelect={onLocationSelect} setClickedPosition={setClickedPosition} />
        )}
        {/* Marker for the clicked position in interactive mode */}
        {interactive && clickedPosition && (
          <Marker position={clickedPosition} title="Selected Location" />
        )}
        {/* Marker for user's current position if showUserPosition is true and not interactive */}
        {showUserPosition && userMarkerPosition && !interactive && (
          <Marker position={userMarkerPosition} title="Your Location" />
        )}
        {/* Markers for trees if not interactive */}
        {!interactive && trees && trees.map(tree => (
          <Marker
            key={tree.id} // Key for React list
            position={[tree.latitude, tree.longitude]}
            title={tree.name || `Tree ${tree.id}`}
          >
            {tree.name && <Popup>{tree.name}</Popup>}
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
