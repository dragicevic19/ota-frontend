import { useState, useEffect } from 'react';
import { DeviceCard } from '@/components/DeviceCard';
import { Cpu } from 'lucide-react';
import { API_BASE_URL } from '@/integrations/aws/urls'
import { AddDeviceTypeDialog } from '@/components/AddDeviceDialog';

interface DeviceType {
  id: string;
  device_id: string;
  name: string;
  current_firmware_version: string | null;
}

const Index = () => {
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDeviceTypes = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/device-types`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDeviceTypes(data || []);
    } catch (error: any) {
      console.error('Error fetching device types:', error);
      setDeviceTypes([{
        'id':'device type 1',
        'device_id':'test',
        'name':'test',
        'current_firmware_version': 'v0.1.1'
      }])
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeviceTypes();
  }, []);

  const handleDeviceTypeAdded = () => {
    fetchDeviceTypes();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Cpu className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">OTA Firmware Manager</h1>
                <p className="text-muted-foreground">
                  Manage firmware versions for your smart devices
                </p>
              </div>
            </div>
            <AddDeviceTypeDialog onDeviceTypeAdded={handleDeviceTypeAdded} />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <div className="text-center py-8">
            <div className="text-lg">Loading devices...</div>
          </div>
        ) : deviceTypes.length === 0 ? (
          <div className="text-center py-12">
            <Cpu className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Devices Found</h2>
            <p className="text-muted-foreground mb-6">
              Start by uploading a new firmware version for a specific device type.
            </p>
            <AddDeviceTypeDialog onDeviceTypeAdded={handleDeviceTypeAdded} />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Your Devices</h2>
              <div className="text-sm text-muted-foreground">
                {deviceTypes.length} type{deviceTypes.length !== 1 ? 's' : ''} total
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {deviceTypes.map((deviceType) => (
                <DeviceCard key={deviceType.id} device={deviceType as any} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;