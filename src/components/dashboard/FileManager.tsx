'use client';

import { useStore, type UploadedFile } from '@/store/useStore';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Trash2,
  File,
  Image,
  FileText,
  FileCode,
  FileArchive,
  FileAudio,
  FileVideo,
  FolderOpen,
  X,
  CloudUpload,
  Loader2,
  Download,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

// Category config
const categories = [
  { value: 'design', label: 'تصميم', color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
  { value: 'script', label: 'سكريبت', color: 'text-sky-400 bg-sky-500/10 border-sky-500/20' },
  { value: 'receipt', label: 'إيصال', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { value: 'general', label: 'عام', color: 'text-muted-foreground bg-muted/30 border-border/30' },
] as const;

// Detect file icon based on MIME type
function getFileIcon(mimetype: string) {
  if (mimetype.startsWith('image/')) return { icon: Image, color: 'text-pink-400', bg: 'bg-pink-500/10' };
  if (mimetype.startsWith('video/')) return { icon: FileVideo, color: 'text-purple-400', bg: 'bg-purple-500/10' };
  if (mimetype.startsWith('audio/')) return { icon: FileAudio, color: 'text-orange-400', bg: 'bg-orange-500/10' };
  if (
    mimetype.includes('javascript') ||
    mimetype.includes('json') ||
    mimetype.includes('html') ||
    mimetype.includes('css') ||
    mimetype.includes('xml') ||
    mimetype.includes('typescript') ||
    mimetype.includes('python') ||
    mimetype.includes('php') ||
    mimetype.includes('java') ||
    mimetype.includes('csharp') ||
    mimetype.includes('go') ||
    mimetype.includes('rust') ||
    mimetype.includes('sql')
  ) {
    return { icon: FileCode, color: 'text-emerald-400', bg: 'bg-emerald-500/10' };
  }
  if (
    mimetype.includes('pdf') ||
    mimetype.includes('doc') ||
    mimetype.includes('spreadsheet') ||
    mimetype.includes('presentation') ||
    mimetype.includes('text') ||
    mimetype.includes('csv') ||
    mimetype.includes('msword') ||
    mimetype.includes('officedocument')
  ) {
    return { icon: FileText, color: 'text-sky-400', bg: 'bg-sky-500/10' };
  }
  if (
    mimetype.includes('zip') ||
    mimetype.includes('rar') ||
    mimetype.includes('tar') ||
    mimetype.includes('gz') ||
    mimetype.includes('7z') ||
    mimetype.includes('archive')
  ) {
    return { icon: FileArchive, color: 'text-amber-400', bg: 'bg-amber-500/10' };
  }
  return { icon: File, color: 'text-muted-foreground', bg: 'bg-muted/30' };
}

// Format file size
function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 بايت';
  const units = ['بايت', 'ك.ب', 'م.ب', 'ج.ب'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = parseFloat((bytes / Math.pow(k, i)).toFixed(1));
  return `${size} ${units[i]}`;
}

// Format date
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  };
  return date.toLocaleDateString('ar-EG', options);
}

// Get category display
function getCategoryDisplay(value: string) {
  const found = categories.find((c) => c.value === value);
  return found || categories[categories.length - 1]; // fallback to general
}

