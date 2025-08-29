import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { API_BASE_URL } from '@/integrations/aws/urls';


// 1. Ažuriramo props da primamo `deviceType`
interface FirmwareUploadProps {
  deviceType: string;
  onUploadSuccess?: () => void;
}

export function FirmwareUpload({ deviceType, onUploadSuccess }: FirmwareUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [version, setVersion] = useState('');
  const [description, setDescription] = useState('');
  
  // Dodajemo state za grupu u koju želimo da deploy-ujemo
  const [group, setGroup] = useState('production'); 

  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.bin')) {
        toast({ title: "Invalid file type", description: "Please select a .bin file", variant: "destructive" });
        return;
      }
      setFile(selectedFile);
    }
  };

  const handleUpload = async () => {
    // 2. Ažuriramo validaciju
    if (!file || !version.trim() || !deviceType.trim() || !group.trim()) {
      toast({ title: "Missing information", description: "Please enter a version and select a file.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    let uploadStep = 'Requesting upload URL...';

    try {
      // --- KORAK 1: Zatraži Pre-signed URL od našeg backend-a ---
      const presignedUrlResponse = await fetch(`${API_BASE_URL}/generate-upload-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceType: deviceType.trim(),
          version: version.trim(),
        }),
      });

      if (!presignedUrlResponse.ok) {
        throw new Error('Failed to get pre-signed URL from server.');
      }
      const { uploadUrl } = await presignedUrlResponse.json();

      // --- KORAK 2: Uploaduj fajl direktno na S3 koristeći dobijeni URL ---
      uploadStep = 'Uploading firmware file...';
      const s3UploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': 'application/octet-stream' },
      });

      if (!s3UploadResponse.ok) {
        throw new Error('Failed to upload file to S3.');
      }
      
      // --- KORAK 3: Obavesti naš backend da završi proces (potpisivanje i upis u bazu) ---
      uploadStep = 'Finalizing with backend (signing & deploying)...';
      const finalizeResponse = await fetch(`${API_BASE_URL}/finalize-upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceType: deviceType.trim(),
          version: version.trim(),
          group: group.trim(),
          release_notes: description.trim() || null, // Koristimo 'release_notes' umesto 'description'
        }),
      });

      if (!finalizeResponse.ok) {
        const errorData = await finalizeResponse.json();
        throw new Error(errorData.message || 'Backend failed to finalize the upload.');
      }

      toast({
        title: "Upload successful!",
        description: `Firmware ${version} deployed to '${group}' group for '${deviceType}'.`,
      });

      // Reset form
      setFile(null);
      setVersion('');
      setDescription('');
      onUploadSuccess?.();

    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: `Step: ${uploadStep} - ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    // Uklanjamo Card jer se komponenta već nalazi unutar Dialog-a koji ima svoj stil
    <div className="space-y-4 py-4">
        {/* 3. Uklanjamo polje za deviceType jer ga dobijamo preko props-a */}
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
                <Label htmlFor="version">Version *</Label>
                <Input
                    id="version"
                    placeholder="e.g., 2.1.0"
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    disabled={isUploading}
                />
            </div>
            <div className="space-y-2">
                <Label htmlFor="group">Deploy to Group *</Label>
                <Input // Ovo bi u budućnosti moglo biti <Select> komponenta
                    id="group"
                    placeholder="e.g., production, beta"
                    value={group}
                    onChange={(e) => setGroup(e.target.value)}
                    disabled={isUploading}
                />
            </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="release_notes">Release Notes</Label>
          <Textarea
            id="release_notes"
            placeholder="Describe the changes in this version..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isUploading}
            rows={4}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="file">Firmware File (.bin) *</Label>
          <div className="flex items-center gap-2">
            <Input
              id="file"
              type="file"
              accept=".bin"
              onChange={handleFileChange}
              disabled={isUploading}
              className="flex-1"
            />
            {file && (
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            )}
          </div>
          {file && (
            <div className="text-sm text-muted-foreground">
              Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </div>
          )}
        </div>

        <Button 
          onClick={handleUpload}
          disabled={isUploading || !file || !version.trim()}
          className="w-full"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Upload & Deploy
            </>
          )}
        </Button>
    </div>
  );
}