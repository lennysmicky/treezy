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
  onAddNote: (text: string) => void; // Simulate adding a note
}

const NotesSection: FC<NotesSectionProps> = ({ notes: initialNotes, onAddNote }) => {
  const [newNote, setNewNote] = useState('');
  const [showAddNoteForm, setShowAddNoteForm] = useState(false);
  const [currentNotes, setCurrentNotes] = useState<TreeNote[]>(initialNotes);

  const handleAddNote = () => {
    if (newNote.trim()) {
      const noteToAdd: TreeNote = {
        id: Date.now().toString(),
        text: newNote.trim(),
        createdAt: new Date().toISOString(),
      };
      onAddNote(noteToAdd.text); // Propagate to parent for actual saving
      setCurrentNotes(prev => [noteToAdd, ...prev]); // Optimistic update
      setNewNote('');
      setShowAddNoteForm(false);
    }
  };
  
  const sortedNotes = [...currentNotes].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <Card className="shadow-lg">
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle className="font-headline flex items-center"><MessageSquareText className="mr-2 h-5 w-5 text-primary"/>Notes & Observations</CardTitle>
          <CardDescription>Keep track of your tree&apos;s progress and any observations.</CardDescription>
        </div>
        {!showAddNoteForm && (
          <Button variant="outline" onClick={() => setShowAddNoteForm(true)} className="flex items-center gap-2">
            <PlusCircle size={16} /> Add Note
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {showAddNoteForm && (
          <div className="mb-6 p-4 border rounded-md bg-background space-y-3">
            <Textarea
              placeholder="Write your observation here..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              rows={3}
            />
            <div className="flex justify-end gap-2">
                 <Button variant="ghost" onClick={() => setShowAddNoteForm(false)}>Cancel</Button>
                <Button onClick={handleAddNote} className="bg-primary hover:bg-primary/90 text-primary-foreground">Save Note</Button>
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
            {showAddNoteForm ? "Enter your first note above." : "No notes yet. Click 'Add Note' to start."}
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default NotesSection;