export default function FileManager() {
  const { token } = useStore();
  const { toast } = useToast();

  // File list
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Upload form
  const [selectedCategory, setSelectedCategory] = useState('general');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<UploadedFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Filter
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Fetch files
  const fetchFiles = useCallback(async () => {
    try {
      const res = await fetch('/api/upload', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('فشل تحميل الملفات');
      const data = await res.json();
      setFiles(data.files || []);
    } catch {
      toast({ title: 'فشل تحميل الملفات', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // Handle file selection
  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
  };

  // Handle drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  };

  // Upload file
  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('category', selectedCategory);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error('فشل رفع الملف');
      toast({ title: `تم رفع "${selectedFile.name}" بنجاح` });
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      fetchFiles();
    } catch {
      toast({ title: 'فشل رفع الملف', variant: 'destructive' });
    } finally {
      setUploading(false);
    }
  };

  // Delete file
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/upload?id=${deleteTarget.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('فشل حذف الملف');
      toast({ title: 'تم حذف الملف بنجاح' });
      setDeleteTarget(null);
      fetchFiles();
    } catch {
      toast({ title: 'فشل حذف الملف', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  // Filtered files
  const filteredFiles =
    filterCategory === 'all'
      ? files
      : files.filter((f) => f.category === filterCategory);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Upload Section */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-sky-400" />
            رفع ملف جديد
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 cursor-pointer transition-all',
                isDragging
                  ? 'border-sky-400 bg-sky-500/5'
                  : selectedFile
                    ? 'border-emerald-500/40 bg-emerald-500/5'
                    : 'border-border/50 bg-muted/10 hover:border-border hover:bg-muted/20'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0] || null)}
              />
              {selectedFile ? (
                <>
                  <div className="p-3 rounded-lg bg-emerald-500/10 mb-3">
                    <CloudUpload className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-sm font-medium text-foreground mb-1">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFileSelect(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="absolute top-3 left-3 p-1 rounded-full bg-muted/80 hover:bg-muted transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-lg bg-muted/30 mb-3">
                    <CloudUpload className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">
                    {isDragging
                      ? 'أفلت الملف هنا'
                      : 'اسحب الملف وأفلته هنا أو اضغط للاختيار'}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60">
                    جميع أنواع الملفات مقبولة
                  </p>
                </>
              )}
            </div>

            {/* Category + Upload Row */}
            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-2">
                <Label className="text-xs text-muted-foreground">التصنيف</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر التصنيف" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
                className="shrink-0"
              >
                {uploading ? (
                  <Loader2 className="w-4 h-4 animate-spin ml-2" />
                ) : (
                  <Upload className="w-4 h-4 ml-2" />
                )}
                رفع الملف
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files Grid */}
      <Card className="border-border/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-amber-400" />
              الملفات المرفوعة
              <Badge variant="secondary" className="text-xs">
                {files.length}
              </Badge>
            </CardTitle>
            {/* Category Filter */}
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-[130px] h-8 text-xs">
                <SelectValue placeholder="التصنيف" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : filteredFiles.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FolderOpen className="w-10 h-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">
                {files.length === 0
                  ? 'لم ترفع أي ملفات بعد'
                  : 'لا توجد ملفات في هذا التصنيف'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              <AnimatePresence mode="popLayout">
                {filteredFiles.map((file) => {
                  const { icon: FileIcon, color, bg } = getFileIcon(file.mimetype);
                  const catDisplay = getCategoryDisplay(file.category);

                  return (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.85 }}
                      className="group relative flex flex-col items-center rounded-xl border border-border/50 bg-muted/10 p-3 hover:bg-muted/20 hover:border-border/80 transition-all"
                    >
                      {/* File Icon */}
                      <div className={cn('p-3 rounded-lg mb-2', bg)}>
                        <FileIcon className={cn('w-6 h-6', color)} />
                      </div>

                      {/* Filename */}
                      <p className="text-xs font-medium text-center w-full truncate mb-0.5" title={file.filename}>
                        {file.filename}
                      </p>

                      {/* File Size */}
                      <p className="text-[10px] text-muted-foreground mb-1.5">
                        {formatFileSize(file.size)}
                      </p>

                      {/* Category Badge */}
                      <Badge
                        variant="outline"
                        className={cn('text-[9px] mb-1.5 border', catDisplay.color)}
                      >
                        {catDisplay.label}
                      </Badge>

                      {/* Upload Date */}
                      <p className="text-[9px] text-muted-foreground/60 mb-2">
                        {formatDate(file.createdAt)}
                      </p>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {/* Download */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-6 h-6"
                          onClick={() => {
                            const a = document.createElement('a');
                            a.href = file.filepath;
                            a.download = file.filename;
                            a.click();
                          }}
                          title="تحميل"
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                        {/* Delete */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-6 h-6 text-muted-foreground hover:text-destructive"
                          onClick={() => setDeleteTarget(file)}
                          title="حذف"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تأكيد حذف الملف</DialogTitle>
            <DialogDescription>
              هل أنت متأكد من حذف الملف "{deleteTarget?.filename}"؟ لا يمكن التراجع عن هذا الإجراء.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" disabled={deleting}>
                إلغاء
              </Button>
            </DialogClose>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin ml-2" />
              ) : (
                <Trash2 className="w-4 h-4 ml-2" />
              )}
              حذف
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
