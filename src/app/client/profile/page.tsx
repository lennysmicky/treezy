'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCircle, Edit3, Mail, ShieldCheck } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { User } from '@/types/user';
import { useToast } from '@/hooks/use-toast';

export default function ClientProfilePage() {
  const { user, login, loading: authLoading } = useAuth(); // Using login to update user context
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      const updatedUser: User = { ...user, name, email };
      // Simulate API call
      console.log("Saving profile:", updatedUser);
      login(updatedUser); // Update user in context (and localStorage)
      toast({ title: "Profile Updated", description: "Your profile information has been saved." });
      setIsEditing(false);
    }
  };

  if (authLoading) {
    return <div className="text-center py-10">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to view your profile.</p>
        <Button asChild><Link href="/auth/login">Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-md">
            <AvatarImage src={user.avatarUrl || `https://placehold.co/100x100.png`} alt={user.name || user.email} data-ai-hint="profile avatar" />
            <AvatarFallback className="text-3xl bg-accent text-accent-foreground">
              {user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl font-headline">{user.name || 'User Profile'}</CardTitle>
          <CardDescription>Manage your personal information and account settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="flex gap-3 justify-end">
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">Save Changes</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center">
                <UserCircle className="w-5 h-5 mr-3 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="font-medium">{user.name || 'Not set'}</p>
                </div>
              </div>
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </div>
              {user.isAdmin && (
                <div className="flex items-center text-primary">
                  <ShieldCheck className="w-5 h-5 mr-3" />
                  <div>
                    <p className="text-sm">Role</p>
                    <p className="font-medium">Administrator</p>
                  </div>
                </div>
              )}
              <Button onClick={() => setIsEditing(true)} variant="outline" className="w-full flex items-center gap-2">
                <Edit3 size={16} /> Edit Profile
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="font-headline">Account Settings</CardTitle>
          <CardDescription>Further account management options.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/client/settings">Go to Settings</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
