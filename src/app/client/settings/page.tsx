'use client';

import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Bell, Palette, Lock, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


export default function ClientSettingsPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const { toast } = useToast();

  // Example state for settings
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkMode, setDarkMode] = useState(false); // Assuming a way to toggle dark mode globally

  const handleSaveChanges = () => {
    // Simulate saving settings
    console.log("Settings saved:", { notificationsEnabled, darkMode });
    toast({ title: "Settings Saved", description: "Your preferences have been updated." });
  };
  
  const handleDeleteAccount = () => {
    // Simulate account deletion
    console.log("Account deletion initiated for user:", user?.id);
    toast({ title: "Account Deletion Requested", description: "Your account deletion process has started.", variant: "destructive" });
    logout(); // Log out user after deletion
  };


  useEffect(() => {
    // Load settings from localStorage or backend
    const storedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(storedDarkMode);
    // Apply dark mode class to html element
    document.documentElement.classList.toggle('dark', storedDarkMode);
  }, []);

  const toggleDarkMode = (checked: boolean) => {
    setDarkMode(checked);
    localStorage.setItem('darkMode', String(checked));
    document.documentElement.classList.toggle('dark', checked);
  };


  if (authLoading) {
    return <div className="text-center py-10">Loading settings...</div>;
  }

  if (!user) {
    return (
      <div className="text-center py-10">
        <p className="mb-4">Please log in to manage your settings.</p>
        <Button asChild><Link href="/auth/login">Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Card className="shadow-xl">
        <CardHeader>
          <CardTitle className="text-3xl font-headline">Account Settings</CardTitle>
          <CardDescription>Manage your notification preferences, appearance, and account security.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          <SettingItem icon={<Bell className="text-primary"/>} title="Notifications">
            <div className="flex items-center space-x-2">
              <Switch id="notifications" checked={notificationsEnabled} onCheckedChange={setNotificationsEnabled} />
              <Label htmlFor="notifications">Enable email notifications</Label>
            </div>
          </SettingItem>

          <SettingItem icon={<Palette className="text-primary"/>} title="Appearance">
            <div className="flex items-center space-x-2">
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={toggleDarkMode} />
              <Label htmlFor="dark-mode">Enable Dark Mode</Label>
            </div>
          </SettingItem>

          <SettingItem icon={<Lock className="text-primary"/>} title="Password">
             <Button variant="outline">Change Password</Button>
             <p className="text-xs text-muted-foreground mt-1">Update your account password for better security.</p>
          </SettingItem>
          
          <div className="pt-4 border-t">
             <Button onClick={handleSaveChanges} className="w-full md:w-auto bg-primary hover:bg-primary/90 text-primary-foreground">Save Changes</Button>
          </div>

        </CardContent>
      </Card>

      <Card className="border-destructive shadow-xl">
        <CardHeader>
          <CardTitle className="text-destructive font-headline flex items-center">
            <Trash2 className="mr-2"/> Danger Zone
          </CardTitle>
          <CardDescription className="text-destructive/80">
            Actions in this section are permanent and cannot be undone.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">Delete Account</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your
                    account and remove your data from our servers.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteAccount} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">
                    Yes, delete account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
             <p className="text-xs text-muted-foreground mt-1">Permanently delete your Arboreal Vista account and all associated data.</p>
        </CardContent>
      </Card>

    </div>
  );
}

import React, { useState, useEffect } from 'react'; // Added React import here as it's used for useState

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}

const SettingItem: React.FC<SettingItemProps> = ({ icon, title, children }) => (
  <div className="py-4 border-b last:border-b-0">
    <div className="flex items-start gap-4">
      <div className="mt-1">{icon}</div>
      <div>
        <h3 className="font-medium font-headline text-lg">{title}</h3>
        <div className="text-sm text-foreground/80 mt-1">{children}</div>
      </div>
    </div>
  </div>
);
