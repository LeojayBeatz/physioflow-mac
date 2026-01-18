import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";

interface Exercise {
    id: string;
    title: string;
    muscle_group: string | null;
    video_url: string | null;
    description: string | null;
    owner_id: string | null;
    category?: string; // Keeping for compatibility if needed, though we focus on muscle_group
}

interface ExerciseModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    initialData?: Exercise | null;
    userId: string;
}

export function ExerciseModal({ isOpen, onClose, onSave, initialData, userId }: ExerciseModalProps) {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        muscle_group: "",
        video_url: "",
        description: "",
        isPublic: false,
    });

    useEffect(() => {
        if (initialData) {
            setFormData({
                title: initialData.title || "",
                muscle_group: initialData.muscle_group || "",
                video_url: initialData.video_url || "",
                description: initialData.description || "",
                isPublic: initialData.owner_id === null,
            });
        } else {
            setFormData({
                title: "",
                muscle_group: "",
                video_url: "",
                description: "",
                isPublic: false,
            });
        }
    }, [initialData, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const payloadOwnerId = formData.isPublic ? null : userId;

        try {
            // Check if we are updating an existing exercise owned by the user
            const isEditingOwned = initialData && initialData.owner_id === userId;
            // Check if we are "editing" a public exercise (cloning it)
            const isCloningPublic = initialData && initialData.owner_id === null;

            if (isEditingOwned) {
                // Update existing private exercise
                const { error } = await supabase
                    .from("exercises")
                    .update({
                        title: formData.title,
                        muscle_group: formData.muscle_group,
                        video_url: formData.video_url,
                        description: formData.description,
                        owner_id: payloadOwnerId,
                        // If user changes Public toggle on their own exercise, it updates.
                        // Note: If they make it public, owner_id becomes null (per payloadOwnerId logic above)
                        // and they lose "ownership" effectively, or logic needs to handle that. 
                        // For now, simple update is fine.
                    })
                    .eq("id", initialData.id);

                if (error) throw error;
                toast.success("Exercício atualizado com sucesso!");
            } else {
                // Create new (or Clone if isCloningPublic)
                // If isCloningPublic is true, we are creating a copy for the user
                const { error } = await supabase.from("exercises").insert({
                    title: formData.title,
                    muscle_group: formData.muscle_group,
                    video_url: formData.video_url,
                    description: formData.description,
                    owner_id: payloadOwnerId || userId, // Ensure we assign to user if not explicitly public
                });

                if (error) throw error;
                toast.success(isCloningPublic ? "Cópia do exercício criada em seus exercícios!" : "Exercício criado com sucesso!");
            }

            onSave();
            onClose();
        } catch (error: any) {
            console.error("Error saving exercise:", error);
            toast.error(`Erro ao salvar: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{initialData ? "Editar Exercício" : "Novo Exercício"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-4">

                    {/* Public Toggle */}
                    <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
                        <div className="space-y-0.5">
                            <Label htmlFor="public-mode" className="text-base">Exercício Público</Label>
                            <p className="text-xs text-muted-foreground">
                                Se ativado, este exercício será visível para todos os usuários.
                            </p>
                        </div>
                        <Switch
                            id="public-mode"
                            checked={formData.isPublic}
                            onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="title">Título</Label>
                        <Input
                            id="title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Ex: Agachamento Livre"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="muscle_group">Objetivo Terapêutico</Label>
                        <Select
                            value={formData.muscle_group}
                            onValueChange={(value) => setFormData({ ...formData, muscle_group: value })}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o objetivo..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Reabilitação & Fortalecimento</SelectLabel>
                                    <SelectItem value="Membros Inferiores">Membros Inferiores</SelectItem>
                                    <SelectItem value="Membros Superiores">Membros Superiores</SelectItem>
                                    <SelectItem value="Core / Tronco">Core / Tronco</SelectItem>
                                    <SelectItem value="Costas">Costas</SelectItem>
                                    <SelectItem value="Peito">Peito</SelectItem>
                                    <SelectItem value="Ombros">Ombros</SelectItem>
                                    <SelectItem value="Braços">Braços</SelectItem>
                                </SelectGroup>

                                <SelectGroup>
                                    <SelectLabel>Mobilidade & Flexibilidade</SelectLabel>
                                    <SelectItem value="Alongamento / Flexibilidade">Alongamento / Flexibilidade</SelectItem>
                                    <SelectItem value="Mobilidade Articular">Mobilidade Articular</SelectItem>
                                    <SelectItem value="Liberação Miofascial">Liberação Miofascial</SelectItem>
                                </SelectGroup>

                                <SelectGroup>
                                    <SelectLabel>Condicionamento & Outros</SelectLabel>
                                    <SelectItem value="Cardio / Aeróbico">Cardio / Aeróbico</SelectItem>
                                    <SelectItem value="Equilíbrio / Propriocepção">Equilíbrio / Propriocepção</SelectItem>
                                    <SelectItem value="Outro">Outro</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="video_url">URL do Vídeo (YouTube/Vimeo)</Label>
                        <Input
                            id="video_url"
                            value={formData.video_url}
                            onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                            placeholder="https://..."
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Descrição / Instruções</Label>
                        <Textarea
                            id="description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Descreva como realizar o exercício..."
                            className="min-h-[100px]"
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Salvar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
