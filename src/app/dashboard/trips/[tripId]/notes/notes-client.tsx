"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { addNote, deleteNote } from "@/services/actions";
import { formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/page-header";
import { ArrowLeft, Plus, Trash2, FileText, Loader2 } from "lucide-react";

interface NotesClientProps {
  trip: any;
}

export function NotesClient({ trip }: NotesClientProps) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ title: "", content: "", day: "" });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) return;
    setLoading(true);
    try {
      await addNote({
        tripId: trip.id,
        title: formData.title.trim() || undefined,
        content: formData.content.trim(),
        day: formData.day ? parseInt(formData.day) : undefined,
      });
      setAddOpen(false);
      setFormData({ title: "", content: "", day: "" });
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleDelete = async (noteId: string) => {
    await deleteNote(noteId, trip.id);
    router.refresh();
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <Link href={`/dashboard/trips/${trip.id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {trip.name}
        </Link>
      </div>
      <PageHeader title="Trip Notes & Journal" description={`${trip.notes.length} note${trip.notes.length !== 1 ? "s" : ""}`}
        action={<Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}><Plus className="h-3.5 w-3.5" /> Add Note</Button>}
      />

      {trip.notes.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <FileText className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground mb-4">No notes yet. Capture your thoughts and plans!</p>
            <Button variant="outline" className="gap-2" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Add First Note
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4 stagger-children">
          {trip.notes.map((note: any) => (
            <Card key={note.id} className="card-hover group">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-sm">{note.title || "Untitled Note"}</CardTitle>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{formatDate(note.createdAt)}</span>
                      {note.day && <Badge variant="secondary" className="text-[10px]">Day {note.day}</Badge>}
                    </div>
                  </div>
                  <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive cursor-pointer" onClick={() => handleDelete(note.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{note.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Note</DialogTitle>
            <DialogDescription>Capture important details for your trip.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label>Title (optional)</Label>
              <Input placeholder="e.g., Restaurant Recommendations" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Day (optional)</Label>
              <Input type="number" placeholder="e.g., 3" value={formData.day} onChange={(e) => setFormData({ ...formData, day: e.target.value })} min="1" />
            </div>
            <div className="space-y-2">
              <Label>Content *</Label>
              <Textarea placeholder="Write your note..." value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} rows={5} required />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Note"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
