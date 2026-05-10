"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { togglePackingItem, addPackingItem, deletePackingItem, addDefaultPackingItems } from "@/services/actions";
import { PACKING_CATEGORIES } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/shared/page-header";
import { ArrowLeft, Plus, Trash2, Package, Loader2 } from "lucide-react";

interface PackingClientProps {
  trip: any;
}

export function PackingClient({ trip }: PackingClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [newItem, setNewItem] = useState("");
  const [newCategory, setNewCategory] = useState("MISCELLANEOUS");

  const totalItems = trip.packingItems.length;
  const packedItems = trip.packingItems.filter((i: any) => i.packed).length;
  const progressPercent = totalItems > 0 ? (packedItems / totalItems) * 100 : 0;

  // Group by category
  const grouped = PACKING_CATEGORIES.reduce((acc: any, cat) => {
    acc[cat.value] = trip.packingItems.filter((i: any) => i.category === cat.value);
    return acc;
  }, {});

  const handleToggle = async (itemId: string) => {
    await togglePackingItem(itemId, trip.id);
    router.refresh();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.trim()) return;
    setLoading(true);
    try {
      await addPackingItem({ tripId: trip.id, name: newItem.trim(), category: newCategory });
      setNewItem("");
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleDelete = async (itemId: string) => {
    await deletePackingItem(itemId, trip.id);
    router.refresh();
  };

  const handleAddDefaults = async () => {
    setLoading(true);
    try {
      await addDefaultPackingItems(trip.id);
      router.refresh();
    } finally { setLoading(false); }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <Link href={`/dashboard/trips/${trip.id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {trip.name}
        </Link>
      </div>
      <PageHeader title="Packing Checklist" description={`${packedItems} of ${totalItems} items packed`} />

      {/* Progress */}
      <Card className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium">{Math.round(progressPercent)}% packed</span>
            <span className="text-muted-foreground">{packedItems}/{totalItems} items</span>
          </div>
          <Progress value={progressPercent} indicatorClassName={progressPercent === 100 ? "bg-emerald-500" : ""} />
        </CardContent>
      </Card>

      {/* Add item form */}
      <form onSubmit={handleAdd} className="flex gap-2 mb-6">
        <Select value={newCategory} onValueChange={setNewCategory}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            {PACKING_CATEGORIES.map((cat) => (<SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>))}
          </SelectContent>
        </Select>
        <Input placeholder="Add new item..." value={newItem} onChange={(e) => setNewItem(e.target.value)} className="flex-1" />
        <Button type="submit" disabled={loading} size="icon"><Plus className="h-4 w-4" /></Button>
      </form>

      {totalItems === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-muted-foreground mb-4">No packing items yet.</p>
            <Button variant="outline" onClick={handleAddDefaults} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Default Packing List
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {PACKING_CATEGORIES.map((cat) => {
            const items = grouped[cat.value] || [];
            if (items.length === 0) return null;
            const catPacked = items.filter((i: any) => i.packed).length;
            return (
              <Card key={cat.value}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{cat.label}</CardTitle>
                    <span className="text-xs text-muted-foreground">{catPacked}/{items.length}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-1">
                    {items.map((item: any) => (
                      <div key={item.id} className="flex items-center gap-3 py-1.5 px-2 rounded-lg hover:bg-muted/50 group">
                        <Checkbox checked={item.packed} onCheckedChange={() => handleToggle(item.id)} />
                        <span className={`text-sm flex-1 ${item.packed ? "line-through text-muted-foreground" : ""}`}>{item.name}</span>
                        <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive cursor-pointer" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
