"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PermissionGuard } from "@/components/permission-guard";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { useParams, useRouter } from "next/navigation";
import { Loader2, Upload, FileSpreadsheet, AlertCircle, Download } from "lucide-react";
import LoadingComponent from "@/components/ui/loading";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type FormState = {
  label: string;
  durationMinutes: string;
  order: string;
  isFree: boolean;
};

const defaultFormState: FormState = {
  label: "",
  durationMinutes: "",
  order: "",
  isFree: false,
};

const TimeslotFormPage = () => {
  const params = useParams();
  const timeslotId = params.id as string;
  const isCreateMode = timeslotId === "create";
  const router = useRouter();

  const [formData, setFormData] = useState<FormState>(defaultFormState);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!isCreateMode);
  const [status, setStatus] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [bulkMessage, setBulkMessage] = useState<{ type: "success" | "error" | ""; text: string }>({
    type: "",
    text: "",
  });
  const [bulkLoading, setBulkLoading] = useState(false);

  const permission = useMemo(
    () => (isCreateMode ? ["timeslots.create"] : ["timeslots.update"]),
    [isCreateMode]
  );

  useEffect(() => {
    if (!isCreateMode) {
      const fetchTimeslot = async () => {
        try {
          setInitialLoading(true);
          const response = await fetch(`/api/timeslot/${timeslotId}`);
          const data = await response.json();

          if (data.success && data.data) {
            setFormData({
              label: data.data.label ?? "",
              durationMinutes: data.data.durationMinutes?.toString() ?? "",
              order: data.data.order?.toString() ?? "",
              isFree: data.data.isFree ?? false,
            });
          } else {
            setStatus({ type: "error", text: data.msg || "Failed to load time slot" });
          }
        } catch (error) {
          setStatus({ type: "error", text: "Failed to load time slot" });
        } finally {
          setInitialLoading(false);
        }
      };

      fetchTimeslot();
    }
  }, [isCreateMode, timeslotId]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.label.trim()) {
      setStatus({ type: "error", text: "Label is required" });
      return;
    }

    if (!formData.durationMinutes || Number(formData.durationMinutes) < 1) {
      setStatus({ type: "error", text: "Duration must be at least 1 minute" });
      return;
    }

    if (formData.order === "") {
      setStatus({ type: "error", text: "Order is required" });
      return;
    }

    setLoading(true);
    setStatus({ type: "", text: "" });

    try {
      const method = isCreateMode ? "POST" : "PUT";
      const endpoint = isCreateMode ? "/api/timeslot" : `/api/timeslot/${timeslotId}`;

      const payload = {
        label: formData.label.trim(),
        durationMinutes: Number(formData.durationMinutes),
        order: Number(formData.order),
        isFree: formData.isFree,
      };

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.success) {
        setStatus({ type: "success", text: data.msg || "Time slot saved" });
        router.push("/dashboard/timeslots");
      } else {
        setStatus({ type: "error", text: data.msg || "Failed to save time slot" });
      }
    } catch (error) {
      console.error("Failed to save time slot", error);
      setStatus({
        type: "error",
        text: isCreateMode ? "Failed to create time slot" : "Failed to update time slot",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    if (!selected) return;

    const ext = selected.name.split(".").pop()?.toLowerCase();
    if (!ext || !["csv", "xlsx", "xls"].includes(ext)) {
      setBulkMessage({ type: "error", text: "Unsupported file type. Upload CSV or Excel files." });
      return;
    }

    setFile(selected);
    setBulkMessage({ type: "", text: "" });
  };

  const handleBulkUpload = async () => {
    if (!file) {
      setBulkMessage({ type: "error", text: "Please select a file first." });
      return;
    }

    try {
      setBulkLoading(true);
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/timeslot/bulk", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!data.success) {
        setBulkMessage({ type: "error", text: data.msg || "Bulk upload failed" });
        return;
      }

      setBulkMessage({ type: "success", text: "Time slots uploaded successfully" });
      setFile(null);
      const input = document.getElementById("timeslot-file-upload") as HTMLInputElement | null;
      if (input) input.value = "";
      router.push("/dashboard/timeslots");
    } catch (error) {
      setBulkMessage({ type: "error", text: "Bulk upload failed. Please try again." });
    } finally {
      setBulkLoading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = `label,durationMinutes,order,isFree
09:00 - 10:00,60,1,false
10:00 - 10:15,15,2,true
10:15 - 11:15,60,3,false`;

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sample-timeslots.csv";
    anchor.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <PermissionGuard requiredPermissions={permission}>
      <div className="max-w-3xl mx-auto p-6 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>{isCreateMode ? "Create Time Slot" : "Update Time Slot"}</CardTitle>
            <CardDescription>
              {isCreateMode
                ? "Define a slot that can be used in timetables"
                : "Modify the selected time slot"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {initialLoading ? (
              <div className="py-12 flex justify-center">
                <LoadingComponent size="8" />
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="label">Label</Label>
                    <Input
                      id="label"
                      name="label"
                      value={formData.label}
                      onChange={handleInputChange}
                      placeholder="e.g. 09:00 - 10:00"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="durationMinutes">Duration (minutes)</Label>
                    <Input
                      id="durationMinutes"
                      name="durationMinutes"
                      type="number"
                      min={1}
                      value={formData.durationMinutes}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="order">Order</Label>
                    <Input
                      id="order"
                      name="order"
                      type="number"
                      min={0}
                      value={formData.order}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Mark as break</Label>
                    <div className="flex items-center space-x-2 rounded-md border px-3 py-2">
                      <Checkbox
                        id="isFree"
                        checked={formData.isFree}
                        onCheckedChange={(checked) =>
                          setFormData((prev) => ({ ...prev, isFree: Boolean(checked) }))
                        }
                      />
                      <Label htmlFor="isFree" className="cursor-pointer">
                        This slot is a break / free period
                      </Label>
                    </div>
                  </div>
                </div>

                {status.text && (
                  <Alert className={status.type === "success" ? "border-green-600 bg-green-50" : undefined}>
                    <AlertDescription>{status.text}</AlertDescription>
                  </Alert>
                )}

                <Button className="w-full" onClick={handleSubmit} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : isCreateMode ? (
                    "Create Time Slot"
                  ) : (
                    "Update Time Slot"
                  )}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {isCreateMode && (
          <>
            <Separator />
            <Card>
              <CardHeader>
                <CardTitle>Bulk Upload Time Slots</CardTitle>
                <CardDescription>Upload multiple slots via CSV or Excel</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-neutral-700 mt-0.5 shrink-0" />
                    <div className="text-sm text-neutral-700">
                      <p className="font-medium mb-1">File Requirements:</p>
                      <p className="text-neutral-600">
                        CSV or Excel file with columns: label, durationMinutes, order, isFree
                      </p>
                    </div>
                  </div>
                </div>

                <Label htmlFor="timeslot-file-upload" className="cursor-pointer block">
                  <div className="border-2 border-dashed border-neutral-300 rounded-lg p-8 hover:border-neutral-400 hover:bg-neutral-50 transition-colors">
                    <div className="text-center">
                      <Upload className="mx-auto h-12 w-12 text-neutral-400" />
                      <p className="mt-2 text-sm text-neutral-600">
                        {file ? (
                          <span className="font-medium text-neutral-900">{file.name}</span>
                        ) : (
                          <>Click to upload or drag and drop</>
                        )}
                      </p>
                      <p className="text-xs text-neutral-500 mt-1">CSV, XLSX or XLS (MAX. 10MB)</p>
                    </div>
                  </div>
                  <Input
                    id="timeslot-file-upload"
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </Label>

                {bulkMessage.text && (
                  <Alert
                    className={
                      bulkMessage.type === "success"
                        ? "border-green-600 bg-green-50"
                        : "border-red-600 bg-red-50"
                    }
                  >
                    <AlertDescription
                      className={bulkMessage.type === "success" ? "text-green-800" : "text-red-800"}
                    >
                      {bulkMessage.text}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    onClick={handleBulkUpload}
                    disabled={!file || bulkLoading}
                    className="flex-1"
                  >
                    {bulkLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-4 w-4" /> Upload Slots
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={downloadSampleCSV}>
                    <Download className="mr-2 h-4 w-4" /> Sample File
                  </Button>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <FileSpreadsheet className="mr-2 h-4 w-4" /> Format Guide
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-xl">
                      <DialogHeader>
                        <DialogTitle>Required Format</DialogTitle>
                        <DialogDescription>Ensure your file follows this structure.</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 text-sm">
                        <div className="border border-neutral-200 rounded-lg overflow-hidden">
                          <table className="w-full text-sm">
                            <thead className="bg-neutral-50">
                              <tr className="border-b border-neutral-200">
                                <th className="text-left py-3 px-4 font-semibold text-neutral-900">Column</th>
                                <th className="text-left py-3 px-4 font-semibold text-neutral-900">Type</th>
                                <th className="text-left py-3 px-4 font-semibold text-neutral-900">Example</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white">
                              <tr className="border-b border-neutral-100">
                                <td className="py-3 px-4 font-mono text-neutral-900">label</td>
                                <td className="py-3 px-4 text-neutral-600">Text (unique)</td>
                                <td className="py-3 px-4 text-neutral-600">09:00 - 10:00</td>
                              </tr>
                              <tr className="border-b border-neutral-100">
                                <td className="py-3 px-4 font-mono text-neutral-900">durationMinutes</td>
                                <td className="py-3 px-4 text-neutral-600">Number (&gt;=1)</td>
                                <td className="py-3 px-4 text-neutral-600">60</td>
                              </tr>
                              <tr className="border-b border-neutral-100">
                                <td className="py-3 px-4 font-mono text-neutral-900">order</td>
                                <td className="py-3 px-4 text-neutral-600">Number (&gt;=0)</td>
                                <td className="py-3 px-4 text-neutral-600">1</td>
                              </tr>
                              <tr>
                                <td className="py-3 px-4 font-mono text-neutral-900">isFree</td>
                                <td className="py-3 px-4 text-neutral-600">Boolean (true/false)</td>
                                <td className="py-3 px-4 text-neutral-600">false</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <div>
                          <p className="font-semibold mb-2">Sample CSV</p>
                          <div className="bg-neutral-900 text-neutral-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                            <pre>
                              label,durationMinutes,order,isFree{"\n"}
                              09:00 - 10:00,60,1,false{"\n"}
                              10:00 - 10:15,15,2,true
                            </pre>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </PermissionGuard>
  );
};

export default TimeslotFormPage;

