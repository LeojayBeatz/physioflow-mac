import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Loader2, User, FileText, Activity, Save, History, PlusCircle, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { ORTHOPEDIC_TESTS } from "@/constants/tests";

interface OrthopedicTest {
    name: string;
    result: "positive" | "negative";
    observation: string;
}

interface Evolution {
    id: string;
    session_date: string;
    description: string;
    pain_level: number | null;
    created_at: string;
}

interface Patient {
    id: string;
    full_name: string;
    phone: string | null;
    birth_date: string | null;
    gender: string | null;
    occupation: string | null;

    // Anamnese
    anamnesis_summary: string | null;
    history_illness: string | null;
    history_past: string | null;
    medications: string | null;
    pain_level: number | null;
    diagnosis: string | null;

    // Exame Físico
    physical_exam: string | null;
    orthopedic_tests: OrthopedicTest[] | null; // Changed from text to JSONB array
    diagnosis_clinical: string | null;

    user_id: string;
}

interface Exercise {
    id: string;
    title: string;
}

interface Prescription {
    id: string;
    patient_id: string;
    exercise_id: string;
    sets: string;
    reps: string;
    load: string;
    frequency: string;
    notes: string;
    start_date: string;
    end_date: string | null;
    created_at: string;
    exercises?: { title: string };
}

interface PatientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: () => void;
    initialData?: Patient | null;
    userId: string;
    defaultTab?: string;
}

