"use client";

import { useState, useEffect, useCallback } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionTitle, LoadingPanel } from "@/components/dashboard/ops-primitives";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Plus,
  User,
  Shield,
  Key,
  Pencil,
  Trash2,
  RefreshCw,
  UserCog,
  Copy,
  Check,
  UserPlus,
  Users,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { useToast, CopyableText } from "@/hooks/use-toast";
import { z } from "zod";
import { apiClient } from "@/services/api-client";
import { cn } from "@/lib/utils";

interface UserRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
  status: string;
  last_login?: string;
}

interface PermissionRow {
  id: string;
  user_name?: string;
  email?: string;
  permissions?: string[];
  user_id?: string;
}

interface RoleRow {
  name: string;
  permissions?: string[];
  user_count?: number;
}

const ROLE_OPTIONS = [
  "super_admin",
  "school_admin",
  "admissions_officer",
  "bursar",
  "teacher",
  "helpdesk_officer",
  "parent",
  "student",
] as const;

const createUserSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  role: z.string().min(1, "Please select a role"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const updateUserSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters").optional(),
  status: z.string().optional(),
  role: z.string().min(1, "Please select a role").optional(),
});

type CreateUserForm = z.infer<typeof createUserSchema>;
type UpdateUserForm = z.infer<typeof updateUserSchema>;

const getRoleColor = (role: string) => {
  const colors: Record<string, string> = {
    super_admin: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    school_admin: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    admissions_officer: "bg-green-500/20 text-green-300 border-green-500/30",
    bursar: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    teacher: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    helpdesk_officer: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    parent: "bg-pink-500/20 text-pink-300 border-pink-500/30",
    student: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  };
  return colors[role] || "bg-gray-500/20 text-gray-300 border-gray-500/30";
};

const formatRoleLabel = (role: string) =>
  role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const formatLastLogin = (value?: string) => {
  if (!value) return "—";
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
};

function DialogBody({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4", className)} {...props} />;
}

function DialogFooter({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3",
        className,
      )}
      {...props}
    />
  );
}

function TableSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 p-4 animate-pulse"
        >
          <div className="h-10 w-10 shrink-0 rounded-full bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-white/10" />
            <div className="h-3 w-1/4 rounded bg-white/10" />
          </div>
          <div className="h-6 w-24 rounded-full bg-white/10" />
          <div className="h-6 w-20 rounded-full bg-white/10" />
          <div className="h-4 w-28 rounded bg-white/10" />
          <div className="h-9 w-56 rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}

function EmptyUsersState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-16 px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d9a441]/10">
        <Users className="h-8 w-8 text-[#d9a441]" />
      </div>
      <h3 className="mt-4 font-serif text-xl text-white">No staff users yet</h3>
      <p className="mt-2 max-w-sm text-center text-sm text-[#9eb1cf]">
        Get started by adding your first staff user. You can assign roles and manage access
        permissions after creation.
      </p>
      <Button className="mt-6" onClick={onAdd}>
        <UserPlus className="mr-2 h-4 w-4" />
        Add Staff User
      </Button>
    </div>
  );
}

