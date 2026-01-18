import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dumbbell, Edit } from "lucide-react";

interface Exercise {
    id: string;
    title: string;
    muscle_group: string | null;
    video_url: string | null;
    description: string | null;
    owner_id: string | null;
    isPublic: boolean;
}

interface ExerciseDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    exercise: Exercise | null;
    onEdit?: () => void;
}

export function ExerciseDetailModal({ isOpen, onClose, exercise, onEdit }: ExerciseDetailModalProps) {
    if (!exercise) return null;

    const getEmbedUrl = (url: string | null) => {
        if (!url) return null;

        // Simple YouTube ID extraction
        const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
        const match = url.match(youtubeRegex);

        if (match && match[1]) {
            return `https://www.youtube.com/embed/${match[1]}`;
        }

        // Future: Vimeo etc. For now, if not YT, return null or handle differently (link)
        return null;
    };

    const embedUrl = getEmbedUrl(exercise.video_url);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] bg-card">
                <DialogHeader>
                    <div className="flex items-center justify-between pr-4">
                        <DialogTitle className="text-xl font-bold flex items-center gap-2">
                            <Dumbbell className="w-5 h-5 text-primary" />
                            {exercise.title}
                        </DialogTitle>
                        {exercise.muscle_group && (
                            <Badge variant="secondary">{exercise.muscle_group}</Badge>
                        )}
                    </div>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {/* Video Player */}
                    {exercise.video_url && (
                        <div className="aspect-video w-full bg-black/5 rounded-md overflow-hidden border border-border">
                            {embedUrl ? (
                                <iframe
                                    width="100%"
                                    height="100%"
                                    src={embedUrl}
                                    title={exercise.title}
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                ></iframe>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground p-4">
                                    <p className="mb-2">Visualização indisponível para este link.</p>
                                    <a href={exercise.video_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                        Abrir vídeo no navegador
                                    </a>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Description */}
                    <div className="bg-muted/30 p-4 rounded-md">
                        <h4 className="text-sm font-semibold mb-1 text-foreground">Instruções:</h4>
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                            {exercise.description || "Sem descrição disponível."}
                        </p>
                    </div>

                    {/* Metadata Footer */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                        <span>{exercise.isPublic ? "Exercício Público" : "Seu Exercício Personalizado"}</span>
                    </div>
                </div>

                <DialogFooter className="sm:justify-between gap-2">
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Fechar
                    </Button>

                    {onEdit && (
                        <Button onClick={() => { onClose(); onEdit(); }} className="gap-2">
                            <Edit className="w-4 h-4" />
                            Editar
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
