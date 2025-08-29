import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { FirmwareUpload } from './FirmwareUpload';

interface AddDeviceTypeDialogProps {
  onDeviceTypeAdded?: () => void;
}

export function AddDeviceTypeDialog({ onDeviceTypeAdded }: AddDeviceTypeDialogProps) {
  const [open, setOpen] = useState(false);
  const [deviceType, setDeviceType] = useState('');

  const handleUploadSuccess = () => {
    setOpen(false); 
    setDeviceType(''); 
    onDeviceTypeAdded?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add Device
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Add New Device</DialogTitle>
          <DialogDescription>
            Create a new device type by uploading its first firmware version.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-2 py-4">
          <Label htmlFor="newDeviceType">New Device Type Identifier *</Label>
          <Input
            id="newDeviceType"
            placeholder="e.g., smart-thermostat (no spaces, lowercase)"
            value={deviceType}
            onChange={(e) => setDeviceType(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            This is a unique ID for your new product line. Use lowercase letters and dashes.
          </p>
        </div>

        {deviceType.trim() && (
          <>
            <hr />
            <FirmwareUpload 
              deviceType={deviceType.trim()} 
              onUploadSuccess={handleUploadSuccess} 
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}