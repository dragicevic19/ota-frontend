import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Cpu, ArrowRight, GitBranch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DeviceType {
  id: string; // npr. "prod-ws"
  device_id: string; // isto kao id
  name: string; // npr. "Prod Ws"
  current_firmware_version: string | null;
}

interface DeviceCardProps {
  device: DeviceType;
}

export function DeviceCard({ device }: DeviceCardProps) {
  const navigate = useNavigate();

  return (
    <Card 
      className="flex flex-col justify-between cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => navigate(`/device-type/${device.id}`)} 
    >
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-3">
          <Cpu className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold">{device.name}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 gap-4 text-sm">
          <div className="space-y-1">
            <div className="text-muted-foreground">Type Identifier</div>
            <div className="font-mono text-xs p-2 bg-muted rounded">
              {device.id}
            </div>
          </div>
          <div className="space-y-1">
            <div className="text-muted-foreground">Production Firmware Version</div>
            <div className="font-semibold text-base flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-esp32-blue" />
              {device.current_firmware_version || 'Not Set'}
            </div>
          </div>
        </div>
        
        <div className="pt-4 border-t">
           <Button 
            variant="ghost"
            className="w-full text-primary hover:text-primary gap-2"
          >
            Manage Group
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}