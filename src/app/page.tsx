import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import MapComponent from '@/components/common/MapComponent'; // Will be created
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Leaf, UploadCloud, BrainCircuit } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="text-center py-12 bg-gradient-to-br from-primary/10 via-background to-accent/10 rounded-lg shadow-lg">
        <h1 className="text-5xl font-bold text-primary mb-4">Welcome to Arboreal Vista</h1>
        <p className="text-xl text-foreground/80 mb-8 max-w-2xl mx-auto">
          Your personal digital companion for tracking, understanding, and nurturing the trees around you.
        </p>
        <div className="space-x-4">
          <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="/auth/register">Get Started</Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="border-primary text-primary hover:bg-primary/10">
            <Link href="/client/trees">Explore Features</Link>
          </Button>
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-semibold text-center mb-8">Track Your Trees Visually</h2>
        <MapComponent />
        <p className="text-center mt-4 text-muted-foreground">
          (Placeholder: Interactive map displaying tree locations will appear here)
        </p>
      </section>

      <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FeatureCard
          icon={<Leaf className="w-10 h-10 text-primary" />}
          title="Detailed Tree Records"
          description="Log species, age, health status, and location for every tree you care about."
        />
        <FeatureCard
          icon={<UploadCloud className="w-10 h-10 text-primary" />}
          title="Image Uploads & Notes"
          description="Visually track growth and document observations with image uploads and notes."
        />
        <FeatureCard
          icon={<BrainCircuit className="w-10 h-10 text-primary" />}
          title="AI-Powered Diagnosis"
          description="Get insights into potential tree health issues and care tips using our AI."
        />
        <FeatureCard
          icon={<CheckCircle className="w-10 h-10 text-primary" />}
          title="Personalized Care"
          description="Receive tailored advice to help your trees thrive."
        />
      </section>

      <section className="text-center py-10">
        <h2 className="text-3xl font-semibold mb-4">Ready to Grow With Us?</h2>
        <p className="text-lg text-foreground/80 mb-6 max-w-xl mx-auto">
          Join Arboreal Vista today and become a better steward of your green companions.
        </p>
        <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Link href="/auth/register">Create Your Free Account</Link>
        </Button>
      </section>
    </div>
  );
}

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <Card className="text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
      <CardHeader>
        <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
          {icon}
        </div>
        <CardTitle className="font-headline text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  );
}
