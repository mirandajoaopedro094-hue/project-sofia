export type Area = "academico" | "praxe" | "pessoal";
export type Priority = "baixa" | "normal" | "alta";

export type Subject = { id: string; name: string };

export type Task = {
  id: string;
  title: string;
  area: Area;
  subject_id: string | null;
  responsible: string | null;
  after_classes: boolean;
  scheduled_for: string | null;
  duration_min: number;
  priority: Priority;
  notes: string | null;
  done: boolean;
  done_at: string | null;
  created_at: string;
};

export type Assessment = {
  id: string;
  subject_id: string;
  title: string;
  starts_at: string;
  subject?: { name: string } | null;
};
