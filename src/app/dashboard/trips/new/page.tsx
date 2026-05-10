"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTrip } from "@/services/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shared/page-header";
import { Loader2, ImageIcon } from "lucide-react";

const COVER_IMAGES = [
  "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200",
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?w=1200",
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200",
  "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1200",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200",
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200",
];

export default function NewTripPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [coverImage, setCoverImage] = useState(COVER_IMAGES[0]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    startDate: "",
    endDate: "",
    budget: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) { setError("Trip name is required"); return; }
    if (!formData.startDate || !formData.endDate) { setError("Start and end dates are required"); return; }
    if (new Date(formData.endDate) <= new Date(formData.startDate)) { setError("End date must be after start date"); return; }

    setLoading(true);
    try {
      const trip = await createTrip({
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        coverImage: coverImage || undefined,
        startDate: formData.startDate,
        endDate: formData.endDate,
        budget: parseFloat(formData.budget) || 0,
      });
      router.push(`/dashboard/trips/${trip.id}`);
    } catch {
      setError("Failed to create trip. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <PageHeader title="Plan a New Trip" description="Fill in the details to create your trip." />

      <Card className="border-0 shadow-lg shadow-black/5">
        <CardHeader>
          <CardTitle>Trip Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm px-4 py-3 rounded-lg border border-destructive/20">{error}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="name">Trip Name *</Label>
              <Input id="name" placeholder="e.g., Western India Explorer" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required autoFocus />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" placeholder="A brief description of your trip..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date *</Label>
                <Input id="startDate" type="date" value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date *</Label>
                <Input id="endDate" type="date" value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} required />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="budget">Budget (₹)</Label>
              <Input id="budget" type="number" placeholder="e.g., 50000" value={formData.budget} onChange={(e) => setFormData({ ...formData, budget: e.target.value })} min="0" step="500" />
            </div>

            {/* Cover Image Selection */}
            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div className="grid grid-cols-3 gap-2">
                {COVER_IMAGES.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setCoverImage(img)}
                    className={`h-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${coverImage === img ? "border-primary ring-2 ring-primary/20" : "border-transparent hover:border-muted-foreground/20"}`}
                  >
                    <img src={img} alt={`Cover ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <ImageIcon className="h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Or paste a custom image URL"
                  value={COVER_IMAGES.includes(coverImage) ? "" : coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            {/* Preview */}
            {coverImage && (
              <div className="rounded-xl overflow-hidden h-48">
                <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" disabled={loading} className="gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Trip"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