export default function UserAdministrationPage() {
  const { push: pushToast } = useToast();

  const [activeTab, setActiveTab] = useState<"users" | "permissions" | "roles">("users");

  const [users, setUsers] = useState<UserRow[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersPerPage] = useState(25);
  const [usersLoading, setUsersLoading] = useState(false);

  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  const [permissionsSummary, setPermissionsSummary] = useState<PermissionRow[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(false);

  const [roleMatrixData, setRoleMatrixData] = useState<any>(null);
  const [roleMatrixLoading, setRoleMatrixLoading] = useState(false);

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [createForm, setCreateForm] = useState<CreateUserForm>({
    full_name: "",
    email: "",
    role: "",
    password: "",
  });
  const [createErrors, setCreateErrors] = useState<Partial<Record<keyof CreateUserForm, string>>>({});
  const [createPending, setCreatePending] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const [editTarget, setEditTarget] = useState<UserRow | null>(null);
  const [editForm, setEditForm] = useState<UpdateUserForm>({});
  const [editErrors, setEditErrors] = useState<Partial<Record<keyof UpdateUserForm, string>>>({});
  const [editPending, setEditPending] = useState(false);

  const [roleChangeTarget, setRoleChangeTarget] = useState<UserRow | null>(null);
  const [roleChangeValue, setRoleChangeValue] = useState("");
  const [roleChangePending, setRoleChangePending] = useState(false);

  const [tempPasswordModal, setTempPasswordModal] = useState<{
    open: boolean;
    password: string;
    label: string;
  }>({ open: false, password: "", label: "" });

  const loadUsers = useCallback(async (page = 1) => {
    setUsersLoading(true);
    try {
      const res = await apiClient.listUsers({ page, per_page: usersPerPage });
      setUsers(Array.isArray(res?.users) ? res.users : []);
      setUsersTotal(res?.total ?? 0);
      setUsersPage(res?.page ?? page);
    } catch (err: any) {
      setUsers([]);
      setUsersTotal(0);
      pushToast({
        severity: "error",
        title: "Failed to load users",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setUsersLoading(false);
    }
  }, [usersPerPage, pushToast]);

  const loadRoles = useCallback(async () => {
    setRolesLoading(true);
    try {
      const res = await apiClient.listRoles();
      const list = Array.isArray(res?.roles) ? res.roles : [];
      const counts = res?.user_count;
      const enriched: RoleRow[] = list.map((r: any, i: number) => ({
        name: typeof r === "string" ? r : r.name,
        permissions: typeof r === "string" ? [] : r.permissions ?? [],
        user_count: Array.isArray(counts) ? counts[i] : r.user_count,
      }));
      setRoles(enriched);
    } catch (err: any) {
      setRoles([]);
      pushToast({
        severity: "error",
        title: "Failed to load roles",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setRolesLoading(false);
    }
  }, [pushToast]);

  const loadPermissions = useCallback(async () => {
    setPermissionsLoading(true);
    try {
      const res = await apiClient.permissionsSummary();
      const list = Array.isArray(res) ? res : res?.permissions ?? res?.users ?? [];
      setPermissionsSummary(list);
    } catch (err: any) {
      setPermissionsSummary([]);
      pushToast({
        severity: "error",
        title: "Failed to load permissions",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setPermissionsLoading(false);
    }
  }, [pushToast]);

  const loadRoleMatrix = useCallback(async () => {
    setRoleMatrixLoading(true);
    try {
      const res = await apiClient.roleMatrix();
      setRoleMatrixData(res);
    } catch (err: any) {
      setRoleMatrixData(null);
      pushToast({
        severity: "error",
        title: "Failed to load role matrix",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setRoleMatrixLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    if (activeTab === "users") {
      loadUsers(usersPage);
    } else if (activeTab === "permissions") {
      loadPermissions();
    } else if (activeTab === "roles") {
      loadRoles();
      loadRoleMatrix();
    }
  }, [activeTab]);

  const openCreateDialog = () => {
    setCreateForm({ full_name: "", email: "", role: "", password: "" });
    setCreateErrors({});
    setShowCreateDialog(true);
  };

  const handleCreateSubmit = async () => {
    const parsed = createUserSchema.safeParse(createForm);
    if (!parsed.success) {
      const errs: Partial<Record<keyof CreateUserForm, string>> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof CreateUserForm;
        if (!errs[key]) errs[key] = issue.message;
      });
      setCreateErrors(errs);
      return;
    }
    setCreateErrors({});
    setCreatePending(true);
    try {
      const res = await apiClient.createUser(parsed.data);
      const tempPw = res.temporary_password ?? parsed.data.password;
      setShowCreateDialog(false);
      pushToast({
        severity: "success",
        title: "User created",
        description: `${parsed.data.full_name} (${parsed.data.email}) was added successfully.`,
        duration: 8000,
      });
      setTempPasswordModal({
        open: true,
        password: tempPw,
        label: `Temporary password for ${parsed.data.email}`,
      });
      await loadUsers(usersPage);
    } catch (err: any) {
      const msg = err?.message ?? "User could not be created.";
      let fieldErrs: Partial<Record<keyof CreateUserForm, string>> = {};
      if (err?.details || err?.errors) {
        const details = err.details ?? err.errors;
        if (details && typeof details === "object") {
          Object.keys(details).forEach((k) => {
            const key = k as keyof CreateUserForm;
            const v = (details as any)[k];
            fieldErrs[key] = Array.isArray(v) ? v[0] : String(v);
          });
        }
      }
      if (Object.keys(fieldErrs).length > 0) {
        setCreateErrors(fieldErrs);
      }
      pushToast({
        severity: "error",
        title: "User not created",
        description: msg,
      });
    } finally {
      setCreatePending(false);
    }
  };

  const openEditDialog = (user: UserRow) => {
    setEditTarget(user);
    setEditForm({ full_name: user.full_name, status: user.status, role: user.role });
    setEditErrors({});
  };

  const handleEditSubmit = async () => {
    if (!editTarget) return;
    const parsed = updateUserSchema.safeParse(editForm);
    if (!parsed.success) {
      const errs: Partial<Record<keyof UpdateUserForm, string>> = {};
      parsed.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof UpdateUserForm;
        if (!errs[key]) errs[key] = issue.message;
      });
      setEditErrors(errs);
      return;
    }
    setEditErrors({});
    setEditPending(true);
    try {
      await apiClient.updateUser(editTarget.id, parsed.data);
      pushToast({
        severity: "success",
        title: "User updated",
        description: `${editTarget.full_name} has been updated.`,
      });
      setEditTarget(null);
      await loadUsers(usersPage);
    } catch (err: any) {
      pushToast({
        severity: "error",
        title: "Update failed",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setEditPending(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const targetId = deleteTarget.id;
    const prevUsers = users;
    setUsers((prev) => prev.filter((u) => u.id !== targetId));
    setDeletePending(true);
    try {
      await apiClient.deleteUser(targetId, false);
      setDeleteTarget(null);
      pushToast({
        severity: "success",
        title: "User deleted",
        description: `${deleteTarget.full_name} has been removed.`,
      });
      await loadUsers(usersPage);
    } catch (err: any) {
      setUsers(prevUsers);
      pushToast({
        severity: "error",
        title: "Delete failed",
        description: err?.message ?? "User was not removed.",
      });
    } finally {
      setDeletePending(false);
    }
  };

  const handleResetPassword = async (user: UserRow) => {
    try {
      const res = await apiClient.resetUserPassword(user.id);
      const pw = res.temporary_password ?? "ChangeMe123!";
      pushToast({
        severity: "success",
        title: "Password reset",
        description: `Temporary password generated for ${user.email}`,
        duration: 8000,
      });
      setTempPasswordModal({
        open: true,
        password: pw,
        label: `Temporary password for ${user.email}`,
      });
    } catch (err: any) {
      pushToast({
        severity: "error",
        title: "Password reset failed",
        description: err?.message ?? "Please try again.",
      });
    }
  };

  const handleToggleStatus = async (user: UserRow) => {
    const nextStatus = user.status === "active" ? "inactive" : "active";
    const prevUsers = users;
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)),
    );
    try {
      await apiClient.updateUser(user.id, { status: nextStatus });
      pushToast({
        severity: "success",
        title: `User ${nextStatus === "active" ? "activated" : "deactivated"}`,
        description: `${user.full_name} is now ${nextStatus}.`,
      });
    } catch (err: any) {
      setUsers(prevUsers);
      pushToast({
        severity: "error",
        title: "Status update failed",
        description: err?.message ?? "Please try again.",
      });
    }
  };

  const openRoleChange = (user: UserRow) => {
    setRoleChangeTarget(user);
    setRoleChangeValue(user.role);
  };

  const handleRoleChangeConfirm = async () => {
    if (!roleChangeTarget || !roleChangeValue) return;
    const prevUsers = users;
    setUsers((prev) =>
      prev.map((u) => (u.id === roleChangeTarget.id ? { ...u, role: roleChangeValue } : u)),
    );
    setRoleChangePending(true);
    try {
      await apiClient.updateUser(roleChangeTarget.id, { role: roleChangeValue });
      pushToast({
        severity: "success",
        title: "Role updated",
        description: `${roleChangeTarget.full_name} is now ${formatRoleLabel(roleChangeValue)}.`,
      });
      setRoleChangeTarget(null);
    } catch (err: any) {
      setUsers(prevUsers);
      pushToast({
        severity: "error",
        title: "Role update failed",
        description: err?.message ?? "Please try again.",
      });
    } finally {
      setRoleChangePending(false);
    }
  };

  const handleGrantPermission = async (perm: PermissionRow, permissionName: string) => {
    if (!perm.user_id) return;
    try {
      await apiClient.grantPermission(perm.user_id, permissionName, "grant");
      pushToast({
        severity: "success",
        title: "Permission granted",
        description: `${permissionName} added for ${perm.user_name ?? perm.email}.`,
      });
      await loadPermissions();
    } catch (err: any) {
      pushToast({
        severity: "error",
        title: "Grant failed",
        description: err?.message ?? "Please try again.",
      });
    }
  };

  const handleRevokePermission = async (perm: PermissionRow, permissionName: string) => {
    if (!perm.user_id) return;
    try {
      await apiClient.revokePermission(perm.user_id, permissionName, "revoke");
      pushToast({
        severity: "info",
        title: "Permission revoked",
        description: `${permissionName} removed from ${perm.user_name ?? perm.email}.`,
      });
      await loadPermissions();
    } catch (err: any) {
      pushToast({
        severity: "error",
        title: "Revoke failed",
        description: err?.message ?? "Please try again.",
      });
    }
  };

  const totalPages = Math.max(1, Math.ceil(usersTotal / usersPerPage));

  return (
    <AppShell
      eyebrow="User Administration"
      title="Manage users, roles, and permissions"
      description="Control user access, assign roles, manage permissions, and monitor user activities across the system."
    >
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            variant={activeTab === "users" ? "primary" : "secondary"}
            onClick={() => setActiveTab("users")}
          >
            <User className="mr-2 h-4 w-4" />
            Users
          </Button>
          <Button
            variant={activeTab === "permissions" ? "primary" : "secondary"}
            onClick={() => setActiveTab("permissions")}
          >
            <Shield className="mr-2 h-4 w-4" />
            Permissions
          </Button>
          <Button
            variant={activeTab === "roles" ? "primary" : "secondary"}
            onClick={() => setActiveTab("roles")}
          >
            <Key className="mr-2 h-4 w-4" />
            Roles
          </Button>
        </div>
        {activeTab === "users" && (
          <Button onClick={openCreateDialog}>
            <Plus className="mr-2 h-4 w-4" />
            Add User
          </Button>
        )}
      </div>

      {activeTab === "users" && (
        <Card className="p-6">
          <SectionTitle
            title="System Users"
            description="All staff users and their current roles"
            action={
              usersTotal > 0 ? (
                <Badge className="border-white/10 bg-white/5 text-[#9eb1cf]">
                  {usersTotal} total
                </Badge>
              ) : undefined
            }
          />
          <div className="mt-6">
            {usersLoading ? (
              <TableSkeleton />
            ) : users.length === 0 ? (
              <EmptyUsersState onAdd={openCreateDialog} />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left">
                    <thead className="bg-white/5 text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Full Name</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Last Login</th>
                        <th className="px-4 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((user) => (
                        <tr
                          key={user.id}
                          className="border-t border-white/6 text-sm text-[#d6dfef]"
                        >
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d9a441]/20">
                                <User className="h-5 w-5 text-[#d9a441]" />
                              </div>
                              <span className="font-medium text-white">{user.full_name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-[#9eb1cf]">{user.email}</td>
                          <td className="px-4 py-4">
                            <Badge className={getRoleColor(user.role)}>
                              {formatRoleLabel(user.role)}
                            </Badge>
                          </td>
                          <td className="px-4 py-4">
                            <Badge
                              className={
                                user.status === "active"
                                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                                  : "bg-rose-500/15 text-rose-300 border-rose-500/30"
                              }
                            >
                              {user.status ?? "—"}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 text-[#9eb1cf]">
                            {formatLastLogin(user.last_login)}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => openEditDialog(user)}
                                aria-label="Edit user"
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => openRoleChange(user)}
                                aria-label="Change role"
                              >
                                <UserCog className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleResetPassword(user)}
                                aria-label="Reset password"
                              >
                                <RefreshCw className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleToggleStatus(user)}
                                aria-label="Toggle status"
                                className={
                                  user.status === "active"
                                    ? "text-amber-400 hover:bg-amber-500/10 hover:text-amber-300"
                                    : "text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300"
                                }
                              >
                                {user.status === "active" ? "Disable" : "Enable"}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeleteTarget(user)}
                                aria-label="Delete user"
                                className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between border-t border-white/6 pt-4">
                    <p className="text-xs text-[#9eb1cf]">
                      Showing {users.length ? (usersPage - 1) * usersPerPage + 1 : 0}–
                      {Math.min(usersPage * usersPerPage, usersTotal)} of {usersTotal}
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={usersPage <= 1}
                        onClick={() => loadUsers(usersPage - 1)}
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={usersPage >= totalPages}
                        onClick={() => loadUsers(usersPage + 1)}
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      )}

      {activeTab === "permissions" && (
        <Card className="p-6">
          <SectionTitle
            title="Permission Management"
            description="Grant and revoke specific permissions to users"
          />
          <div className="mt-6 space-y-4">
            {permissionsLoading ? (
              <TableSkeleton />
            ) : permissionsSummary.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-16 px-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-500/10">
                  <Shield className="h-8 w-8 text-sky-400" />
                </div>
                <h3 className="mt-4 font-serif text-xl text-white">No permissions data</h3>
                <p className="mt-2 text-sm text-[#9eb1cf]">
                  Permission summaries will appear here once users have custom permissions assigned.
                </p>
              </div>
            ) : (
              permissionsSummary.map((perm) => {
                const displayPerms = perm.permissions?.length
                  ? perm.permissions
                  : ["manage_users", "view_reports", "manage_finance"];
                return (
                  <div
                    key={perm.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <p className="font-medium text-white">
                            {perm.user_name ?? "Unnamed user"}
                          </p>
                          {perm.email && (
                            <Badge className="border-white/10 bg-white/5 text-[#9eb1cf]">
                              {perm.email}
                            </Badge>
                          )}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {displayPerms.length > 0 ? (
                            displayPerms.map((p) => (
                              <Badge
                                key={p}
                                className="border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              >
                                {p}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-[#9eb1cf]">No custom permissions</span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleGrantPermission(perm, displayPerms[0] ?? "custom_permission")
                          }
                          className="border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                        >
                          Grant
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            handleRevokePermission(perm, displayPerms[0] ?? "custom_permission")
                          }
                          className="border-rose-500/30 text-rose-400 hover:bg-rose-500/10"
                        >
                          Revoke
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      )}

      {activeTab === "roles" && (
        <Card className="p-6">
          <SectionTitle
            title="Roles & Permission Matrix"
            description="Overview of permissions assigned to each role and user counts"
          />
          <div className="mt-6 space-y-6">
            {rolesLoading || roleMatrixLoading ? (
              <TableSkeleton />
            ) : roles.length === 0 && !roleMatrixData ? (
              <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-16 px-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/10">
                  <Key className="h-8 w-8 text-amber-400" />
                </div>
                <h3 className="mt-4 font-serif text-xl text-white">No roles loaded</h3>
                <p className="mt-2 text-sm text-[#9eb1cf]">
                  Role definitions and permission matrices will appear here when available.
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {(roles.length > 0
                    ? roles
                    : ROLE_OPTIONS.map((r) => ({ name: r, permissions: [] }))
                  ).map((role) => (
                    <div
                      key={role.name}
                      className="rounded-2xl border border-white/10 bg-white/5 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Badge className={getRoleColor(role.name)}>
                          {formatRoleLabel(role.name)}
                        </Badge>
                        <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-2.5 py-1 text-xs text-[#9eb1cf]">
                          <Users className="h-3 w-3" />
                          {role.user_count ?? 0}
                        </div>
                      </div>
                      <div className="mt-4">
                        <p className="text-[10px] uppercase tracking-wider text-[#8ea4c8]">
                          Permissions
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {role.permissions?.length ? (
                            role.permissions.slice(0, 4).map((p) => (
                              <span
                                key={p}
                                className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[#c3d0e3]"
                              >
                                {p}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#6b7e9e]">Inherited from role</span>
                          )}
                          {(role.permissions?.length ?? 0) > 4 && (
                            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-[#9eb1cf]">
                              +{(role.permissions?.length ?? 0) - 4} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {roleMatrixData?.roles?.length > 0 && (
                  <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
                    <table className="min-w-full text-left">
                      <thead className="bg-white/5 text-xs uppercase tracking-[0.25em] text-[#8ea4c8]">
                        <tr>
                          <th className="px-5 py-4 font-medium">Role</th>
                          <th className="px-5 py-4 font-medium">Permissions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {roleMatrixData.roles.map((role: any, i: number) => (
                          <tr
                            key={role.name ?? i}
                            className="border-t border-white/6 text-sm"
                          >
                            <td className="px-5 py-4 align-top">
                              <Badge className={getRoleColor(role.name)}>
                                {formatRoleLabel(role.name)}
                              </Badge>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {(role.permissions ?? []).slice(0, 6).map((p: string) => (
                                  <Badge
                                    key={p}
                                    className="border-white/10 bg-white/5 text-[#c3d0e3]"
                                  >
                                    {p}
                                  </Badge>
                                ))}
                                {(role.permissions?.length ?? 0) > 6 && (
                                  <Badge className="border-white/10 bg-white/5 text-[#9eb1cf]">
                                    +{(role.permissions?.length ?? 0) - 6} more
                                  </Badge>
                                )}
                                {!role.permissions?.length && (
                                  <span className="text-xs text-[#6b7e9e]">No permissions mapped</span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>
      )}

      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Staff User</DialogTitle>
            <DialogDescription>
              Create a new staff account. A temporary password will be generated.
            </DialogDescription>
          </DialogHeader>
          <DialogClose />
          <DialogBody className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Full Name
              </label>
              <input
                type="text"
                value={createForm.full_name}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, full_name: e.target.value }))
                }
                placeholder="e.g. Jane Doe"
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6b7e9e] outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  createErrors.full_name
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              />
              {createErrors.full_name && (
                <p className="mt-1 text-xs text-rose-500">{createErrors.full_name}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Email
              </label>
              <input
                type="email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, email: e.target.value }))
                }
                placeholder="name@school.edu"
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6b7e9e] outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  createErrors.email
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              />
              {createErrors.email && (
                <p className="mt-1 text-xs text-rose-500">{createErrors.email}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Role
              </label>
              <select
                value={createForm.role}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, role: e.target.value }))
                }
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  createErrors.role
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              >
                <option value="" className="bg-[#0e1528]">
                  Select a role…
                </option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r} className="bg-[#0e1528]">
                    {formatRoleLabel(r)}
                  </option>
                ))}
              </select>
              {createErrors.role && (
                <p className="mt-1 text-xs text-rose-500">{createErrors.role}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Password
              </label>
              <input
                type="password"
                value={createForm.password}
                onChange={(e) =>
                  setCreateForm((prev) => ({ ...prev, password: e.target.value }))
                }
                placeholder="Minimum 6 characters"
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white placeholder-[#6b7e9e] outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  createErrors.password
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              />
              {createErrors.password && (
                <p className="mt-1 text-xs text-rose-500">{createErrors.password}</p>
              )}
            </div>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setShowCreateDialog(false)}
              disabled={createPending}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateSubmit} disabled={createPending}>
              {createPending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Creating…
                </>
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Create User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update profile details for {editTarget?.full_name}.
            </DialogDescription>
          </DialogHeader>
          <DialogClose />
          <DialogBody className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Full Name
              </label>
              <input
                type="text"
                value={editForm.full_name ?? ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, full_name: e.target.value }))
                }
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  editErrors.full_name
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              />
              {editErrors.full_name && (
                <p className="mt-1 text-xs text-rose-500">{editErrors.full_name}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Role
              </label>
              <select
                value={editForm.role ?? ""}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, role: e.target.value }))
                }
                className={cn(
                  "w-full rounded-2xl border bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:ring-2 focus:ring-[#d9a441]",
                  editErrors.role
                    ? "border-rose-500/40 focus:border-rose-500/60"
                    : "border-white/10 focus:border-[#d9a441]/60",
                )}
              >
                <option value="" className="bg-[#0e1528]">
                  Select a role…
                </option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r} className="bg-[#0e1528]">
                    {formatRoleLabel(r)}
                  </option>
                ))}
              </select>
              {editErrors.role && (
                <p className="mt-1 text-xs text-rose-500">{editErrors.role}</p>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
                Status
              </label>
              <select
                value={editForm.status ?? "active"}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#d9a441]/60 focus:ring-2 focus:ring-[#d9a441]"
              >
                <option value="active" className="bg-[#0e1528]">
                  Active
                </option>
                <option value="inactive" className="bg-[#0e1528]">
                  Inactive
                </option>
              </select>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setEditTarget(null)} disabled={editPending}>
              Cancel
            </Button>
            <Button onClick={handleEditSubmit} disabled={editPending}>
              {editPending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Saving…
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              This action removes <span className="font-semibold text-white">{deleteTarget?.full_name}</span>{" "}
              ({deleteTarget?.email}) and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogClose />
          <DialogBody>
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4">
              <div className="flex items-start gap-3">
                <Trash2 className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                <div>
                  <p className="text-sm font-semibold text-rose-200">
                    Are you sure you want to continue?
                  </p>
                  <p className="mt-1 text-sm text-rose-300/80">
                    Deleting this user may revoke their access and remove related records.
                  </p>
                </div>
              </div>
            </div>
          </DialogBody>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deletePending}>
              Cancel
            </Button>
            <Button
              onClick={handleDeleteConfirm}
              disabled={deletePending}
              className="border-rose-500/40 bg-rose-500 text-white hover:bg-rose-600 shadow-[0_12px_30px_rgba(244,63,94,0.25)]"
            >
              {deletePending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete User
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!roleChangeTarget}
        onOpenChange={(o) => !o && setRoleChangeTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Assign a new role to{" "}
              <span className="font-semibold text-white">{roleChangeTarget?.full_name}</span>.
            </DialogDescription>
          </DialogHeader>
          <DialogClose />
          <DialogBody>
            <label className="mb-1.5 block text-sm font-medium text-[#c3d0e3]">
              New Role
            </label>
            <select
              value={roleChangeValue}
              onChange={(e) => setRoleChangeValue(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#d9a441]/60 focus:ring-2 focus:ring-[#d9a441]"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r} className="bg-[#0e1528]">
                  {formatRoleLabel(r)}
                </option>
              ))}
            </select>
          </DialogBody>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setRoleChangeTarget(null)}
              disabled={roleChangePending}
            >
              Cancel
            </Button>
            <Button onClick={handleRoleChangeConfirm} disabled={roleChangePending}>
              {roleChangePending ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : (
                "Update Role"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={tempPasswordModal.open}
        onOpenChange={(o) => !o && setTempPasswordModal((p) => ({ ...p, open: false }))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Temporary Password</DialogTitle>
            <DialogDescription>
              Save this password securely. It will not be shown again.
            </DialogDescription>
          </DialogHeader>
          <DialogClose />
          <DialogBody>
            <CopyableText
              text={tempPasswordModal.password}
              label={tempPasswordModal.label || "Temporary password"}
            />
            <p className="mt-3 text-xs text-[#9eb1cf]">
              Advise the user to change this password after their first successful sign-in.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              onClick={() => setTempPasswordModal((p) => ({ ...p, open: false }))}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
