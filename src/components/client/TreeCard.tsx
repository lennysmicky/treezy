import type { FC } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Tree, HealthStatus } from '@/types/plant';
import { mockSpecies, TreeImageWithHint } from '@/lib/mockData';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Leaf, CalendarDays, ShieldCheck, AlertTriangle } from 'lucide-react';

interface TreeCardProps {
  tree: Tree;
}

const healthStatusIcons: Record<HealthStatus, React.ReactNode> = {
  "Healthy": <ShieldCheck className="w-4 h-4 text-green-500" />,
  "Requires Attention": <AlertTriangle className="w-4 h-4 text-yellow-500" />,
  "Diseased": <AlertTriangle className="w-4 h-4 text-red-500" />,
  "Unknown": <AlertTriangle className="w-4 h-4 text-gray-500" />,
};

const TreeCard: FC<TreeCardProps> = ({ tree }) => {
  const speciesInfo = mockSpecies.find(s => s.scientificName === tree.species);
  const displayImage = (tree.images && tree.images.length > 0 ? tree.images[0] : speciesInfo?.imageUrl) as TreeImageWithHint | string | undefined;
  const imageAiHint = typeof displayImage === 'object' ? displayImage.dataAiHint : speciesInfo?.commonName.toLowerCase() + ' tree';


  return (
    <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
      <CardHeader className="p-0">
        {displayImage && (
          <div className="relative w-full h-48">
            <Image
              src={typeof displayImage === 'string' ? displayImage : displayImage.url}
              alt={tree.name || 'Tree image'}
              layout="fill"
              objectFit="cover"
              data-ai-hint={imageAiHint || 'tree'}
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <CardTitle className="text-xl mb-1 font-headline">{tree.name}</CardTitle>
        <CardDescription className="text-sm text-primary mb-2 flex items-center">
          <Leaf className="w-4 h-4 mr-1 shrink-0" /> {speciesInfo?.commonName || tree.species}
        </CardDescription>
        
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="flex items-center">
            <MapPin className="w-3 h-3 mr-1.5 shrink-0" /> {tree.location.address || `${tree.location.latitude.toFixed(4)}, ${tree.location.longitude.toFixed(4)}`}
          </p>
          {tree.age && (
            <p className="flex items-center">
              <CalendarDays className="w-3 h-3 mr-1.5 shrink-0" /> Age: {tree.age} years
            </p>
          )}
          {tree.healthStatus && (
             <p className="flex items-center">
                {healthStatusIcons[tree.healthStatus]}
                <span className="ml-1.5">{tree.healthStatus}</span>
            </p>
          )}
        </div>
      </CardContent>
      <CardFooter className="p-4 border-t">
        <Button asChild className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
          <Link href={`/client/trees/${tree.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TreeCard;
