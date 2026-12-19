"use client";

import { useState, useMemo } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTable, LoadingPanel } from "@/components/dashboard/ops-primitives";
import { Plus, Edit, Trash2, Save, X, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/services/api-client";
import { useMyStudentsQuery, useStudentsQuery } from "@/hooks/use-crm-query";
import type { StudentItem } from "@/types/crm";

type NormalizedStudent = StudentItem & {
  first_name: string;
  last_name: string;
  class_id?: string;
  family_id?: string;
  status?: string;
  grade?: string;
};

function normalizeStudentList(raw: any): NormalizedStudent[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((s: any) => ({
      id: s.id ?? String(Math.random()),
      fullName: s.fullName ?? s.full_name ?? `${s.first_name ?? ""} ${s.last_name ?? ""}`.trim() ?? "Unknown",
      className: s.className ?? s.class_name ?? s.class ?? "",
      guardian: s.guardian ?? "",
      attendance: s.attendance ?? "",
      behaviour: s.behaviour ?? "",
      medicalFlag: s.medicalFlag ?? s.medical_flag ?? "",
      first_name: s.first_name ?? s.fullName?.split(" ")[0] ?? "",
      last_name: s.last_name ?? s.fullName?.split(" ").slice(1).join(" ") ?? "",
      class_id: s.class_id ?? s.className ?? s.class ?? "",
      family_id: s.family_id ?? s.guardian ?? "",
      status: s.status ?? "active",
      grade: s.grade ?? "",
    }));
  }
  const list = raw.students ?? raw.data ?? [];
  return list.map((s: any) => ({
    id: s.id ?? String(Math.random()),
    fullName: s.fullName ?? s.full_name ?? `${s.first_name ?? ""} ${s.last_name ?? ""}`.trim() ?? "Unknown",
    className: s.className ?? s.class_name ?? s.class ?? "",
    guardian: s.guardian ?? "",
    attendance: s.attendance ?? "",
    behaviour: s.behaviour ?? "",
    medicalFlag: s.medicalFlag ?? s.medical_flag ?? "",
    first_name: s.first_name ?? s.fullName?.split(" ")[0] ?? "",
    last_name: s.last_name ?? s.fullName?.split(" ").slice(1).join(" ") ?? "",
    class_id: s.class_id ?? s.className ?? s.class ?? "",
    family_id: s.family_id ?? s.guardian ?? "",
    status: s.status ?? "active",
    grade: s.grade ?? "",
  }));
}

function statusTone(status: string): "good" | "warn" | "danger" | "neutral" {
  const s = (status || "").toLowerCase();
  if (s === "active") return "good";
  if (s === "warning" || s === "warn" || s === "at_risk") return "warn";
  if (s === "inactive" || s === "suspended" || s === "expelled") return "danger";
  return "neutral";
}

