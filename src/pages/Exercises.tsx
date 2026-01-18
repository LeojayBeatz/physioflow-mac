import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Dumbbell, Search, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { ExerciseModal } from "@/components/ExerciseModal";
import { ExerciseDetailModal } from "@/components/ExerciseDetailModal";

interface Exercise {
  id: string;
  title: string;
  muscle_group: string | null;
  video_url: string | null;
  description: string | null;
  owner_id: string | null;
  category?: string;
  isPublic: boolean;
}

export default function Exercises() {
  const { session } = useAuth();
  /* Removed unused state variables */

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Create/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  // Detail Modal State
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [detailExercise, setDetailExercise] = useState<Exercise | null>(null);

  const fetchExercises = async () => {
    try {
      setLoading(true);
      // PrivateRoute handles auth check
      if (!session?.user) return; // Safe check
      const user = session.user;

      const { data: exercisesData, error: exercisesError } = await supabase
        .from("exercises")
        .select("*")
        .or(`owner_id.is.null,owner_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (exercisesError) throw exercisesError;

      const formattedExercises = (exercisesData || []).map((ex) => ({
        ...ex,
        isPublic: ex.owner_id === null,
      }));

      setExercises(formattedExercises);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      toast.error("Erro ao carregar exercícios");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExercises();
  }, [session]);

  const handleSeedDatabase = async () => {
    if (!session?.user?.id) {
      toast.error("Usuário não autenticado.");
      return;
    }

    const confirmSeed = window.confirm("Isso irá adicionar 5 exercícios padrão ao banco de dados. Deseja continuar?");
    if (!confirmSeed) return;

    const therapistId = session.user.id;

    const sampleExercises = [
      {
        title: "Agachamento na Parede (Wall Sit)",
        muscle_group: "Membros Inferiores",
        description: "Encoste as costas na parede, desça até os joelhos formarem 90°, mantenha a coluna alinhada.",
        video_url: "",
        owner_id: therapistId
      },
      {
        title: "Rotação Externa de Ombro (Elástico)",
        muscle_group: "Ombros",
        description: "Cotovelo junto ao corpo em 90°, rode o braço para fora puxando a resistência, controle o retorno.",
        video_url: "",
        owner_id: therapistId
      },
      {
        title: "Prancha Abdominal",
        muscle_group: "Core / Tronco",
        description: "Apoie os antebraços e pontas dos pés, mantenha o corpo reto e abdômen contraído sem deixar o quadril cair.",
        video_url: "",
        owner_id: therapistId
      },
      {
        title: "Alongamento de Isquiotibiais",
        muscle_group: "Alongamento / Flexibilidade",
        description: "Sentado ou em pé, leve as mãos em direção aos pés mantendo os joelhos estendidos até sentir leve tensão atrás da coxa.",
        video_url: "",
        owner_id: therapistId
      },
      {
        title: "Treino em Base Unipodal",
        muscle_group: "Equilíbrio / Propriocepção",
        description: "Fique em um pé só em superfície estável, mantendo o equilíbrio por 30 segundos sem apoiar o outro pé.",
        video_url: "",
        owner_id: therapistId
      }
    ];

    try {
      setLoading(true);
      const { error } = await supabase.from("exercises").insert(sampleExercises);
      if (error) throw error;
      toast.success("Banco de dados populado com sucesso!");
      fetchExercises();
    } catch (error) {
      console.error("Error seeding database:", error);
      toast.error("Erro ao popular banco de dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedExercise(null);
    setIsModalOpen(true);
  };

  // Directly edit from list (optional shortcut)
  const handleEdit = (exercise: Exercise, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    setSelectedExercise(exercise);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm("Tem certeza que deseja excluir este exercício?")) return;

    try {
      const { error } = await supabase.from("exercises").delete().eq("id", id);
      if (error) throw error;

      toast.success("Exercício excluído com sucesso!");
      fetchExercises(); // Refresh list
    } catch (error) {
      console.error("Error deleting exercise:", error);
      toast.error("Erro ao excluir exercício.");
    }
  };

  const handleCardClick = (exercise: Exercise) => {
    setDetailExercise(exercise);
    setIsDetailOpen(true);
  };

  const switchToEdit = () => {
    setIsDetailOpen(false);
    if (detailExercise) {
      setSelectedExercise(detailExercise);
      setIsModalOpen(true);
    }
  };

  const filteredExercises = exercises.filter(ex =>
    ex.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ex.muscle_group && ex.muscle_group.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header & Actions */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">Exercícios</h1>
            <p className="text-muted-foreground mt-1 text-sm md:text-base">
              Gerencie seus exercícios
            </p>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <Button onClick={handleSeedDatabase} variant="outline" className="text-xs hidden md:flex">
              Popular (Demo)
            </Button>
            <Button onClick={handleCreate} className="w-full md:w-auto bg-primary text-primary-foreground hover:bg-primary/90 text-xs md:text-sm">
              <Plus className="w-4 h-4 mr-2" />
              Novo
            </Button>
          </div>
        </div>

        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar exercício por título ou grupo muscular..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9"
          />
        </div>
      </div>

      {/* Exercises Grid */}
      <div className="space-y-3">
        {filteredExercises.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((exercise) => (
              <Card
                key={exercise.id}
                className={`border border-border shadow-sm hover:shadow-md transition-all cursor-pointer group ${exercise.isPublic ? 'bg-muted/30' : 'bg-card'}`}
                onClick={() => handleCardClick(exercise)}
              >
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg font-bold leading-tight">{exercise.title}</CardTitle>
                      <CardDescription className="mt-1 flex flex-wrap gap-2">
                        {exercise.muscle_group && (
                          <Badge variant="secondary" className="text-xs">
                            {exercise.muscle_group}
                          </Badge>
                        )}
                        {exercise.isPublic && (
                          <Badge variant="outline" className="text-xs">Público</Badge>
                        )}
                      </CardDescription>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary z-10" onClick={(e) => handleEdit(exercise, e)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 z-10" onClick={(e) => handleDelete(exercise.id, e)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {exercise.description || "Sem descrição."}
                  </p>
                  {exercise.video_url && (
                    <div className="mt-3 flex items-center text-xs text-primary font-medium">
                      <Dumbbell className="w-3 h-3 mr-1" />
                      Possui Vídeo
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-muted/20 rounded-lg border border-dashed">
            <Dumbbell className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">Nenhum exercício encontrado.</p>
            {searchQuery && <p className="text-sm text-muted-foreground mt-1">Tente buscar por outro termo.</p>}
          </div>
        )}
      </div>

      {/* Modals */}
      <ExerciseModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={fetchExercises}
        initialData={selectedExercise}
        userId={session?.user?.id || ""}
      />

      <ExerciseDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        exercise={detailExercise}
        onEdit={switchToEdit}
      />

    </div>
  );
}
