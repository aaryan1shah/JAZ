import { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { 
  Settings as SettingsIcon, 
  Upload, 
  Image, 
  X, 
  Save,
  RotateCcw
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export interface OrganizationSettings {
  logo: string | null;
  organizationName: string;
  organizationAddress: string;
  organizationSubtitle: string;
  receiptPrefix: string;
}

interface SettingsProps {
  settings: OrganizationSettings;
  onSettingsChange: (settings: OrganizationSettings) => void;
}

export default function Settings({ settings, onSettingsChange }: SettingsProps) {
  const [localSettings, setLocalSettings] = useState<OrganizationSettings>(settings);
  const [isDirty, setIsDirty] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSettingChange = (key: keyof OrganizationSettings, value: string) => {
    const newSettings = { ...localSettings, [key]: value };
    setLocalSettings(newSettings);
    setIsDirty(true);
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const newSettings = { ...localSettings, logo: result };
        setLocalSettings(newSettings);
        setIsDirty(true);
        toast.success('Logo uploaded successfully');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    const newSettings = { ...localSettings, logo: null };
    setLocalSettings(newSettings);
    setIsDirty(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = () => {
    onSettingsChange(localSettings);
    setIsDirty(false);
    toast.success('Settings saved successfully!');
  };

  const handleReset = () => {
    setLocalSettings(settings);
    setIsDirty(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const resetToDefaults = () => {
    const defaultSettings: OrganizationSettings = {
      logo: null,
      organizationName: 'Jain Association of Zambia',
      organizationAddress: 'Jain Temple, C/O Karan Group, Roma, Lusaka, Zambia',
      organizationSubtitle: 'Receipt Generator & Management System',
      receiptPrefix: 'JAZ'
    };
    setLocalSettings(defaultSettings);
    setIsDirty(true);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SettingsIcon className="h-5 w-5" />
            Organization Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Logo Upload Section */}
          <div className="space-y-4">
            <Label className="flex items-center gap-2">
              <Image className="h-4 w-4" />
              Organization Logo
            </Label>
            
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  {localSettings.logo ? (
                    <div className="space-y-4">
                      <div className="relative inline-block">
                        <img
                          src={localSettings.logo}
                          alt="Organization Logo"
                          className="max-w-32 max-h-32 object-contain mx-auto rounded-lg shadow-sm"
                        />
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={handleRemoveLogo}
                          className="absolute -top-2 -right-2 rounded-full w-6 h-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600">Click to replace logo</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="w-16 h-16 mx-auto bg-orange-100 rounded-full flex items-center justify-center">
                        <span className="text-orange-600 font-bold text-xl">
                          {localSettings.receiptPrefix}
                        </span>
                      </div>
                      <div>
                        <p className="text-gray-600">No logo uploaded</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Click to upload your organization logo
                        </p>
                      </div>
                    </div>
                  )}
                  
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {localSettings.logo ? 'Replace Logo' : 'Upload Logo'}
                  </Button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Supported formats: PNG, JPG, GIF. Max size: 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Organization Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="orgName">Organization Name</Label>
              <Input
                id="orgName"
                value={localSettings.organizationName}
                onChange={(e) => handleSettingChange('organizationName', e.target.value)}
                placeholder="Enter organization name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="receiptPrefix">Receipt Prefix</Label>
              <Input
                id="receiptPrefix"
                value={localSettings.receiptPrefix}
                onChange={(e) => handleSettingChange('receiptPrefix', e.target.value.toUpperCase())}
                placeholder="JAZ"
                maxLength={5}
              />
              <p className="text-xs text-gray-500">
                Used in receipt numbers (e.g., {localSettings.receiptPrefix}1001)
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgAddress">Organization Address</Label>
            <Textarea
              id="orgAddress"
              value={localSettings.organizationAddress}
              onChange={(e) => handleSettingChange('organizationAddress', e.target.value)}
              placeholder="Enter complete address"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="orgSubtitle">Subtitle/Description</Label>
            <Input
              id="orgSubtitle"
              value={localSettings.organizationSubtitle}
              onChange={(e) => handleSettingChange('organizationSubtitle', e.target.value)}
              placeholder="Receipt Generator & Management System"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap justify-between items-center pt-4 border-t">
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={resetToDefaults}
                size="sm"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset to Defaults
              </Button>
            </div>
            
            <div className="flex gap-2">
              {isDirty && (
                <Badge variant="secondary" className="mr-2">
                  Unsaved Changes
                </Badge>
              )}
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={!isDirty}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSave}
                disabled={!isDirty}
                className="bg-orange-600 hover:bg-orange-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Save Settings
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}