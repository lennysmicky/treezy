'use client';

import type { FC } from 'react';
import { useState, ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { UploadCloud, Trash2 } from 'lucide-react';
import Image from 'next/image';

interface ImageUploadProps {
  onImageSelect: (file: File | null) => void;
  currentImageUrl?: string; // For displaying an existing image
}

const ImageUpload: FC<ImageUploadProps> = ({ onImageSelect, currentImageUrl }) => {
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageSelect(file);
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      onImageSelect(null);
      setPreview(currentImageUrl || null); // Revert to current image if selection is cleared
      setFileName(null);
    }
  };

  const clearSelection = () => {
    onImageSelect(null);
    setPreview(null); // Or revert to a default placeholder if needed
    setFileName(null);
    // If there's an input element, reset its value
    const input = document.getElementById('tree-image-upload') as HTMLInputElement;
    if (input) input.value = '';
  };

  return (
    <div className="space-y-3">
      <Label htmlFor="tree-image-upload" className="font-medium">Tree Image</Label>
      <div className="flex items-center space-x-3">
        <Input
          id="tree-image-upload"
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button type="button" variant="outline" onClick={() => document.getElementById('tree-image-upload')?.click()} className="flex-shrink-0">
          <UploadCloud className="mr-2 h-4 w-4" /> Choose Image
        </Button>
        {fileName && <span className="text-sm text-muted-foreground truncate flex-grow min-w-0">{fileName}</span>}
        {preview && (
          <Button type="button" variant="ghost" size="icon" onClick={clearSelection} className="text-destructive hover:bg-destructive/10 flex-shrink-0">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
      {preview && (
        <div className="mt-3 p-2 border rounded-md bg-muted/50 w-full max-w-xs aspect-video relative overflow-hidden">
          <Image src={preview} alt="Tree preview" layout="fill" objectFit="contain" data-ai-hint="uploaded tree" />
        </div>
      )}
      <p className="text-xs text-muted-foreground">Upload a picture of your tree. Max 2MB.</p>
    </div>
  );
};

export default ImageUpload;
