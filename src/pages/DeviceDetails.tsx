import { useState, useEffect, useCallback } from 'react'; 
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Cpu, Upload, Settings, GitBranch, History, Loader2 } from 'lucide-react';
import { FirmwareUpload } from '@/components/FirmwareUpload';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast'; 
import { API_BASE_URL } from '@/integrations/aws/urls'

interface FirmwareVersion {
  version_number: string;
  release_notes?: string;
  s3_key_firmware: string;
}

interface DeviceTypeDetailsData {
  id: string;
  name: string;
  active_deployments: {
    [group: string]: {
      version_number: string;
    }
  };
  firmware_versions: FirmwareVersion[];
}

const DeviceTypeDetails = () => {
  const { deviceTypeId } = useParams<{ deviceTypeId: string }>();
  const navigate = useNavigate();
  const { toast } = useToast(); 

  const [deviceType, setDeviceType] = useState<DeviceTypeDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);

  const fetchDeviceTypeDetails = useCallback(async () => {
    if (!deviceTypeId) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/device-types/${deviceTypeId}`);
      if (!response.ok) {
        if (response.status === 404) {
          toast({ title: "Not Found", description: "This device type does not exist.", variant: "destructive" });
          navigate('/');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setDeviceType(data);
    } catch (error) {
      console.error('Error fetching device type details:', error);
      toast({ title: "Failed to fetch data", description: "Could not load device type details.", variant: "destructive" });
    } finally {
      if (loading) setLoading(false);
    }
  }, [deviceTypeId, navigate, toast]);

  useEffect(() => {
    setLoading(true); 
    fetchDeviceTypeDetails();
  }, [fetchDeviceTypeDetails]);


  const handleUploadSuccess = () => {
    setUploadDialogOpen(false);
    fetchDeviceTypeDetails(); 
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader><CardTitle>Loading device details...</CardTitle></CardHeader>
            <CardContent><div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div></CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!deviceType) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <Card>
            <CardHeader><CardTitle>Device Type Not Found</CardTitle><CardDescription>The requested device type could not be found or failed to load.</CardDescription></CardHeader>
            <CardContent><Button onClick={() => navigate('/')} className="gap-2"><ArrowLeft className="h-4 w-4" />Back to Device Types</Button></CardContent>
          </Card>
        </div>
      </div>
    );
  }
  
  const productionVersion = deviceType.active_deployments?.production?.version_number || 'Not Deployed';

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={() => navigate('/')} className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10"><Cpu className="h-8 w-8 text-primary" /></div>
                <div>
                  <h1 className="text-3xl font-bold">{deviceType.name}</h1>
                  <p className="text-muted-foreground">Identifier: {deviceType.id}</p>
                </div>
              </div>
            </div>
            <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
              <DialogTrigger asChild><Button className="gap-2"><Upload className="h-4 w-4" />Upload Firmware</Button></DialogTrigger>
              <DialogContent className="max-w-2xl">
                <FirmwareUpload 
                  deviceType={deviceTypeId} 
                  onUploadSuccess={handleUploadSuccess} 
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Active Deployment Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Settings className="h-5 w-5 text-esp32-blue" />Active Production Deployment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <GitBranch className="h-8 w-8 text-primary" />
                <div>
                  <div className="text-sm text-muted-foreground">Current Version</div>
                  <div className="font-bold text-2xl">{productionVersion}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Firmware Version History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><History className="h-5 w-5 text-esp32-orange" />Firmware Version History</CardTitle>
              <CardDescription>All available firmware versions for the '{deviceType.name}' type.</CardDescription>
            </CardHeader>
            <CardContent>
              {deviceType.firmware_versions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No firmware has been uploaded for this type.</div>
              ) : (
                <div className="space-y-3">
                  {deviceType.firmware_versions.map((fw) => (
                    <div key={fw.version_number} className="p-4 rounded-lg border flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-lg font-semibold">{fw.version_number}</span>
                          {Object.entries(deviceType.active_deployments).map(([group, deployment]) => {
                            if (deployment.version_number === fw.version_number) {
                              if (group === 'production') {
                                return (
                                  <Badge key={group} className="bg-esp32-green text-white">
                                    Production
                                  </Badge>
                                );
                              }
                              return (
                                <Badge key={group} variant="outline" className="border-esp32-orange text-esp32-orange capitalize">
                                  {group} 
                                </Badge>
                              );
                            }
                            return null;
                          })}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{fw.release_notes || 'No description provided.'}</p>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={fw.version_number === productionVersion}
                        // onClick={() => handleDeploy(fw.version_number)} // todo: maybe add later
                      >
                        Deploy to Prod
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default DeviceTypeDetails;