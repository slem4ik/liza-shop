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
import type { KnittingStyle } from "@/lib/types";
import { Plus, Pencil, Trash2, Loader2, Scissors } from "lucide-react";

interface FormState {
  name: string;
  priceModifier: string;
  description: string;
}

const emptyForm: FormState = {
  name: "",
  priceModifier: "1.0",
  description: "",
};

export default function AdminKnittingPage() {
  const [knittings, setKnittings] = useState<KnittingStyle[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function load() {
    const data = await fetch("/api/admin/knitting").then((r) => r.json());
    if (Array.isArray(data)) setKnittings(data);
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

  function openEdit(k: KnittingStyle) {
    setForm({
      name: k.name,
      priceModifier: String(k.priceModifier),
      description: k.description ?? "",
    });
    setEditingId(k.id);
    setErrors({});
    setDialogOpen(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Минимум 2 символа";
    const pm = parseFloat(form.priceModifier);
    if (isNaN(pm) || pm <= 0) e.priceModifier = "Модификатор > 0";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) {
      toast.error("Проверьте поля");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      priceModifier: parseFloat(form.priceModifier),
      description: form.description.trim() || undefined,
    };
    try {
      const url = editingId
        ? `/api/admin/knitting/${editingId}`
        : "/api/admin/knitting";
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
      toast.success(editingId ? "Вязка обновлена" : "Вязка добавлена");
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
      const res = await fetch(`/api/admin/knitting/${deleteId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Ошибка удаления");
        return;
      }
      toast.success("Тип вязки удалён");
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
            Типы вязки
          </h1>
          <p className="text-sm text-muted-foreground">
            {knittings.length} узоров · модификатор умножает стоимость работы
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Добавить вязку
        </Button>
      </div>

      <Card className="border-border/60">
        <CardContent className="p-0">
          <div className="overflow-x-auto scrollbar-warm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead className="text-right">Модификатор</TableHead>
                  <TableHead>Описание</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {knittings.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                      <div className="flex flex-col items-center gap-2">
                        <Scissors className="h-8 w-8 opacity-40" />
                        Типов вязки пока нет
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  knittings.map((k) => (
                    <TableRow key={k.id}>
                      <TableCell className="font-medium text-foreground">
                        {k.name}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ×{k.priceModifier}
                      </TableCell>
                      <TableCell className="max-w-md truncate text-muted-foreground">
                        {k.description || "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(k)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(k.id)}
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingId ? "Редактировать вязку" : "Новый тип вязки"}
            </DialogTitle>
            <DialogDescription>
              Модификатор 1.0 = базовая стоимость работы. 1.5 = дороже на 50%.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="k-name">Название</Label>
              <Input
                id="k-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Ажурная"
                className={errors.name ? "border-destructive" : ""}
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="k-mod">Модификатор цены</Label>
              <Input
                id="k-mod"
                type="number"
                min="0.1"
                step="0.1"
                value={form.priceModifier}
                onChange={(e) =>
                  setForm((f) => ({ ...f, priceModifier: e.target.value }))
                }
                className={errors.priceModifier ? "border-destructive" : ""}
              />
              {errors.priceModifier && (
                <p className="text-sm text-destructive">
                  {errors.priceModifier}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Например: 1.0 (гладь), 1.5 (ажур), 1.9 (жаккард)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="k-desc">Описание</Label>
              <Textarea
                id="k-desc"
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
            <AlertDialogTitle>Удалить тип вязки?</AlertDialogTitle>
            <AlertDialogDescription>
              Если есть заказы с этой вязкой, удаление невозможно. Действие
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
