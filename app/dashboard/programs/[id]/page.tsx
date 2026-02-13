"use client"
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Upload, FileSpreadsheet, AlertCircle, Plus, Loader2, Download, Edit2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { PermissionGuard } from '@/components/permission-guard';
import LoadingComponent from '@/components/ui/loading';
import { useParams } from 'next/navigation';
import { useRouter } from "next/navigation";

export default function ProgramForm() {
    const [formData, setFormData] = useState({
        programCode: '',
        programName: '',
        semester: '',
        section: '',
        department: '',
        studentCount: '',
    });
    const [file, setFile] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [loadingProgramData, setLoadingProgramData] = useState(false)
    const [bulkLoading, setBulkLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [bulkMessage, setBulkMessage] = useState({ type: '', text: '' });
    const params = useParams();
    const programId = params.id;
    const router = useRouter();

    const handleInputChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    useEffect(() => {
        if (programId && programId !== 'create') {
            fetchProgramData();
        }
    }, [programId]);

    const fetchProgramData = async () => {
        setLoadingProgramData(true);
        try {
            const response = await fetch(`/api/programs/${programId}`);
            const data = await response.json();
            if (data.success) {
                setFormData({
                    programCode: data.data.programCode,
                    programName: data.data.programName,
                    semester: data.data.semester,
                    section: data.data.section,
                    department: data.data.department,
                    studentCount: data.data.studentCount,
                });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to fetch program data' });
        } finally {
            setLoadingProgramData(false);
        }
    };

    const handleFileChange = (e: any) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            const fileType = selectedFile.name.split('.').pop()?.toLowerCase();
            if (['csv', 'xlsx', 'xls'].includes(fileType)) {
                setFile(selectedFile);
                setBulkMessage({ type: '', text: '' });
            } else {
                setBulkMessage({ type: 'error', text: 'Please upload a CSV or Excel file' });
                setFile(null);
                e.target.value = '';
            }
        }
    };

    const validateForm = () => {
        if (!formData.programCode.trim()) return 'Program code is required';
        if (!formData.programName.trim()) return 'Program name is required';
        if (!formData.semester.trim()) return 'Semester is required';
        if (!formData.section.trim()) return 'Section is required';
        if (!formData.department.trim()) return 'Department is required';
        if (!formData.studentCount || Number(formData.studentCount) < 1) return 'Student count must be at least 1';
        return null;
    };

    const handleSubmit = async () => {
        const error = validateForm();
        if (error) {
            setMessage({ type: 'error', text: error });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const method = programId != "create" ? 'PUT' : 'POST';
            const endpoint = programId != "create" ? `/api/programs/${programId}` : '/api/programs';

            const response = await fetch(endpoint, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    studentCount: Number(formData.studentCount),
                }),
            });

            const data = await response.json();

            if (data.success) {
                setMessage({ type: 'success', text: data.msg });
                if (programId != 'create') {
                    router.push('/dashboard/programs');
                } else {
                    setFormData({
                        programCode: '',
                        programName: '',
                        semester: '',
                        section: '',
                        department: '',
                        studentCount: '',
                    });
                    setMessage({ type: 'success', text: 'Program created successfully!' });

                }
            } else {
                setMessage({ type: 'success', text: data.msg });
            }
        } catch (error) {
            setMessage({ type: 'error', text: programId != "create" ? 'Failed to update program. Please try again.' : 'Failed to create program. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleBulkUpload = async () => {
        if (!file) {
            setBulkMessage({ type: 'error', text: 'Please select a file' });
            return;
        }

        setBulkLoading(true);
        setBulkMessage({ type: '', text: '' });

        try {
            const formDataObj = new FormData();
            formDataObj.append('file', file);

            const response = await fetch('/api/programs/bulk', {
                method: 'POST',
                body: formDataObj,
            });

            const data = await response.json();

            if (data.success) {
                setBulkMessage({ type: 'success', text: data.msg || 'Programs uploaded successfully!' });
                setFile(null);
                const fileInput: any = document.getElementById('file-upload');

                if (fileInput) fileInput.value = '';
                router.push('/dashboard/programs');
            } else {
                setBulkMessage({ type: 'error', text: data.msg || 'Failed to upload programs' });
            }
        } catch (error) {
            setBulkMessage({ type: 'error', text: 'Failed to upload programs. Please try again.' });
        } finally {
            setBulkLoading(false);
        }
    };

    const downloadSampleCSV = () => {
        const csvContent = `programCode,programName,semester,section,department,studentCount
CS-2024-1,Computer Science - Batch 2024,1,A,Computer Science,45
IT-2024-1,Information Technology - Batch 2024,1,B,Information Technology,40
EC-2023-3,Electronics - Batch 2023,3,A,Electronics,38`;

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'sample-programs.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    };

    return (
        <PermissionGuard requiredPermissions={programId == 'create' ? ['programs.create'] : ['programs.update']}>
            <div className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">
                <div className="max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-neutral-900 mb-2">{programId == 'create' ? 'Create New Program' : 'Update Program'}</h1>
                        <p className="text-neutral-600">{programId == "create" ? "Create a new program" : "Update program details"}</p>
                    </div>

                    {/* Single Program Creation */}
                    <Card className="mb-6 border-neutral-200 shadow-sm">
                        <CardHeader className="border-b border-neutral-200 bg-neutral-50">
                            <CardTitle className="text-xl font-semibold text-neutral-900">{programId == 'create' ? 'Create New Program' : 'Update Program'}</CardTitle>
                            <CardDescription className="text-neutral-600">{programId == "create" ? "Enter program details below" : "Update program details"}</CardDescription>
                        </CardHeader>
                        {
                            loadingProgramData ? (
                                <div><LoadingComponent size="12" /></div>
                            ) : (
                                <CardContent className="pt-6">
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="programCode" className="text-sm font-medium text-neutral-900">
                                                    Program Code <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="programCode"
                                                    name="programCode"
                                                    value={formData.programCode}
                                                    onChange={handleInputChange}
                                                    placeholder="CS-2024-1"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="programName" className="text-sm font-medium text-neutral-900">
                                                    Program Name <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="programName"
                                                    name="programName"
                                                    value={formData.programName}
                                                    onChange={handleInputChange}
                                                    placeholder="Computer Science - Batch 2024"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="semester" className="text-sm font-medium text-neutral-900">
                                                    Semester <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="semester"
                                                    name="semester"
                                                    value={formData.semester}
                                                    onChange={handleInputChange}
                                                    placeholder="1"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="section" className="text-sm font-medium text-neutral-900">
                                                    Section <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="section"
                                                    name="section"
                                                    value={formData.section}
                                                    onChange={handleInputChange}
                                                    placeholder="A"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="department" className="text-sm font-medium text-neutral-900">
                                                    Department <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="department"
                                                    name="department"
                                                    value={formData.department}
                                                    onChange={handleInputChange}
                                                    placeholder="Computer Science"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="studentCount" className="text-sm font-medium text-neutral-900">
                                                    Student Count <span className="text-red-600">*</span>
                                                </Label>
                                                <Input
                                                    id="studentCount"
                                                    name="studentCount"
                                                    type="number"
                                                    min="1"
                                                    value={formData.studentCount}
                                                    onChange={handleInputChange}
                                                    placeholder="45"
                                                    className="border-neutral-300 focus:border-neutral-900 focus:ring-neutral-900"
                                                />
                                            </div>
                                        </div>

                                        {message.text && (
                                            <Alert className={message.type === 'success' ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'}>
                                                <AlertCircle className={`h-4 w-4 ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`} />
                                                <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                                                    {message.text}
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        <Button
                                            onClick={handleSubmit}
                                            disabled={loading}
                                            className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium h-11"
                                        >
                                            {loading ? (
                                                <>
                                                    <LoadingComponent size="4" />
                                                    {programId == 'create' ? 'Creating...' : 'Updating...'}
                                                </>
                                            ) : (
                                                <>

                                                    {programId == 'create' ? <span className='flex gap-3 items-center'><Plus className="mr-2 h-4 w-4" />Create Program</span> : <span className='flex gap-3 items-center'><Edit2 className="mr-2 h-4 w-4" />Update Program</span>}
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            )
                        }
                    </Card>

                    <Separator className="my-8" />

                    {/* Bulk Upload */}
                    {
                        programId == 'create' && (
                            <Card className="border-neutral-200 shadow-sm">
                                <CardHeader className="border-b border-neutral-200 bg-neutral-50">
                                    <CardTitle className="text-xl font-semibold text-neutral-900">Bulk Upload Programs</CardTitle>
                                    <CardDescription className="text-neutral-600">Upload multiple programs via CSV or Excel</CardDescription>
                                </CardHeader>
                                <CardContent className="pt-6 space-y-4">
                                    <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                                        <div className="flex items-start gap-3">
                                            <AlertCircle className="w-5 h-5 text-neutral-700 mt-0.5 shrink-0" />
                                            <div className="text-sm text-neutral-700">
                                                <p className="font-medium mb-1">File Requirements:</p>
                                                <p className="text-neutral-600">CSV or Excel file with columns: programCode, programName, semester, section, department, studentCount</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        <Label htmlFor="file-upload" className="cursor-pointer block">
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
                                                id="file-upload"
                                                type="file"
                                                accept=".csv,.xlsx,.xls"
                                                onChange={handleFileChange}
                                                className="hidden"
                                            />
                                        </Label>

                                        {bulkMessage.text && (
                                            <Alert className={bulkMessage.type === 'success' ? 'border-green-600 bg-green-50' : 'border-red-600 bg-red-50'}>
                                                <AlertCircle className={`h-4 w-4 ${bulkMessage.type === 'success' ? 'text-green-600' : 'text-red-600'}`} />
                                                <AlertDescription className={bulkMessage.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                                                    {bulkMessage.text}
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        <div className="flex flex-col sm:flex-row gap-3">
                                            <Button
                                                onClick={handleBulkUpload}
                                                disabled={!file || bulkLoading}
                                                className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white font-medium h-11"
                                            >
                                                {bulkLoading ? (
                                                    <>
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Upload Programs
                                                    </>
                                                )}
                                            </Button>

                                            <Button
                                                onClick={downloadSampleCSV}
                                                variant="outline"
                                                className="border-neutral-300 hover:bg-neutral-50 text-neutral-900 font-medium h-11"
                                            >
                                                <Download className="mr-2 h-4 w-4" />
                                                Download Sample
                                            </Button>

                                            <Dialog>
                                                <DialogTrigger asChild>
                                                    <Button
                                                        variant="outline"
                                                        className="border-neutral-300 hover:bg-neutral-50 text-neutral-900 font-medium h-11"
                                                    >
                                                        <FileSpreadsheet className="mr-2 h-4 w-4" />
                                                        Format Guide
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
                                                    <DialogHeader>
                                                        <DialogTitle className="text-2xl font-bold text-neutral-900">File Format Guide</DialogTitle>
                                                        <DialogDescription className="text-neutral-600">
                                                            Follow these guidelines for successful bulk upload
                                                        </DialogDescription>
                                                    </DialogHeader>
                                                    <div className="space-y-6 w-full mt-4">
                                                        <div>
                                                            <h3 className="font-semibold text-lg mb-3 text-neutral-900">Required Columns</h3>
                                                            <div className="border border-neutral-200 w-full rounded-lg overflow-hidden">
                                                                <table className="w-full text-sm">
                                                                    <thead className="bg-neutral-50">
                                                                        <tr className="border-b border-neutral-200">
                                                                            <th className="text-left py-3 px-4 font-semibold text-neutral-900">Column Name</th>
                                                                            <th className="text-left py-3 px-4 font-semibold text-neutral-900">Type</th>
                                                                            <th className="text-left py-3 px-4 font-semibold text-neutral-900">Example</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="bg-white">
                                                                        <tr className="border-b border-neutral-100">
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">programCode</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Text (unique)</td>
                                                                            <td className="py-3 px-4 text-neutral-600">CS-2024-1</td>
                                                                        </tr>
                                                                        <tr className="border-b border-neutral-100">
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">programName</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Text</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Computer Science</td>
                                                                        </tr>
                                                                        <tr className="border-b border-neutral-100">
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">semester</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Text</td>
                                                                            <td className="py-3 px-4 text-neutral-600">1</td>
                                                                        </tr>
                                                                        <tr className="border-b border-neutral-100">
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">section</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Text</td>
                                                                            <td className="py-3 px-4 text-neutral-600">A</td>
                                                                        </tr>
                                                                        <tr className="border-b border-neutral-100">
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">department</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Text</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Computer Science</td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td className="py-3 px-4 font-mono text-neutral-900">studentCount</td>
                                                                            <td className="py-3 px-4 text-neutral-600">Number (≥1)</td>
                                                                            <td className="py-3 px-4 text-neutral-600">45</td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <h3 className="font-semibold text-lg mb-3 text-neutral-900">Sample CSV Format</h3>
                                                            <div className="bg-neutral-900 text-neutral-100 p-4 rounded-lg font-mono text-xs overflow-x-auto">
                                                                <pre>programCode,programName,semester,section,department,studentCount
                                                                    <br />
                                                                    CS-2024-1,Computer Science - Batch 2024,1,A,Computer Science,45
                                                                    <br />
                                                                    IT-2024-1,Information Technology - Batch 2024,1,B,Information Technology,40
                                                                    <br />
                                                                    EC-2023-3,Electronics - Batch 2023,3,A,Electronics,38</pre>
                                                            </div>
                                                        </div>

                                                        <div className="border border-neutral-200 rounded-lg p-4 bg-neutral-50">
                                                            <div className="flex items-start gap-3">
                                                                <AlertCircle className="w-5 h-5 text-neutral-700 mt-0.5 shrink-0" />
                                                                <div className="text-sm text-neutral-700">
                                                                    <p className="font-medium mb-1">Important Notes:</p>
                                                                    <ul className="list-disc list-inside space-y-1 text-neutral-600">
                                                                        <li>Program codes must be unique</li>
                                                                        <li>All fields are required</li>
                                                                        <li>Student count must be at least 1</li>
                                                                        <li>Program codes will be automatically converted to uppercase</li>
                                                                    </ul>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    }
                </div>
            </div>
        </PermissionGuard>
    );
}