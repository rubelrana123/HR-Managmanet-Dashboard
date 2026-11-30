"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LocateFixed, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  Field,
  FormError,
  FormSelect,
  Input,
  QueryState,
  SectionCard,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui";
import { useBranches } from "@/features/organization";
import { useDeleteHotspot, useHotspots, useSaveHotspot } from "../../api/settings";
import { blankToUndef, hotspotSchema, type HotspotInput } from "../../schemas";
import type { Hotspot } from "../../types";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

const toFormValues = (h: Hotspot | null): HotspotInput =>
  h
    ? {
        name: h.name,
        branchId: h.branchId,
        latitude: h.latitude,
        longitude: h.longitude,
        approvalRadius: h.approvalRadius,
        address: h.address ?? "",
        remoteAttendanceAllowed: h.remoteAttendanceAllowed,
        approvalRequiredForOtherBranchEmployees: h.approvalRequiredForOtherBranchEmployees,
      }
    : {
        name: "",
        branchId: "",
        latitude: NaN,
        longitude: NaN,
        approvalRadius: 100,
        address: "",
        remoteAttendanceAllowed: true,
        approvalRequiredForOtherBranchEmployees: true,
      };

function HotspotDialog({ open, hotspot, onClose }: { open: boolean; hotspot: Hotspot | null; onClose: () => void }) {
  const save = useSaveHotspot();
  const branches = useBranches();
  const [locating, setLocating] = useState(false);
  const form = useForm<HotspotInput>({ resolver: zodResolver(hotspotSchema), values: open ? toFormValues(hotspot) : undefined });
  const { errors } = form.formState;
  const num = { valueAsNumber: true } as const;

  const fillMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        form.setValue("latitude", Number(coords.latitude.toFixed(6)), { shouldValidate: true });
        form.setValue("longitude", Number(coords.longitude.toFixed(6)), { shouldValidate: true });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  const close = () => {
    save.reset();
    onClose();
  };

  const submit = form.handleSubmit((v) =>
    save.mutate({ id: hotspot?.id, ...v, address: blankToUndef(v.address) }, { onSuccess: close }),
  );

  return (
    <Dialog
      open={open}
      onClose={close}
      title={hotspot ? "Edit Hotspot" : "New Hotspot"}
      description="App punches made inside the radius of the employee's own branch hotspot are approved automatically."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save Hotspot"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="grid grid-cols-2 gap-4">
        <Field label="Name" htmlFor="hs-name" required error={errors.name?.message}>
          <Input id="hs-name" placeholder="Gulshan Office Gate" {...form.register("name")} />
        </Field>
        <Field label="Branch" htmlFor="hs-branch" required error={errors.branchId?.message}>
          <FormSelect id="hs-branch" placeholder="Select branch" options={branches.data?.options ?? []} {...form.register("branchId")} />
        </Field>
        <Field label="Latitude" htmlFor="hs-lat" required error={errors.latitude?.message}>
          <Input id="hs-lat" type="number" step="any" {...form.register("latitude", num)} />
        </Field>
        <Field label="Longitude" htmlFor="hs-lng" required error={errors.longitude?.message}>
          <Input id="hs-lng" type="number" step="any" {...form.register("longitude", num)} />
        </Field>
        <div className="col-span-2 -mt-2">
          <Button variant="ghost" size="sm" onClick={fillMyLocation} disabled={locating}>
            <LocateFixed className="size-4" /> {locating ? "Locating…" : "Use my current location"}
          </Button>
        </div>
        <Field label="Approval Radius (m)" htmlFor="hs-radius" required error={errors.approvalRadius?.message}>
          <Input id="hs-radius" type="number" {...form.register("approvalRadius", num)} />
        </Field>
        <Field label="Address" htmlFor="hs-addr">
          <Input id="hs-addr" placeholder="Gulshan-1, Dhaka" {...form.register("address")} />
        </Field>
        <div className="col-span-2 space-y-2">
          <Checkbox id="hs-remote" label="Remote attendance allowed" {...form.register("remoteAttendanceAllowed")} />
          <Checkbox
            id="hs-other"
            label="Other branches' employees need approval here"
            {...form.register("approvalRequiredForOtherBranchEmployees")}
          />
        </div>
        <div className="col-span-2">
          <FormError error={save.error} />
        </div>
      </form>
    </Dialog>
  );
}

export function HotspotsPage() {
  const hotspots = useHotspots();
  const remove = useDeleteHotspot();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Hotspot | null>(null);
  const [deleting, setDeleting] = useState<Hotspot | null>(null);
  const rows = hotspots.data ?? [];

  return (
    <>
      <SectionCard
        title="Hotspot (Geofence)"
        actions={
          <Button
            size="sm"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="size-4" /> New Hotspot
          </Button>
        }
      >
        <QueryState isLoading={hotspots.isLoading} error={hotspots.error} isEmpty={rows.length === 0} emptyMessage="No hotspots yet">
          <Table>
            <THead>
              <tr>
                <Th>Hotspot</Th>
                <Th>Branch</Th>
                <Th>Location</Th>
                <Th>Radius</Th>
                <Th>Rules</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </THead>
            <TBody>
              {rows.map((h) => (
                <Tr key={h.id}>
                  <Td>
                    <p className="font-medium text-ink">{h.name}</p>
                    {h.address && <p className="text-xs text-ink-muted">{h.address}</p>}
                  </Td>
                  <Td>{h.branch.name}</Td>
                  <Td>
                    <a
                      href={`https://www.google.com/maps?q=${h.latitude},${h.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      <MapPin className="size-3.5" />
                      {h.latitude.toFixed(5)}, {h.longitude.toFixed(5)}
                    </a>
                  </Td>
                  <Td>
                    <Badge>{h.approvalRadius} m</Badge>
                  </Td>
                  <Td className="text-xs">
                    {h.remoteAttendanceAllowed ? "Remote allowed" : "No remote"}
                    {h.approvalRequiredForOtherBranchEmployees && <span className="block">Other branches need approval</span>}
                  </Td>
                  <Td>
                    <div className="flex justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Edit"
                        onClick={() => {
                          setEditing(h);
                          setFormOpen(true);
                        }}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button variant="ghost" size="icon" aria-label="Delete" onClick={() => setDeleting(h)}>
                        <Trash2 className="size-4 text-danger" />
                      </Button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </QueryState>
      </SectionCard>

      <HotspotDialog open={formOpen} hotspot={editing} onClose={() => setFormOpen(false)} />
      <ConfirmDialog
        open={deleting !== null}
        title="Delete hotspot"
        isPending={remove.isPending}
        error={remove.error}
        onClose={() => {
          remove.reset();
          setDeleting(null);
        }}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      >
        <p>
          Delete <strong>{deleting?.name}</strong>? New punches near it will need approval.
        </p>
      </ConfirmDialog>
    </>
  );
}
