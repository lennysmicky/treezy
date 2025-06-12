
'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UserCircle, Edit3, Mail, ShieldCheck, Lock, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import type { User } from '@/types/user';
import { useToast } from '@/hooks/use-toast';
import ImageUpload from '@/components/client/ImageUpload'; // Import ImageUpload

export default function ClientProfilePage() {
  const { user, login, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setAvatarPreview(user.avatarUrl || null);
    }
  }, [user]);

  const handleImageSelect = (file: File | null) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      // If file is cleared, revert to original user avatar or null
      setAvatarPreview(user?.avatarUrl || null);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      const updatedUser: User = { 
        ...user, 
        name, 
        email, 
        avatarUrl: avatarPreview || user.avatarUrl // Use new preview if available, else keep old one
      };
      login(updatedUser); // Update user in context (and localStorage)
      toast({ title: "Profile Updated", description: "Your profile information has been saved." });
      setIsEditing(false);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword !== confirmNewPassword) {
      setPasswordError("New passwords don't match.");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters long.");
      return;
    }
    // Simulate password change
    console.log("Password change attempt for user:", user?.email);
    toast({ title: "Password Changed (Simulated)", description: "Your password has been updated." });
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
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

  const fallbackInitial = user.name ? user.name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-md">
            <AvatarImage src={avatarPreview || `https://placehold.co/100x100.png`} alt={user.name || user.email} data-ai-hint="profile avatar" />
            <AvatarFallback className="text-3xl bg-accent text-accent-foreground">
              {fallbackInitial}
            </AvatarFallback>
          </Avatar>
          <CardTitle className="text-3xl font-headline">{user.name || 'User Profile'}</CardTitle>
          <CardDescription>Manage your personal information and account settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {isEditing ? (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <Label htmlFor="profile-name">Full Name</Label>
                <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="profile-email">Email Address</Label>
                <Input id="profile-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-avatar">Profile Picture</Label>
                <ImageUpload onImageSelect={handleImageSelect} currentImageUrl={user.avatarUrl} />
                 {avatarPreview && !user.avatarUrl && <p className="text-xs text-muted-foreground">New image selected. Save to apply.</p>}
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <Button type="button" variant="outline" onClick={() => {
                  setIsEditing(false);
                  setAvatarPreview(user.avatarUrl || null); // Reset preview on cancel
                }}>Cancel</Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">Save Changes</Button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <InfoItem icon={<UserCircle />} label="Full Name" value={user.name || 'Not set'} />
              <InfoItem icon={<Mail />} label="Email Address" value={user.email} />
              {user.isAdmin && (
                 <InfoItem icon={<ShieldCheck className="text-primary"/>} label="Role" value="Administrator" />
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
          <CardTitle className="font-headline flex items-center gap-2"><Lock />Change Password</CardTitle>
          <CardDescription>Update your account password for better security.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="••••••••" />
              <p className="text-xs text-muted-foreground mt-1">For demonstration purposes, this field is not validated.</p>
            </div>
            <div>
              <Label htmlFor="newPassword">New Password</Label>
              <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            <div>
              <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
              <Input id="confirmNewPassword" type="password" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} placeholder="••••••••" />
            </div>
            {passwordError && <p className="text-sm text-destructive">{passwordError}</p>}
            <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground w-full md:w-auto">Change Password</Button>
          </form>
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

interface InfoItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ icon, label, value }) => (
  <div className="flex items-start py-2 border-b last:border-b-0">
    <div className="w-6 h-6 mr-3 text-muted-foreground flex-shrink-0">{icon}</div>
    <div className="flex-grow">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-medium text-sm">{value}</p>
    </div>
  </div>
);
