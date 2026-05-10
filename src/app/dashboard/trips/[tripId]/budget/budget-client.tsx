"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { addBudgetItem, deleteBudgetItem } from "@/services/actions";
import { formatCurrency } from "@/lib/utils";
import { BUDGET_CATEGORIES } from "@/lib/constants";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { PageHeader } from "@/components/shared/page-header";
import { Plus, Trash2, Wallet, AlertTriangle, ArrowLeft, Loader2 } from "lucide-react";

interface BudgetClientProps {
  trip: any;
}

export function BudgetClient({ trip }: BudgetClientProps) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ category: "", label: "", amount: "", notes: "" });

  // Calculate totals
  const budgetItemTotal = trip.budgetItems.reduce((sum: number, item: any) => sum + item.amount, 0);
  const activityCostTotal = trip.stops.reduce(
    (sum: number, stop: any) => sum + stop.tripActivities.reduce((s: number, ta: any) => s + ta.cost, 0), 0
  );
  const totalSpent = budgetItemTotal + activityCostTotal;
  const budgetPercent = trip.budget > 0 ? (totalSpent / trip.budget) * 100 : 0;

  // Category breakdown for pie chart
  const categoryData = BUDGET_CATEGORIES.map((cat) => {
    const budgetAmount = trip.budgetItems.filter((i: any) => i.category === cat.value).reduce((s: number, i: any) => s + i.amount, 0);
    const activityAmount = trip.stops.reduce((s: number, stop: any) =>
      s + stop.tripActivities.filter((ta: any) => ta.activity.category === cat.value).reduce((as: number, ta: any) => as + ta.cost, 0), 0
    );
    return { name: cat.label, value: budgetAmount + activityAmount, color: cat.color };
  }).filter((d) => d.value > 0);

  // Per-stop breakdown for bar chart
  const stopData = trip.stops.map((stop: any) => ({
    name: stop.city.name,
    amount: stop.tripActivities.reduce((s: number, ta: any) => s + ta.cost, 0),
  }));

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || !formData.label || !formData.amount) return;
    setLoading(true);
    try {
      await addBudgetItem({
        tripId: trip.id,
        category: formData.category,
        label: formData.label,
        amount: parseFloat(formData.amount),
        notes: formData.notes || undefined,
      });
      setAddOpen(false);
      setFormData({ category: "", label: "", amount: "", notes: "" });
      router.refresh();
    } finally { setLoading(false); }
  };

  const handleDelete = async (itemId: string) => {
    await deleteBudgetItem(itemId, trip.id);
    router.refresh();
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <Link href={`/dashboard/trips/${trip.id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1 mb-2">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {trip.name}
        </Link>
      </div>
      <PageHeader title="Budget Breakdown" description={`Managing budget for ${trip.name}`}
        action={<Button size="sm" className="gap-1.5" onClick={() => setAddOpen(true)}><Plus className="h-3.5 w-3.5" /> Add Expense</Button>}
      />

      {/* Budget Overview */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground mb-1">Total Budget</p>
            <p className="text-2xl font-bold">{formatCurrency(trip.budget)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground mb-1">Total Spent</p>
            <p className={`text-2xl font-bold ${totalSpent > trip.budget ? "text-destructive" : ""}`}>{formatCurrency(totalSpent)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground mb-1">Remaining</p>
            <p className={`text-2xl font-bold ${trip.budget - totalSpent < 0 ? "text-destructive" : "text-emerald-600"}`}>
              {formatCurrency(Math.max(0, trip.budget - totalSpent))}
            </p>
            <Progress value={Math.min(100, budgetPercent)} className="mt-2" indicatorClassName={budgetPercent > 100 ? "bg-destructive" : budgetPercent > 80 ? "bg-amber-500" : ""} />
          </CardContent>
        </Card>
      </div>

      {totalSpent > trip.budget && trip.budget > 0 && (
        <div className="flex items-center gap-3 bg-destructive/5 border border-destructive/20 text-destructive rounded-xl px-4 py-3 mb-6">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <p className="text-sm">You are over budget by <strong>{formatCurrency(totalSpent - trip.budget)}</strong>. Consider reviewing your expenses.</p>
        </div>
      )}

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {categoryData.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Spending by Category</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value" label={(props: any) => `${props.name ?? ""} ${((props.percent ?? 0) * 100).toFixed(0)}%`}>
                    {categoryData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
                  </Pie>
                  <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
        {stopData.length > 0 && (
          <Card>
            <CardHeader><CardTitle className="text-sm">Spending by Destination</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={stopData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Budget Items List */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Expense Items</CardTitle></CardHeader>
        <CardContent>
          {trip.budgetItems.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 text-sm">No manual expenses added yet.</p>
          ) : (
            <div className="space-y-2">
              {trip.budgetItems.map((item: any) => {
                const catConfig = BUDGET_CATEGORIES.find((c) => c.value === item.category);
                return (
                  <div key={item.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/50 group">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${catConfig?.color}15` }}>
                        <Wallet className="h-4 w-4" style={{ color: catConfig?.color }} />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{item.label}</p>
                        <p className="text-xs text-muted-foreground">{catConfig?.label}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{formatCurrency(item.amount)}</span>
                      <button className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive cursor-pointer" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Expense Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Expense</DialogTitle>
            <DialogDescription>Add a budget item to track your spending.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                <SelectContent>
                  {BUDGET_CATEGORIES.map((cat) => (<SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Label</Label>
              <Input placeholder="e.g., Mumbai-Goa Flight" value={formData.label} onChange={(e) => setFormData({ ...formData, label: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Amount (₹)</Label>
              <Input type="number" placeholder="0" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required min="0" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