export function PatientModal({ isOpen, onClose, onSave, initialData, userId, defaultTab }: PatientModalProps) {
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("personal");

    useEffect(() => {
        if (isOpen && defaultTab) {
            setActiveTab(defaultTab);
        } else if (isOpen && !defaultTab) {
            setActiveTab("personal");
        }
    }, [isOpen, defaultTab]);
    const [formData, setFormData] = useState({
        full_name: "",
        phone: "",
        birth_date: "",
        gender: "",
        occupation: "",
        anamnesis_summary: "",
        history_illness: "",
        history_past: "",
        medications: "",
        pain_level: [0],
        diagnosis: "",
        physical_exam: "",
        diagnosis_clinical: "",
    });

    // Orthopedic Tests State
    const [orthopedicTests, setOrthopedicTests] = useState<OrthopedicTest[]>([]);
    const [newTest, setNewTest] = useState<OrthopedicTest>({ name: "", result: "negative", observation: "" });

    // Prescription State
    const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
    const [exercises, setExercises] = useState<Exercise[]>([]);
    const [loadingPrescriptions, setLoadingPrescriptions] = useState(false);
    const [openExerciseCombobox, setOpenExerciseCombobox] = useState(false);
    const [editingPrescriptionId, setEditingPrescriptionId] = useState<string | null>(null);
    const [newPrescription, setNewPrescription] = useState({
        exercise_id: "",
        exercise_title: "",
        sets: "",
        reps: "",
        load: "",
        frequency: "",
        notes: "",
        start_date: new Date().toISOString().split('T')[0],
        end_date: ""
    });

    // Evolution State
    const [evolutions, setEvolutions] = useState<Evolution[]>([]);
    const [loadingEvo, setLoadingEvo] = useState(false);
    const [newEvolution, setNewEvolution] = useState({
        session_date: new Date().toISOString().split('T')[0],
        description: "",
        pain_level: [0]
    });
    const [savingEvo, setSavingEvo] = useState(false);
    const [evolutionEditingId, setEvolutionEditingId] = useState<string | null>(null);
    const [openCombobox, setOpenCombobox] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData({
                full_name: initialData.full_name || "",
                phone: initialData.phone || "",
                birth_date: initialData.birth_date || "",
                gender: initialData.gender || "",
                occupation: initialData.occupation || "",
                anamnesis_summary: initialData.anamnesis_summary || "",
                history_illness: initialData.history_illness || "",
                history_past: initialData.history_past || "",
                medications: initialData.medications || "",
                pain_level: [initialData.pain_level || 0],
                diagnosis: initialData.diagnosis || "",
                physical_exam: initialData.physical_exam || "",
                diagnosis_clinical: initialData.diagnosis_clinical || "",
            });
            // Handle JSONB parsing safely
            if (Array.isArray(initialData.orthopedic_tests)) {
                setOrthopedicTests(initialData.orthopedic_tests);
            } else {
                setOrthopedicTests([]);
            }
        } else {
            setFormData({
                full_name: "",
                phone: "",
                birth_date: "",
                gender: "",
                occupation: "",
                anamnesis_summary: "",
                history_illness: "",
                history_past: "",
                medications: "",
                pain_level: [0],
                diagnosis: "",
                physical_exam: "",
                diagnosis_clinical: "",
            });
            setOrthopedicTests([]);
        }

        // Reset tabs and evolutions when opening/changing patient
        if (isOpen) {
            setActiveTab("personal");
            if (initialData?.id) {
                fetchEvolutions(initialData.id);
            } else {
                setEvolutions([]);
            }
        }

    }, [initialData, isOpen]);

    const fetchEvolutions = async (patientId: string) => {
        setLoadingEvo(true);
        const { data, error } = await supabase
            .from("patient_evolutions")
            .select("*")
            .eq("patient_id", patientId)
            .order("session_date", { ascending: false })
            .order("created_at", { ascending: false });

        if (error) {
            console.error("Error fetching evolutions:", error);
        } else {
            setEvolutions(data || []);
        }
        setLoadingEvo(false);
    };

    const handleAddTest = () => {
        if (!newTest.name) return;
        setOrthopedicTests([...orthopedicTests, newTest]);
        setNewTest({ name: "", result: "negative", observation: "" });
    };

    const handleRemoveTest = (index: number) => {
        const updated = [...orthopedicTests];
        updated.splice(index, 1);
        setOrthopedicTests(updated);
    };

    const handleSaveEvolution = async () => {
        if (!initialData?.id || !newEvolution.description) return;
        setSavingEvo(true);

        try {
            if (evolutionEditingId) {
                // Update existing evolution
                const { error } = await supabase
                    .from("patient_evolutions")
                    .update({
                        session_date: newEvolution.session_date,
                        description: newEvolution.description,
                        pain_level: newEvolution.pain_level[0]
                    })
                    .eq("id", evolutionEditingId);

                if (error) throw error;
                toast.success("Evolução atualizada!");
            } else {
                // Create new evolution
                const { error } = await supabase.from("patient_evolutions").insert({
                    patient_id: initialData.id,
                    session_date: newEvolution.session_date,
                    description: newEvolution.description,
                    pain_level: newEvolution.pain_level[0]
                });

                if (error) throw error;
                toast.success("Evolução registrada!");
            }

            // Reset form
            setNewEvolution({
                session_date: new Date().toISOString().split('T')[0],
                description: "",
                pain_level: [0]
            });
            setEvolutionEditingId(null);
            fetchEvolutions(initialData.id);

        } catch (error: any) {
            console.error("Error saving evolution:", error);
            toast.error("Erro ao salvar evolução.");
        } finally {
            setSavingEvo(false);
        }
    };

    const handleEditEvolution = (evo: Evolution) => {
        setNewEvolution({
            session_date: evo.session_date,
            description: evo.description,
            pain_level: [evo.pain_level || 0]
        });
        setEvolutionEditingId(evo.id);
    };

    const handleDeleteEvolution = async (id: string) => {
        if (!window.confirm("Tem certeza que deseja excluir esta evolução?")) return;

        try {
            const { error } = await supabase.from("patient_evolutions").delete().eq("id", id);
            if (error) throw error;
            toast.success("Evolução excluída.");
            fetchEvolutions(initialData!.id);

            // If we were editing the deleted one, reset form
            if (evolutionEditingId === id) {
                setNewEvolution({
                    session_date: new Date().toISOString().split('T')[0],
                    description: "",
                    pain_level: [0]
                });
                setEvolutionEditingId(null);
            }

        } catch (error) {
            console.error("Error deleting evolution:", error);
            toast.error("Erro ao excluir evolução.");
        }
    };

    const fetchAvailableExercises = async () => {
        const { data, error } = await supabase.from("exercises").select("id, title").order("title");
        if (!error && data) setExercises(data);
    };

    const fetchPrescriptions = async (patientId: string) => {
        setLoadingPrescriptions(true);
        const { data, error } = await supabase
            .from("prescriptions")
            .select("*, exercises(title)")
            .eq("patient_id", patientId)
            .order("created_at", { ascending: false });

        if (error) console.error("Error fetching prescriptions:", error);
        else setPrescriptions(data || []);
        setLoadingPrescriptions(false);
    };

    useEffect(() => {
        fetchAvailableExercises();
    }, []);

    useEffect(() => {
        if (initialData?.id && activeTab === "prescription") {
            fetchPrescriptions(initialData.id);
        }
    }, [initialData, activeTab]);

    const handleSavePrescription = async () => {
        if (!initialData?.id || !newPrescription.exercise_id) return;

        try {
            const payload = {
                patient_id: initialData.id,
                exercise_id: newPrescription.exercise_id,
                sets: newPrescription.sets,
                reps: newPrescription.reps,
                load: newPrescription.load,
                frequency: newPrescription.frequency,
                notes: newPrescription.notes,
                start_date: newPrescription.start_date,
                end_date: newPrescription.end_date || null
            };

            if (editingPrescriptionId) {
                const { error } = await supabase
                    .from("prescriptions")
                    .update({
                        sets: newPrescription.sets,
                        reps: newPrescription.reps,
                        load: newPrescription.load,
                        frequency: newPrescription.frequency,
                        notes: newPrescription.notes,
                        start_date: newPrescription.start_date,
                        end_date: newPrescription.end_date || null
                    }) // Exercise ID not updated on edit typically to avoid confusion, but payload has it. Let's keep consistent with user req: Lock exercise select.
                    .eq("id", editingPrescriptionId);

                if (error) throw error;
                toast.success("Protocolo atualizado!");
            } else {
                const { error } = await supabase.from("prescriptions").insert(payload);
                if (error) throw error;
                toast.success("Exercício prescrito!");
            }

            resetPrescriptionForm();
            fetchPrescriptions(initialData.id);
        } catch (error) {
            console.error("Error saving prescription:", error);
            toast.error("Erro ao salvar prescrição.");
        }
    };

    const resetPrescriptionForm = () => {
        setNewPrescription({
            exercise_id: "",
            exercise_title: "",
            sets: "",
            reps: "",
            load: "",
            frequency: "",
            notes: "",
            start_date: new Date().toISOString().split('T')[0],
            end_date: ""
        });
        setEditingPrescriptionId(null);
    };

    const handleEditPrescription = (p: Prescription) => {
        setNewPrescription({
            exercise_id: p.exercise_id,
            exercise_title: p.exercises?.title || "",
            sets: p.sets,
            reps: p.reps,
            load: p.load,
            frequency: p.frequency,
            notes: p.notes || "",
            start_date: p.start_date,
            end_date: p.end_date || ""
        });
        setEditingPrescriptionId(p.id);
    };

    const handleDeletePrescription = async (id: string) => {
        if (!window.confirm("Remover exercício do protocolo?")) return;
        if (!initialData?.id) return;

        try {
            const { error } = await supabase.from("prescriptions").delete().eq("id", id);
            if (error) throw error;
            toast.success("Prescrição removida.");
            fetchPrescriptions(initialData.id);

            if (editingPrescriptionId === id) {
                resetPrescriptionForm();
            }
        } catch (error) {
            console.error("Error deleting:", error);
            toast.error("Erro ao remover.");
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                ...formData,
                pain_level: formData.pain_level[0],
                orthopedic_tests: orthopedicTests, // Save JSON array
                user_id: userId,
            };

            if (initialData) {
                // Update
                const { error } = await supabase
                    .from("patients")
                    .update(payload)
                    .eq("id", initialData.id);

                if (error) throw error;
                toast.success("Prontuário atualizado com sucesso!");
            } else {
                // Create
                const { error } = await supabase.from("patients").insert(payload);

                if (error) throw error;
                toast.success("Paciente cadastrado com sucesso!");
            }

            onSave();
            onClose();
        } catch (error: any) {
            console.error("Error saving patient:", error);
            toast.error(`Erro ao salvar: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[900px] h-[90vh] flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 py-4 border-b">
                    <DialogTitle className="flex items-center gap-2">
                        {initialData ? <User className="w-5 h-5 text-primary" /> : <User className="w-5 h-5 text-primary" />}
                        {initialData ? "Editar Prontuário" : "Novo Paciente"}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto px-6 py-4">
                    <form id="patient-form" onSubmit={handleSubmit} className="h-full">
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full space-y-4">
                            <TabsList className="bg-transparent flex w-full overflow-x-auto justify-start whitespace-nowrap gap-2 pb-4 h-auto snap-x [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-muted-foreground/30 [&::-webkit-scrollbar-thumb]:rounded-full">
                                <TabsTrigger value="personal" className="flex-shrink-0 snap-start data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent rounded-full px-4">Dados Pessoais</TabsTrigger>
                                <TabsTrigger value="anamnesis" className="flex-shrink-0 snap-start data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent rounded-full px-4">Anamnese</TabsTrigger>
                                <TabsTrigger value="physical" className="flex-shrink-0 snap-start data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent rounded-full px-4">Exame Físico</TabsTrigger>
                                <TabsTrigger value="evolution" disabled={!initialData} className="flex-shrink-0 snap-start data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent rounded-full px-4">Evolução</TabsTrigger>
                                <TabsTrigger value="prescription" disabled={!initialData} className="flex-shrink-0 snap-start data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary border border-transparent rounded-full px-4">Prescrição</TabsTrigger>
                            </TabsList>

                            {/* TAB 1: DADOS PESSOAIS */}
                            <TabsContent value="personal" className="space-y-4 pt-2">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="full_name">Nome Completo *</Label>
                                        <Input
                                            id="full_name"
                                            value={formData.full_name}
                                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                            placeholder="Nome do paciente"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Telefone / WhatsApp</Label>
                                        <Input
                                            id="phone"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            placeholder="(00) 00000-0000"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="birth_date">Data de Nascimento</Label>
                                        <Input
                                            id="birth_date"
                                            type="date"
                                            value={formData.birth_date}
                                            onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="occupation">Profissão / Ocupação</Label>
                                        <Input
                                            id="occupation"
                                            value={formData.occupation}
                                            onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                                            placeholder="Ex: Desenvolvedor, Atleta..."
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="gender">Gênero</Label>
                                        <Select
                                            value={formData.gender}
                                            onValueChange={(value) => setFormData({ ...formData, gender: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Masculino">Masculino</SelectItem>
                                                <SelectItem value="Feminino">Feminino</SelectItem>
                                                <SelectItem value="Outro">Outro</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </TabsContent>


                            {/* TAB 2: ANAMNESE */}
                            <TabsContent value="anamnesis" className="space-y-4 pt-2">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="anamnesis_summary" className="font-semibold text-primary">Queixa Principal (QP)</Label>
                                        <Textarea
                                            id="anamnesis_summary"
                                            value={formData.anamnesis_summary}
                                            onChange={(e) => setFormData({ ...formData, anamnesis_summary: e.target.value })}
                                            placeholder="O que trouxe o paciente até aqui?"
                                            className="min-h-[60px]"
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="history_illness">H.D.A (História da Doença Atual)</Label>
                                            <Textarea
                                                id="history_illness"
                                                value={formData.history_illness}
                                                onChange={(e) => setFormData({ ...formData, history_illness: e.target.value })}
                                                placeholder="Início, evolução, sintomas..."
                                                className="min-h-[100px]"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="history_past">H.P.P (História Patológica Pregressa)</Label>
                                            <Textarea
                                                id="history_past"
                                                value={formData.history_past}
                                                onChange={(e) => setFormData({ ...formData, history_past: e.target.value })}
                                                placeholder="Cirurgias, comorbidades, traumas..."
                                                className="min-h-[100px]"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="medications">Medicamentos em Uso</Label>
                                        <Input
                                            id="medications"
                                            value={formData.medications}
                                            onChange={(e) => setFormData({ ...formData, medications: e.target.value })}
                                            placeholder="Listar medicamentos..."
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="diagnosis">Diagnóstico Médico</Label>
                                        <Input
                                            id="diagnosis"
                                            value={formData.diagnosis}
                                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                                            placeholder="Se houver..."
                                        />
                                    </div>

                                    <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
                                        <div className="flex justify-between items-center">
                                            <Label className="font-semibold">Escala Visual Analógica (EVA) - Dor</Label>
                                            <span className={`text-2xl font-bold ${formData.pain_level[0] > 7 ? 'text-destructive' : formData.pain_level[0] > 3 ? 'text-yellow-500' : 'text-green-500'}`}>
                                                {formData.pain_level[0]}
                                            </span>
                                        </div>
                                        <Slider
                                            value={formData.pain_level}
                                            min={0}
                                            max={10}
                                            step={1}
                                            onValueChange={(value) => setFormData({ ...formData, pain_level: value })}
                                            className="py-2"
                                        />
                                        <div className="flex justify-between text-xs text-muted-foreground px-1">
                                            <span>Sem Dor</span>
                                            <span>Dor Moderada</span>
                                            <span>Pior Dor Possível</span>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            {/* TAB 3: EXAME FÍSICO */}
                            <TabsContent value="physical" className="space-y-4 pt-2">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="physical_exam">Exame Físico Geral</Label>
                                        <Textarea
                                            id="physical_exam"
                                            value={formData.physical_exam}
                                            onChange={(e) => setFormData({ ...formData, physical_exam: e.target.value })}
                                            placeholder="Inspeção visual, palpação, edema, postura..."
                                            className="min-h-[100px]"
                                        />
                                    </div>

                                    {/* Dynamic Orthopedic Tests List */}
                                    <div className="space-y-3 border rounded-md p-4 bg-muted/10">
                                        <Label className="font-semibold text-primary flex items-center gap-2">
                                            <Activity className="w-4 h-4" />
                                            Testes Ortopédicos / Funcionais
                                        </Label>

                                        <div className="flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-2 md:items-end">
                                            <div className="w-full md:col-span-4 space-y-1">
                                                <Label className="text-xs text-muted-foreground">Nome do Teste</Label>
                                                <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                                    <PopoverTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            aria-expanded={openCombobox}
                                                            className="w-full justify-between font-normal"
                                                        >
                                                            {newTest.name || "Selecione ou digite..."}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-[300px] p-0">
                                                        <Command>
                                                            <CommandInput placeholder="Buscar teste..." />
                                                            <CommandList>
                                                                <CommandEmpty>
                                                                    <div className="p-2 text-sm text-center cursor-pointer hover:bg-muted" onClick={() => {
                                                                        // This handles custom inputs roughly, but the best way with shadcn command is sometimes tricky for "create new"
                                                                        // Ideally, CommandInput captures value. simplified here:
                                                                    }}>
                                                                        Teste não encontrado.
                                                                    </div>
                                                                </CommandEmpty>
                                                                <CommandGroup>
                                                                    {ORTHOPEDIC_TESTS.map((testName) => (
                                                                        <CommandItem
                                                                            key={testName}
                                                                            value={testName}
                                                                            onSelect={(currentValue) => {
                                                                                setNewTest({ ...newTest, name: currentValue });
                                                                                setOpenCombobox(false);
                                                                            }}
                                                                        >
                                                                            <Check
                                                                                className={cn(
                                                                                    "mr-2 h-4 w-4",
                                                                                    newTest.name === testName ? "opacity-100" : "opacity-0"
                                                                                )}
                                                                            />
                                                                            {testName}
                                                                        </CommandItem>
                                                                    ))}
                                                                </CommandGroup>
                                                            </CommandList>
                                                        </Command>
                                                        {/* Simple footer to add manual text if not in list.
                                                                Since Command component filters, typing a new name might hide standard items.
                                                                A simple improvement: Allow typing in the input above.
                                                            */}
                                                        <div className="p-2 border-t">
                                                            <Input
                                                                placeholder="Ou digite outro nome..."
                                                                className="h-8 text-xs"
                                                                value={newTest.name}
                                                                onChange={(e) => setNewTest({ ...newTest, name: e.target.value })}
                                                            />
                                                        </div>
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                            <div className="w-full md:col-span-5 space-y-1">
                                                <Label className="text-xs text-muted-foreground">Obs / Descrição</Label>
                                                <Input
                                                    placeholder="Detalhes..."
                                                    value={newTest.observation}
                                                    onChange={(e) => setNewTest({ ...newTest, observation: e.target.value })}
                                                />
                                            </div>
                                            <div className="w-full md:col-span-3 space-y-1">
                                                <Label className="text-xs text-muted-foreground">Resultado</Label>
                                                <div className="flex gap-2 items-center">
                                                    <Select
                                                        value={newTest.result}
                                                        onValueChange={(val: "positive" | "negative") => setNewTest({ ...newTest, result: val })}
                                                    >
                                                        <SelectTrigger className="flex-1">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="negative">Negativo (-)</SelectItem>
                                                            <SelectItem value="positive">Positivo (+)</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <Button type="button" size="icon" onClick={handleAddTest} variant="secondary">
                                                        <PlusCircle className="w-4 h-4 text-primary" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        {/* List of added tests */}
                                        <div className="space-y-2 mt-4 max-h-[200px] overflow-y-auto pr-2">
                                            {orthopedicTests.length === 0 && (
                                                <p className="text-sm text-muted-foreground italic text-center py-2">Nenhum teste registrado.</p>
                                            )}
                                            {orthopedicTests.map((test, index) => (
                                                <div key={index} className="flex items-center justify-between bg-card border p-2 rounded-md shadow-sm">
                                                    <div className="flex items-center gap-3 overflow-hidden">
                                                        <Badge variant={test.result === "positive" ? "destructive" : "secondary"} className="shrink-0 w-24 justify-center">
                                                            {test.result === "positive" ? "POSITIVO" : "NEGATIVO"}
                                                        </Badge>
                                                        <div className="flex flex-col overflow-hidden">
                                                            <span className="font-semibold text-sm truncate">{test.name}</span>
                                                            {test.observation && <span className="text-xs text-muted-foreground truncate">{test.observation}</span>}
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                                        onClick={() => handleRemoveTest(index)}
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>


                                    <div className="space-y-2">
                                        <Label htmlFor="diagnosis_clinical" className="flex items-center gap-2 font-bold">
                                            <FileText className="w-4 h-4" />
                                            Diagnóstico Cinético-Funcional
                                        </Label>
                                        <Textarea
                                            id="diagnosis_clinical"
                                            value={formData.diagnosis_clinical}
                                            onChange={(e) => setFormData({ ...formData, diagnosis_clinical: e.target.value })}
                                            placeholder="Conclusão fisioterapêutica..."
                                            className="min-h-[80px]"
                                        />
                                    </div>
                                </div>
                            </TabsContent>

                            {/* TAB 4: EVOLUÇÃO */}
                            <TabsContent value="evolution" className="h-[calc(100%-48px)]">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full pt-2">
                                    {/* Left: New Evolution Form */}
                                    <div className="flex flex-col gap-4 border-r pr-4 h-full">
                                        <h3 className="font-semibold flex items-center gap-2 text-primary">
                                            <PlusCircle className="w-4 h-4" />
                                            {evolutionEditingId ? "Editar Evolução" : "Nova Evolução"}
                                        </h3>
                                        <div className="space-y-4 flex-1">
                                            <div className="space-y-2">
                                                <Label>Data da Sessão</Label>
                                                <Input
                                                    type="date"
                                                    value={newEvolution.session_date}
                                                    onChange={(e) => setNewEvolution({ ...newEvolution, session_date: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Descrição da Evolução</Label>
                                                <Textarea
                                                    className="min-h-[200px] resize-none"
                                                    placeholder="Descreva o progresso, condutas realizadas e feedback do paciente..."
                                                    value={newEvolution.description}
                                                    onChange={(e) => setNewEvolution({ ...newEvolution, description: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <Label>EVA (Dor) Hoje</Label>
                                                    <span className="font-bold text-primary">{newEvolution.pain_level[0]}</span>
                                                </div>
                                                <Slider
                                                    value={newEvolution.pain_level}
                                                    min={0} max={10} step={1}
                                                    onValueChange={(val) => setNewEvolution({ ...newEvolution, pain_level: val })}
                                                />
                                            </div>
                                        </div>
                                        <Button
                                            type="button"
                                            className="w-full mt-auto"
                                            onClick={handleSaveEvolution}
                                            disabled={savingEvo || !newEvolution.description}
                                        >
                                            {savingEvo ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                                            {evolutionEditingId ? "Atualizar Evolução" : "Salvar Evolução"}
                                        </Button>
                                        {evolutionEditingId && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setNewEvolution({
                                                        session_date: new Date().toISOString().split('T')[0],
                                                        description: "",
                                                        pain_level: [0]
                                                    });
                                                    setEvolutionEditingId(null);
                                                }}
                                            >
                                                Cancelar Edição
                                            </Button>
                                        )}
                                    </div>

                                    {/* Right: History List */}
                                    <div className="flex flex-col gap-4 h-full overflow-hidden">
                                        <h3 className="font-semibold flex items-center gap-2 text-primary">
                                            <History className="w-4 h-4" />
                                            Histórico de Evoluções
                                        </h3>
                                        {loadingEvo ? (
                                            <div className="flex items-center justify-center h-40">
                                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                                            </div>
                                        ) : evolutions.length === 0 ? (
                                            <div className="flex flex-col items-center justify-center p-8 border border-dashed rounded-lg opacity-60 h-full">
                                                <History className="w-10 h-10 mb-2" />
                                                <p>Nenhuma evolução registrada.</p>
                                            </div>
                                        ) : (
                                            <ScrollArea className="h-full pr-4">
                                                <div className="space-y-4">
                                                    {evolutions.map((evo) => (
                                                        <div key={evo.id} className="border rounded-md p-4 bg-muted/10 space-y-2">
                                                            <div className="flex items-center justify-between border-b pb-2 mb-2">
                                                                <span className="font-semibold flex items-center gap-2">
                                                                    <div className="w-2 h-2 rounded-full bg-primary" />
                                                                    {new Date(evo.session_date).toLocaleDateString('pt-BR')}
                                                                </span>
                                                                {evo.pain_level !== null && (
                                                                    <Badge variant="outline">EVA: {evo.pain_level}</Badge>
                                                                )}
                                                            </div>
                                                            <p className="text-sm whitespace-pre-wrap leading-relaxed text-muted-foreground">
                                                                {evo.description}
                                                            </p>
                                                            <div className="text-[10px] text-right text-muted-foreground opacity-70 pt-2">
                                                                Registrado em: {new Date(evo.created_at).toLocaleString('pt-BR')}
                                                            </div>
                                                            <div className="flex justify-end gap-2 pt-2 border-t mt-2">
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-6 text-xs"
                                                                    onClick={() => handleEditEvolution(evo)}
                                                                >
                                                                    <Pencil className="w-3 h-3 mr-1" /> Editar
                                                                </Button>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-6 text-xs text-destructive hover:text-destructive"
                                                                    onClick={() => handleDeleteEvolution(evo.id)}
                                                                >
                                                                    <Trash2 className="w-3 h-3 mr-1" /> Excluir
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </ScrollArea>
                                        )}
                                    </div>
                                </div>
                            </TabsContent>

                            {/* TAB 5: PRESCRIÇÃO */}
                            <TabsContent value="prescription" className="space-y-4 pt-2 h-[calc(100%-48px)] flex flex-col">
                                <div className="border rounded-md p-4 bg-muted/10 space-y-4">
                                    <div className="flex items-center gap-2 font-semibold text-primary">
                                        <PlusCircle className="w-5 h-5" />
                                        <h3>{editingPrescriptionId ? "Editar Protocolo" : "Adicionar Exercício ao Protocolo"}</h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2 md:col-span-2">
                                            <Label>Exercício</Label>
                                            <Popover open={openExerciseCombobox} onOpenChange={setOpenExerciseCombobox}>
                                                <PopoverTrigger asChild>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        role="combobox"
                                                        aria-expanded={openExerciseCombobox}
                                                        className="w-full justify-between font-normal"
                                                        disabled={!!editingPrescriptionId}
                                                    >
                                                        {newPrescription.exercise_title || "Selecione um exercício..."}
                                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-[400px] p-0">
                                                    <Command>
                                                        <CommandInput placeholder="Buscar exercício..." />
                                                        <CommandList>
                                                            <CommandEmpty>Exercício não encontrado.</CommandEmpty>
                                                            <CommandGroup>
                                                                {exercises.map((exercise) => (
                                                                    <CommandItem
                                                                        key={exercise.id}
                                                                        value={exercise.title}
                                                                        onSelect={() => {
                                                                            setNewPrescription({ ...newPrescription, exercise_id: exercise.id, exercise_title: exercise.title });
                                                                            setOpenExerciseCombobox(false);
                                                                        }}
                                                                    >
                                                                        <Check
                                                                            className={cn(
                                                                                "mr-2 h-4 w-4",
                                                                                newPrescription.exercise_id === exercise.id ? "opacity-100" : "opacity-0"
                                                                            )}
                                                                        />
                                                                        {exercise.title}
                                                                    </CommandItem>
                                                                ))}
                                                            </CommandGroup>
                                                        </CommandList>
                                                    </Command>
                                                </PopoverContent>
                                            </Popover>
                                        </div>

                                        <div className="grid grid-cols-4 gap-2 md:col-span-2">
                                            <div className="space-y-1">
                                                <Label className="text-xs">Séries</Label>
                                                <Input
                                                    placeholder="3"
                                                    value={newPrescription.sets}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, sets: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Reps</Label>
                                                <Input
                                                    placeholder="12"
                                                    value={newPrescription.reps}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, reps: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Carga</Label>
                                                <Input
                                                    placeholder="5kg"
                                                    value={newPrescription.load}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, load: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-xs">Freq.</Label>
                                                <Input
                                                    placeholder="2x dia"
                                                    value={newPrescription.frequency}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, frequency: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 md:col-span-2">
                                            <div className="space-y-2">
                                                <Label>Data Início</Label>
                                                <Input
                                                    type="date"
                                                    value={newPrescription.start_date}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, start_date: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label>Data Fim (Opcional)</Label>
                                                <Input
                                                    type="date"
                                                    value={newPrescription.end_date}
                                                    onChange={(e) => setNewPrescription({ ...newPrescription, end_date: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="md:col-span-2 space-y-1">
                                            <Label className="text-xs">Observações</Label>
                                            <Input
                                                placeholder="Cuidado com a postura..."
                                                value={newPrescription.notes}
                                                onChange={(e) => setNewPrescription({ ...newPrescription, notes: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            onClick={handleSavePrescription}
                                            className="w-full"
                                            disabled={!newPrescription.exercise_id}
                                        >
                                            {editingPrescriptionId ? <Save className="mr-2 h-4 w-4" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                                            {editingPrescriptionId ? "Atualizar Protocolo" : "Adicionar ao Protocolo"}
                                        </Button>
                                        {editingPrescriptionId && (
                                            <Button type="button" variant="outline" onClick={resetPrescriptionForm}>
                                                Cancelar
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <Separator className="my-2" />

                                <div className="flex-1 overflow-hidden flex flex-col">
                                    <h3 className="font-semibold text-primary mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4" />
                                        Protocolo Atual
                                    </h3>

                                    {loadingPrescriptions ? (
                                        <div className="flex justify-center py-8">
                                            <Loader2 className="animate-spin w-6 h-6 text-primary" />
                                        </div>
                                    ) : prescriptions.length === 0 ? (
                                        <div className="text-center py-8 text-muted-foreground opacity-60 border border-dashed rounded-md">
                                            <p>Nenhum exercício prescrito.</p>
                                        </div>
                                    ) : (
                                        <ScrollArea className="flex-1 pr-2">
                                            <div className="grid grid-cols-1 gap-3 pb-2">
                                                {prescriptions.map((p) => (
                                                    <div key={p.id} className="border rounded-md p-3 bg-card shadow-sm flex justify-between items-start group hover:border-primary/50 transition-colors">
                                                        <div>
                                                            <div className="font-bold text-base">{p.exercises?.title}</div>
                                                            <div className="flex flex-wrap gap-2 mt-1 text-sm text-muted-foreground">
                                                                {p.sets && <Badge variant="outline">{p.sets} séries</Badge>}
                                                                {p.reps && <Badge variant="outline">{p.reps} reps</Badge>}
                                                                {p.load && <Badge variant="outline">{p.load}</Badge>}
                                                                {p.frequency && <Badge variant="secondary" className="text-xs">{p.frequency}</Badge>}
                                                            </div>
                                                            <div className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                                                                <span className="font-medium">Vigência:</span>
                                                                {new Date(p.start_date).toLocaleDateString('pt-BR')} - {p.end_date ? new Date(p.end_date).toLocaleDateString('pt-BR') : "Indeterminado"}
                                                            </div>
                                                            {p.notes && <div className="text-xs text-muted-foreground mt-2 italic">Obs: {p.notes}</div>}
                                                        </div>
                                                        <div className="flex gap-1 items-start">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-primary hover:bg-primary/10"
                                                                onClick={() => handleEditPrescription(p)}
                                                            >
                                                                <Pencil className="w-4 h-4" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="text-destructive hover:bg-destructive/10 h-8 w-8"
                                                                onClick={() => handleDeletePrescription(p.id)}
                                                            >
                                                                <Trash2 className="w-4 h-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </ScrollArea>
                                    )}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </form>
                </div>

                <DialogFooter className="px-6 py-4 border-t bg-muted/10">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="submit" form="patient-form" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <Save className="w-4 h-4 mr-2" />
                        Salvar Prontuário
                    </Button>
                </DialogFooter>
            </DialogContent >
        </Dialog >
    );
}