export default function TeacherStudentsPage() {
  const queryClient = useQueryClient();
  const myQuery = useMyStudentsQuery();
  const fallbackQuery = useStudentsQuery();

  const useFallback = myQuery.isError || (myQuery.data != null && (Array.isArray(myQuery.data) ? myQuery.data.length === 0 : !myQuery.data.students && !myQuery.data.data));
  const sourceQuery = useFallback ? fallbackQuery : myQuery;
  const { isLoading } = sourceQuery;
  const rawData = sourceQuery.data;
  const fallbackUsed = useFallback;

  const students: NormalizedStudent[] = useMemo(() => normalizeStudentList(rawData), [rawData]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [addFormData, setAddFormData] = useState<Record<string, string>>({
    first_name: "",
    last_name: "",
    gender: "",
    date_of_birth: "",
    class_id: "",
    family_id: "",
  });
  const [formErrors, setFormErrors] = useState<{ first_name?: string; last_name?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingStudent, setEditingStudent] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Record<string, string>>({});
  const [isSavingEdit, setIsSavingEdit] = useState<string | null>(null);

  const handleAddStudent = async () => {
    const errors: { first_name?: string; last_name?: string } = {};
    if (!addFormData.first_name.trim()) errors.first_name = "First name is required";
    if (!addFormData.last_name.trim()) errors.last_name = "Last name is required";
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    setIsSubmitting(true);
    try {
      await apiClient.createStudent({
        first_name: addFormData.first_name,
        last_name: addFormData.last_name,
        gender: addFormData.gender || undefined,
        date_of_birth: addFormData.date_of_birth || undefined,
        class_id: addFormData.class_id || undefined,
        family_id: addFormData.family_id || undefined,
      });
      toast.push({
        severity: "success",
        title: "Student created",
        description: `${addFormData.first_name} ${addFormData.last_name} has been added successfully.`,
      });
      setShowAddForm(false);
      setAddFormData({ first_name: "", last_name: "", gender: "", date_of_birth: "", class_id: "", family_id: "" });
      queryClient.invalidateQueries({ queryKey: fallbackUsed ? ["students"] : ["myStudents"] });
    } catch (error: any) {
      toast.push({
        severity: "error",
        title: "Failed to create student",
        description: error?.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelAdd = () => {
    setShowAddForm(false);
    setAddFormData({ first_name: "", last_name: "", gender: "", date_of_birth: "", class_id: "", family_id: "" });
    setFormErrors({});
  };

  const handleEdit = (student: NormalizedStudent) => {
    setEditingStudent(student.id);
    setEditFormData({
      first_name: student.first_name,
      last_name: student.last_name,
      class_id: student.class_id ?? student.className ?? "",
      gender: (student as any).gender ?? "",
      date_of_birth: (student as any).date_of_birth ?? "",
    });
  };

  const handleSaveEdit = async (studentId: string) => {
    setIsSavingEdit(studentId);
    try {
      await apiClient.updateStudent(studentId, editFormData);
      setEditingStudent(null);
      setEditFormData({});
      toast.push({
        severity: "success",
        title: "Student updated",
        description: "Student record has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: fallbackUsed ? ["students"] : ["myStudents"] });
    } catch (error: any) {
      toast.push({
        severity: "error",
        title: "Failed to update student",
        description: error?.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSavingEdit(null);
    }
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setEditFormData({});
  };

  const handleDelete = async (student: NormalizedStudent) => {
    const confirmed = window.confirm(`Delete student ${student.first_name} ${student.last_name}? This cannot be undone.`);
    if (!confirmed) return;
    try {
      await apiClient.deleteStudent(student.id);
      toast.push({
        severity: "success",
        title: "Student deleted",
        description: `${student.first_name} ${student.last_name} has been removed.`,
      });
      queryClient.setQueryData<any>(fallbackUsed ? ["students"] : ["myStudents"], (old: any) => {
        if (!old) return old;
        if (Array.isArray(old)) {
          return old.filter((s: any) => s.id !== student.id);
        }
        if (old.students) {
          return { ...old, students: old.students.filter((s: any) => s.id !== student.id) };
        }
        if (old.data) {
          return { ...old, data: old.data.filter((s: any) => s.id !== student.id) };
        }
        return old;
      });
      queryClient.invalidateQueries({ queryKey: fallbackUsed ? ["students"] : ["myStudents"] });
    } catch (error: any) {
      toast.push({
        severity: "error",
        title: "Failed to delete student",
        description: error?.message || "An unexpected error occurred.",
      });
    }
  };

  return (
    <AppShell
      eyebrow="Teacher Portal"
      title="My Students"
      description="View and manage your assigned students, their attendance, and academic performance."
      allowedRoles={["teacher"]}
    >
      <div className="mb-6 flex flex-wrap gap-4">
        <Button
          onClick={() => setShowAddForm(true)}
          className="bg-[#d9a441] text-white hover:bg-[#d9a441]/90"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Student
        </Button>
      </div>

      {showAddForm && (
        <div className="mb-6 rounded-[24px] border border-white/10 bg-white/5 p-5">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-semibold text-white">Add New Student</p>
            <Button size="sm" variant="outline" onClick={handleCancelAdd} className="border-white/20 text-[#9eb1cf]">
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">First Name *</label>
              <input
                type="text"
                value={addFormData.first_name}
                onChange={(e) => setAddFormData({ ...addFormData, first_name: e.target.value })}
                className={`mt-2 w-full rounded-lg border bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none ${formErrors.first_name ? "border-red-500" : "border-white/20"}`}
                placeholder="John"
              />
              {formErrors.first_name && (
                <p className="mt-1 text-xs text-red-400">{formErrors.first_name}</p>
              )}
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">Last Name *</label>
              <input
                type="text"
                value={addFormData.last_name}
                onChange={(e) => setAddFormData({ ...addFormData, last_name: e.target.value })}
                className={`mt-2 w-full rounded-lg border bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none ${formErrors.last_name ? "border-red-500" : "border-white/20"}`}
                placeholder="Doe"
              />
              {formErrors.last_name && (
                <p className="mt-1 text-xs text-red-400">{formErrors.last_name}</p>
              )}
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">Gender</label>
              <input
                type="text"
                value={addFormData.gender}
                onChange={(e) => setAddFormData({ ...addFormData, gender: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none"
                placeholder="Male / Female"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">Date of Birth</label>
              <input
                type="date"
                value={addFormData.date_of_birth}
                onChange={(e) => setAddFormData({ ...addFormData, date_of_birth: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">Class</label>
              <input
                type="text"
                value={addFormData.class_id}
                onChange={(e) => setAddFormData({ ...addFormData, class_id: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none"
                placeholder="SS1"
              />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">Family ID</label>
              <input
                type="text"
                value={addFormData.family_id}
                onChange={(e) => setAddFormData({ ...addFormData, family_id: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white focus:border-[#d9a441] focus:outline-none"
                placeholder="fam_xxx"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={handleCancelAdd}
              className="border-[#d9a441]/30 text-[#d9a441] hover:bg-[#d9a441]/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddStudent}
              disabled={isSubmitting}
              className="bg-[#d9a441] text-white hover:bg-[#d9a441]/90"
            >
              {isSubmitting ? "Creating..." : "Save Student"}
            </Button>
          </div>
        </div>
      )}

      {isLoading ? (
        <LoadingPanel />
      ) : students.length === 0 ? (
        <Card className="p-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#d9a441]/10 text-[#d9a441]">
            <Users className="h-8 w-8" />
          </div>
          <h3 className="mb-2 text-lg font-semibold text-white">No students assigned to your classes yet</h3>
          <p className="mb-4 text-sm text-[#9eb1cf]">
            Once students are enrolled in your classes, they will appear here. You can also add a new student manually using the button above.
          </p>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-[#d9a441] text-white hover:bg-[#d9a441]/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add your first student
          </Button>
        </Card>
      ) : (
        <DataTable
          title="My Students"
          description="Students currently assigned to your classes."
          columns={["Student", "Class", "Attendance %", "Grade", "Status", "Actions"]}
          rows={students.map((student) => [
            editingStudent === student.id ? (
              <div key="name-edit" className="flex gap-2">
                <input
                  type="text"
                  value={editFormData.first_name ?? ""}
                  onChange={(e) => setEditFormData({ ...editFormData, first_name: e.target.value })}
                  className="w-1/2 rounded border border-white/20 bg-white/10 px-2 py-1 text-sm text-white"
                  placeholder="First"
                />
                <input
                  type="text"
                  value={editFormData.last_name ?? ""}
                  onChange={(e) => setEditFormData({ ...editFormData, last_name: e.target.value })}
                  className="w-1/2 rounded border border-white/20 bg-white/10 px-2 py-1 text-sm text-white"
                  placeholder="Last"
                />
              </div>
            ) : (
              <span key={`${student.id}-name`} className="font-medium text-white">
                {student.first_name} {student.last_name}
              </span>
            ),
            editingStudent === student.id ? (
              <input
                key="class-edit"
                type="text"
                value={editFormData.class_id ?? ""}
                onChange={(e) => setEditFormData({ ...editFormData, class_id: e.target.value })}
                className="rounded border border-white/20 bg-white/10 px-2 py-1 text-sm text-white"
              />
            ) : (
              student.class_id || student.className || "N/A"
            ),
            student.attendance || "N/A",
            student.grade || "—",
            <Badge key={`${student.id}-status`} tone={statusTone(student.status || "active")}>
              {(student.status || "active").charAt(0).toUpperCase() + (student.status || "active").slice(1)}
            </Badge>,
            <div key={`${student.id}-actions`} className="flex gap-2">
              {editingStudent === student.id ? (
                <>
                  <Button
                    size="sm"
                    onClick={() => handleSaveEdit(student.id)}
                    disabled={isSavingEdit === student.id}
                    className="bg-green-600 text-white hover:bg-green-700"
                  >
                    <Save className="h-4 w-4 mr-1" />
                    {isSavingEdit === student.id ? "..." : "Save"}
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleCancelEdit}
                    variant="outline"
                    className="border-[#d9a441]/30 text-[#d9a441] hover:bg-[#d9a441]/10"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    size="sm"
                    onClick={() => handleEdit(student)}
                    variant="outline"
                    className="border-[#d9a441]/30 text-[#d9a441] hover:bg-[#d9a441]/10"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleDelete(student)}
                    variant="outline"
                    className="border-red-500/30 text-red-500 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>,
          ])}
        />
      )}
    </AppShell>
  );
}
