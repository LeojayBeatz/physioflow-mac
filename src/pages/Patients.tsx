import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Search, Heart, User, Plus, Phone, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PatientModal } from "@/components/PatientModal";
import { useAuth } from '@/contexts/AuthContext';

interface Patient {
    id: string;
    full_name: string;
    phone: string | null;
    birth_date: string | null;
    gender: string | null;
    anamnesis_summary: string | null;
    diagnosis: string | null;
    occupation: string | null;
    history_illness: string | null;
    history_past: string | null;
    medications: string | null;
    pain_level: number | null;
    physical_exam: string | null;
    special_tests: string | null;
    diagnosis_clinical: string | null;
    orthopedic_tests: any[] | null;
    user_id: string;
}

export default function Patients() {
    const navigate = useNavigate();
    const location = useLocation();

    // Parse query params from location.search (HashRouter compatible)
    const searchParams = new URLSearchParams(location.search);
    const openId = searchParams.get("openId");
    const tabParam = searchParams.get("tab");

    const { user } = useAuth();
    const [patients, setPatients] = useState<Patient[]>([]);
    const [filteredPatients, setFilteredPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [defaultTab, setDefaultTab] = useState<string | undefined>(undefined);

    const fetchPatients = async () => {
        try {
            setLoading(true);
            if (!user) return; // Authentication handled by PrivateRoute

            const { data, error } = await supabase
                .from("patients")
                .select("*")
                .eq("user_id", user.id)
                .order("created_at", { ascending: false });

            if (error) throw error;

            setPatients(data || []);
            setFilteredPatients(data || []);
        } catch (error) {
            console.error("Error loading patients:", error);
            toast.error("Erro ao carregar pacientes");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user) {
            fetchPatients();
        }
    }, [user]);

    // Handle Deep Linking
    useEffect(() => {
        if (patients.length > 0 && openId) {
            const patientToOpen = patients.find(p => p.id === openId);
            if (patientToOpen) {
                setSelectedPatient(patientToOpen);
                setDefaultTab(tabParam || undefined);
                setIsModalOpen(true);

                // Clear URL params after opening to prevent reopening on refresh
                const newUrl = location.pathname; // Just the path, no search
                // using navigate to replace
                navigate(newUrl, { replace: true });
            }
        }
    }, [patients, openId, tabParam, navigate, location.pathname]);

    useEffect(() => {
        const lowerQuery = searchQuery.toLowerCase();
        const filtered = patients.filter((patient) =>
            patient.full_name?.toLowerCase().includes(lowerQuery) ||
            patient.phone?.toLowerCase().includes(lowerQuery)
        );
        setFilteredPatients(filtered);
    }, [searchQuery, patients]);

    const handleCreate = () => {
        setSelectedPatient(null);
        setDefaultTab("personal");
        setIsModalOpen(true);
    };

    const handleEdit = (patient: Patient) => {
        setSelectedPatient(patient);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!window.confirm("Ten certeza que deseja excluir este paciente? Todos os dados serão perdidos.")) return;

        try {
            const { error } = await supabase.from("patients").delete().eq("id", id);
            if (error) throw error;
            toast.success("Paciente excluído com sucesso");
            fetchPatients();
        } catch (error) {
            console.error("Error deleting patient:", error);
            toast.error("Erro ao excluir paciente");
        }
    };

    const calculateAge = (birthDate: string | null) => {
        if (!birthDate) return "N/A";
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return `${age} anos`;
    };

    if (loading && patients.length === 0) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground">Pacientes</h1>
                        <p className="text-muted-foreground mt-1 text-sm md:text-base">
                            Gerencie prontuários e anamneses
                        </p>
                    </div>
                    <Button onClick={handleCreate} className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs md:text-sm">
                        <Plus className="w-4 h-4 mr-2" />
                        Novo
                    </Button>
                </div>

                <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar por nome ou telefone..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {patients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredPatients.map((patient) => (
                        <Card key={patient.id} className="border border-border shadow-sm hover:shadow-md transition-all">
                            <CardHeader className="flex flex-row items-center gap-4 pb-2 space-y-0">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                    {patient.full_name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <CardTitle className="text-lg truncate" title={patient.full_name}>
                                        {patient.full_name}
                                    </CardTitle>
                                    <CardDescription className="flex items-center gap-2 text-xs mt-1">
                                        <Badge variant="outline" className="font-normal">
                                            {calculateAge(patient.birth_date)}
                                        </Badge>
                                        {patient.gender && (
                                            <Badge variant="secondary" className="font-normal text-[10px]">
                                                {patient.gender}
                                            </Badge>
                                        )}
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3 text-sm text-muted-foreground">
                                    {patient.phone && (
                                        <div className="flex items-center gap-2">
                                            <Phone className="w-4 h-4 text-primary/70" />
                                            <span>{patient.phone}</span>
                                        </div>
                                    )}
                                    {patient.diagnosis && (
                                        <div className="flex items-start gap-2">
                                            <Heart className="w-4 h-4 text-primary/70 mt-0.5" />
                                            <span className="line-clamp-2" title={patient.diagnosis}>
                                                {patient.diagnosis}
                                            </span>
                                        </div>
                                    )}
                                    {!patient.phone && !patient.diagnosis && (
                                        <p className="italic text-xs opacity-70">Sem informações adicionais.</p>
                                    )}
                                </div>

                                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-border/50">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-muted-foreground hover:text-primary"
                                        onClick={() => handleEdit(patient)}
                                    >
                                        <Edit className="w-4 h-4 mr-1" /> Editar
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-destructive hover:bg-destructive/10"
                                        onClick={(e) => handleDelete(patient.id, e)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            ) : (
                <Card className="border border-border shadow-sm">
                    <CardContent className="py-12 text-center">
                        <User className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
                        <p className="text-muted-foreground">
                            Nenhum paciente cadastrado.
                        </p>
                        <Button variant="link" onClick={handleCreate} className="mt-2 text-primary">
                            Cadastrar o primeiro paciente
                        </Button>
                    </CardContent>
                </Card>
            )}

            <PatientModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={fetchPatients}
                initialData={selectedPatient}
                userId={user?.id || ""}
                defaultTab={defaultTab}
            />
        </div>
    );
}
