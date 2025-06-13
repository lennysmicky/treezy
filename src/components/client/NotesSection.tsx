
'use client';

import type { FC } from 'react';
import { useState } from 'react';
import type { TreeNote } from '@/types/plant';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlusCircle, MessageSquareText, CalendarDays } from 'lucide-react';

interface NotesSectionProps {
  notes: TreeNote[];
  onAddNote: (text: string) => void;
  title?: string; // Optional prop for title
  description?: string; // Optional prop for description
  // Add props for other translatable strings if needed
  addNoteButtonText?: string;
  cancelButtonText?: string;
  saveNoteButtonText?: string;
  placeholderText?: string;
  noNotesYetText?: string;
  firstNotePrompt?: string;
}

const NotesSection: FC<NotesSectionProps> = ({ 
  notes, 
  onAddNote,
  title = "Notes & Observations", // Default English title
  description = "Keep track of your tree's progress and any observations.", // Default English description
  addNoteButtonText = "Add Note",
  cancelButtonText = "Cancel",
  saveNoteButtonText = "Save Note",
  placeholderText = "Write your observation here...",
  noNotesYetText = "No notes yet. Click 'Add Note' to start.",
  firstNotePrompt = "Enter your first note above."
}) => {
  const [newNote, setNewNote] = useState('');
  const [showAddNoteForm, setShowAddNoteForm] = useState(false);

  const handleAddNoteLocal = () => {
    if (newNote.trim()) {
      onAddNote(newNote.trim());
      setNewNote('');
      setShowAddNoteForm(false);
    }
  };
  
  const sortedNotes = [...notes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle className="font-headline flex items-center"><MessageSquareText className="mr-2 h-5 w-5 text-primary"/>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {!showAddNoteForm && (
          <Button variant="outline" onClick={() => setShowAddNoteForm(true)} className="flex items-center gap-2">
            <PlusCircle size={16} /> {addNoteButtonText}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {showAddNoteForm && (
          <div className="mb-6 p-4 border rounded-md bg-background space-y-3">
            <Textarea
              placeholder={placeholderText}
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end gap-2">
                 <Button variant="ghost" onClick={() => setShowAddNoteForm(false)}>{cancelButtonText}</Button>
                <Button onClick={handleAddNoteLocal} className="bg-primary hover:bg-primary/90 text-primary-foreground">{saveNoteButtonText}</Button>
            </div>
          </div>
        )}

        {sortedNotes.length > 0 ? (
          <ScrollArea className="h-72 pr-3">
            <ul className="space-y-4">
              {sortedNotes.map(note => (
                <li key={note.id} className="p-3 border rounded-md bg-card hover:shadow-md transition-shadow">
                  <p className="text-sm mb-1">{note.text}</p>
                  <p className="text-xs text-muted-foreground flex items-center">
                    <CalendarDays className="w-3 h-3 mr-1"/>
                    {new Date(note.createdAt).toLocaleDateString()} {new Date(note.createdAt).toLocaleTimeString()}
                  </p>
                </li>
              ))}
            </ul>
          </ScrollArea>
        ) : (
          <p className="text-muted-foreground text-center py-4">
            {showAddNoteForm ? firstNotePrompt : noNotesYetText}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default NotesSection;
