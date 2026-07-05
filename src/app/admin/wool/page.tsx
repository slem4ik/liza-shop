"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { formatPrice } from "@/lib/pricing";
import type { WoolType } from "@/lib/types";
import { Plus, Pencil, Trash2, Loader2, Palette } from "lucide-react";

interface FormState {
  name: string;
  pricePerGram: string;
  colors: string; // ввод через запятую
  description: string;
}

const emptyForm: FormState = {
  name: "",
  pricePerGram: "",
  colors: "",
  description: "",
};

export default function AdminWoolPage() {
  const [wools, setWools] = useState<WoolType[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function load() {
    const data = await fetch("/api/admin/wool").then((r) => r.json());
    if (Array.isArray(data)) setWools(data);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setErrors({});
    setDialogOpen(true);
  }

  function openEdit(w: WoolType) {
    setForm({
      name: w.name,
      pricePerGram: String(w.pricePerGram),
      colors: w.colorsAvailable.join(", "),
      description: w.description ?? "",
    });
    setEditingId(w.id);
    setErrors({});
    setDialogOpen(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Минимум 2 символа";
    const ppg = parseFloat(form.pricePerGram);
    if (isNaN(ppg) || ppg <= 0) e.pricePerGram = "Цена > 0";
    const colors = form.colors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    if (colors.length === 0) e.colors = "Укажите хотя бы один цвет";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) {
      toast.error("Проверьте поля");
      return;
    }
    setSaving(true);
    const colors = form.colors
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    const payload = {
      name: form.name.trim(),
      pricePerGram: parseFloat(form.pricePerGram),
      colorsAvailable: colors,
      description: form.description.trim() || undefined,
    };
    try {
      const url = editingId ? `/api/admin/wool/${editingId}` : "/api/admin/wool";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data?.error || "Ошибка сохранения");
        setSaving(false);
        return;
      }
      toast.success(editingId ? "Шерсть обновлена" : "Шерсть добавлена");
      setDialogOpen(false);
      load();
    } catch {
      toast.error("Ошибка сети");
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/admin/wool/${deleteId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Ошибка удаления");
        return;
      }
      toast.success("Тип шерсти удалён");
      setDeleteId(null);
      load();
    } catch {
      toast.error("Ошибка сети");
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Типы шерсти
          </h1>
          <p className="text-sm text-muted-foreground">
            {wools.length} типов · цена за грамм используется в расчёте
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Добавить шерсть
        </Button>
      </div>

      <Card className="border-border/60">
        <CardContent className="p-0">
          <div className="overflow-x-auto scrollbar-warm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead className="text-right">Цена / г</TableHead>
                  <TableHead>Цвета</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {wools.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Palette className="h-8 w-8 opacity-40" />
                        Типов шерсти пока нет
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  wools.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-medium text-foreground">
                        {w.name}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatPrice(w.pricePerGram)}
                      </TableCell>
                      <TableCell>
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {w.colorsAvailable.slice(0, 4).map((c) => (
                            <Badge
                              key={c}
                              variant="secondary"
                              className="text-[10px]"
                            >
                              {c}
                            </Badge>
                          ))}
                          {w.colorsAvailable.length > 4 && (
                            <span className="text-xs text-muted-foreground">
                              +{w.colorsAvailable.length - 4}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(w)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(w.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto scrollbar-warm sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingId ? "Редактировать шерсть" : "Новый тип шерсти"}
            </DialogTitle>
            <DialogDescription>
              Цена за грамм умножается на вес изделия в конструкторе.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="w-name">Название</Label>
              <Input
                id="w-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Меринос"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="w-price">Цена за грамм (₽)</Label>
              <Input
                id="w-price"
                type="number"
                min="0"
                step="0.1"
                value={form.pricePerGram}
                onChange={(e) =>
                  setForm((f) => ({ ...f, pricePerGram: e.target.value }))
                }
                className={errors.pricePerGram ? "border-destructive" : ""}
              />
              {errors.pricePerGram && (
                <p className="text-sm text-destructive">
                  {errors.pricePerGram}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="w-colors">Доступные цвета (через запятую)</Label>
              <Input
                id="w-colors"
                value={form.colors}
                onChange={(e) =>
                  setForm((f) => ({ ...f, colors: e.target.value }))
                }
                placeholder="натуральный, пудровый, графит"
                className={errors.colors ? "border-destructive" : ""}
              />
              {errors.colors && (
                <p className="text-sm text-destructive">{errors.colors}</p>
              )}
              <p className="text-xs text-muted-foreground">
                Введите цвета через запятую — они появятся в конструкторе
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="w-desc">Описание</Label>
              <Textarea
                id="w-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={2}
                maxLength={300}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={saving}
            >
              Отмена
            </Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {editingId ? "Сохранить" : "Добавить"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Удалить тип шерсти?</AlertDialogTitle>
            <AlertDialogDescription>
              Если есть заказы с этой шерстью, удаление невозможно. Действие
              необратимо.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Отмена</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Удалить
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
