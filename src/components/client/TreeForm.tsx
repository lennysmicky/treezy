
'use client';

import type { FC } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Tree, Species, Location as TreeLocation } from '@/types/plant';
import { HealthStatus } from '@/types/plant'; // Added import for HealthStatus
import { mockSpecies } from '@/lib/mockData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// Revert to static import for MapComponent
import MapComponent from '@/components/common/MapComponent';
import { useEffect, useState } from 'react';
// Skeleton might not be needed if MapComponent placeholder doesn't use it for loading state

const treeFormSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  species: z.string().min(1, 'Species is required'),
  age: z.coerce.number().min(0, 'Age cannot be negative').optional(),
  description: z.string().optional(),
  healthStatus: z.nativeEnum(HealthStatus).optional(),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  address: z.string().optional(),
});

export type TreeFormData = z.infer<typeof treeFormSchema>;

interface TreeFormProps {
  onSubmit: (data: TreeFormData) => void;
  initialData?: Partial<Tree>;
  isLoading?: boolean;
  submitButtonText?: string;
}

const TreeForm: FC<TreeFormProps> = ({ onSubmit, initialData, isLoading, submitButtonText = "Save Tree" }) => {
  const { register, handleSubmit, control, formState: { errors }, setValue, watch } = useForm<TreeFormData>({
    resolver: zodResolver(treeFormSchema),
    defaultValues: {
      name: initialData?.name || '',
      species: initialData?.species || '',
      age: initialData?.age || undefined,
      description: initialData?.description || '',
      healthStatus: initialData?.healthStatus || undefined,
      latitude: initialData?.location?.latitude || 0,
      longitude: initialData?.location?.longitude || 0,
      address: initialData?.location?.address || '',
    },
  });

  const [selectedLocation, setSelectedLocation] = useState<TreeLocation | null>(initialData?.location || null);
  
  const watchedLatitude = watch("latitude");
  const watchedLongitude = watch("longitude");

  useEffect(() => {
    // When selectedLocation changes (e.g. from map click), update form values
    if (selectedLocation) {
      setValue('latitude', selectedLocation.latitude, { shouldValidate: true });
      setValue('longitude', selectedLocation.longitude, { shouldValidate: true });
      // Address is manually entered or could be reverse-geocoded if that feature were added
    }
  }, [selectedLocation, setValue]);
  
  useEffect(() => {
    // When form values for lat/lng change (e.g. manual input), update selectedLocation for map centering
    // But only if they are different from the current selectedLocation to avoid loops
    if (selectedLocation?.latitude !== watchedLatitude || selectedLocation?.longitude !== watchedLongitude) {
      if (typeof watchedLatitude === 'number' && typeof watchedLongitude === 'number' && 
          !isNaN(watchedLatitude) && !isNaN(watchedLongitude)) {
        setSelectedLocation({latitude: watchedLatitude, longitude: watchedLongitude});
      }
    }
  }, [watchedLatitude, watchedLongitude, selectedLocation]);


  const handleLocationSelect = (location: { latitude: number; longitude: number }) => {
    setSelectedLocation(location);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card>
        <CardHeader><CardTitle className="font-headline">Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Tree Name</Label>
            <Input id="name" {...register('name')} placeholder="e.g., Old Oaky, Backyard Apple" />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div>
            <Label htmlFor="species">Species</Label>
            <Controller
              name="species"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select species" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockSpecies.map((s: Species) => (
                      <SelectItem key={s.id} value={s.scientificName}>
                        {s.commonName} ({s.scientificName})
                      </SelectItem>
                    ))}
                    <SelectItem value="Other">Other (Specify if not listed)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.species && <p className="text-sm text-destructive">{errors.species.message}</p>}
          </div>

          <div>
            <Label htmlFor="age">Age (Years)</Label>
            <Input id="age" type="number" {...register('age')} placeholder="e.g., 15" />
            {errors.age && <p className="text-sm text-destructive">{errors.age.message}</p>}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" {...register('description')} placeholder="Notes about the tree, its history, or appearance." />
            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
          </div>

          <div>
            <Label htmlFor="healthStatus">Health Status</Label>
            <Controller
              name="healthStatus"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select health status" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.values(HealthStatus).map(status => (
                      <SelectItem key={status} value={status}>{status}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.healthStatus && <p className="text-sm text-destructive">{errors.healthStatus.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="font-headline">Location</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">Click on the map to set location or enter coordinates manually.</p>
          {/* MapComponent uses default width/height from its own definition if containerStyle not provided */}
          <MapComponent 
            interactive 
            onLocationSelect={handleLocationSelect} 
            center={ selectedLocation ? {latitude: watchedLatitude, longitude: watchedLongitude} : undefined}
            containerStyle={{ height: '300px', width: '100%' }} // Provide explicit style for TreeForm
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="latitude">Latitude</Label>
              <Input id="latitude" type="number" step="any" {...register('latitude')} placeholder="e.g., 40.7128" />
              {errors.latitude && <p className="text-sm text-destructive">{errors.latitude.message}</p>}
            </div>
            <div>
              <Label htmlFor="longitude">Longitude</Label>
              <Input id="longitude" type="number" step="any" {...register('longitude')} placeholder="e.g., -74.0060" />
              {errors.longitude && <p className="text-sm text-destructive">{errors.longitude.message}</p>}
            </div>
          </div>
          <div>
            <Label htmlFor="address">Address (Optional)</Label>
            <Input id="address" {...register('address')} placeholder="e.g., 123 Main St, Anytown" />
            {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={isLoading} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">
        {isLoading ? 'Saving...' : submitButtonText}
      </Button>
    </form>
  );
};

export default TreeForm;
