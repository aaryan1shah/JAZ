import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';
import { Calendar, FileText, User, MapPin, Phone, DollarSign, Coins, Edit } from 'lucide-react';
import { ReceiptData, CURRENCIES } from '../App';

interface ReceiptFormProps {
  onSubmit: (data: ReceiptData) => void;
  onUpdate?: (data: ReceiptData) => void;
  nextReceiptNumber: string;
  editingReceipt?: ReceiptData | null;
  onCancelEdit?: () => void;
}

export default function ReceiptForm({ 
  onSubmit, 
  onUpdate, 
  nextReceiptNumber, 
  editingReceipt, 
  onCancelEdit 
}: ReceiptFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    mobile: '',
    purpose: '',
    amount: '',
    currency: 'ZMW' // Default to ZMW
  });

  const [customPurpose, setCustomPurpose] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const predefinedPurposes = [
    'Annual Membership',
    'Jivdaya',
    'Anukampa', 
    'Mahavir Janma Kalyanak',
    'Pratishtha Mahotsav',
    'Other'
  ];

  // Populate form when editing
  useEffect(() => {
    if (editingReceipt) {
      setFormData({
        name: editingReceipt.name,
        address: editingReceipt.address,
        mobile: editingReceipt.mobile,
        purpose: predefinedPurposes.includes(editingReceipt.purpose) ? editingReceipt.purpose : 'Other',
        amount: editingReceipt.amount,
        currency: editingReceipt.currency || 'ZMW'
      });
      
      if (!predefinedPurposes.includes(editingReceipt.purpose)) {
        setCustomPurpose(editingReceipt.purpose);
      } else {
        setCustomPurpose('');
      }
      
      setErrors({});
    } else {
      // Reset form for new receipt
      setFormData({
        name: '',
        address: '',
        mobile: '',
        purpose: '',
        amount: '',
        currency: 'ZMW'
      });
      setCustomPurpose('');
      setErrors({});
    }
  }, [editingReceipt]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.address.trim()) newErrors.address = 'Address is required';
    if (!formData.mobile.trim()) newErrors.mobile = 'Mobile number is required';
    if (!formData.purpose) newErrors.purpose = 'Donation purpose is required';
    if (formData.purpose === 'Other' && !customPurpose.trim()) {
      newErrors.purpose = 'Please specify the custom purpose';
    }
    if (!formData.amount.trim()) newErrors.amount = 'Amount is required';
    if (formData.amount && isNaN(Number(formData.amount))) {
      newErrors.amount = 'Amount must be a valid number';
    }
    if (!formData.currency) newErrors.currency = 'Currency is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const finalPurpose = formData.purpose === 'Other' ? customPurpose : formData.purpose;
    
    if (editingReceipt && onUpdate) {
      // Update existing receipt
      const updatedReceiptData: ReceiptData = {
        ...editingReceipt,
        name: formData.name,
        address: formData.address,
        mobile: formData.mobile,
        purpose: finalPurpose,
        amount: formData.amount,
        currency: formData.currency,
      };
      onUpdate(updatedReceiptData);
    } else {
      // Create new receipt
      const receiptData: ReceiptData = {
        id: Date.now().toString(),
        name: formData.name,
        address: formData.address,
        mobile: formData.mobile,
        purpose: finalPurpose,
        amount: formData.amount,
        currency: formData.currency,
        receiptNumber: nextReceiptNumber,
        date: new Date().toLocaleDateString('en-GB')
      };
      onSubmit(receiptData);
    }
    
    // Reset form only if not editing
    if (!editingReceipt) {
      setFormData({
        name: '',
        address: '',
        mobile: '',
        purpose: '',
        amount: '',
        currency: 'ZMW'
      });
      setCustomPurpose('');
      setErrors({});
    }
  };

  const handleCancel = () => {
    if (onCancelEdit) {
      onCancelEdit();
    }
  };

  const handlePurposeChange = (value: string) => {
    setFormData({ ...formData, purpose: value });
    if (value !== 'Other') {
      setCustomPurpose('');
    }
  };

  const selectedCurrency = CURRENCIES.find(c => c.code === formData.currency);
  const isEditing = !!editingReceipt;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="bg-orange-50">
        <CardTitle className="flex items-center gap-2 text-orange-700">
          {isEditing ? <Edit className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
          {isEditing ? `Edit Receipt ${editingReceipt.receiptNumber}` : 'Generate New Receipt'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className={errors.name ? 'border-red-500' : ''}
                placeholder="Enter full name"
              />
              {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="mobile" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Mobile Number *
              </Label>
              <Input
                id="mobile"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className={errors.mobile ? 'border-red-500' : ''}
                placeholder="Enter mobile number"
              />
              {errors.mobile && <p className="text-red-500 text-sm">{errors.mobile}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Address *
            </Label>
            <Textarea
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className={errors.address ? 'border-red-500' : ''}
              placeholder="Enter complete address"
              rows={2}
            />
            {errors.address && <p className="text-red-500 text-sm">{errors.address}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="purpose">Donation Purpose *</Label>
              <Select value={formData.purpose} onValueChange={handlePurposeChange}>
                <SelectTrigger className={errors.purpose ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select donation purpose" />
                </SelectTrigger>
                <SelectContent>
                  {predefinedPurposes.map((purpose) => (
                    <SelectItem key={purpose} value={purpose}>
                      {purpose}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.purpose === 'Other' && (
                <Input
                  value={customPurpose}
                  onChange={(e) => setCustomPurpose(e.target.value)}
                  placeholder="Enter custom purpose"
                  className="mt-2"
                />
              )}
              {errors.purpose && <p className="text-red-500 text-sm">{errors.purpose}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency" className="flex items-center gap-2">
                <Coins className="h-4 w-4" />
                Currency *
              </Label>
              <Select 
                value={formData.currency} 
                onValueChange={(value) => setFormData({ ...formData, currency: value })}
              >
                <SelectTrigger className={errors.currency ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{currency.symbol}</span>
                        <span>{currency.code}</span>
                        <span className="text-sm text-gray-500">({currency.name})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.currency && <p className="text-red-500 text-sm">{errors.currency}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Amount ({selectedCurrency?.symbol || formData.currency}) *
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              className={errors.amount ? 'border-red-500' : ''}
              placeholder="0.00"
            />
            {errors.amount && <p className="text-red-500 text-sm">{errors.amount}</p>}
          </div>

          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <Calendar className="h-4 w-4 text-gray-600" />
            <span className="text-sm text-gray-600">
              Receipt Number: <span className="font-medium">
                {isEditing ? editingReceipt.receiptNumber : nextReceiptNumber}
              </span>
            </span>
            <span className="text-sm text-gray-600 ml-4">
              Date: <span className="font-medium">
                {isEditing ? editingReceipt.date : new Date().toLocaleDateString('en-GB')}
              </span>
            </span>
          </div>

          <div className="flex gap-3">
            {isEditing && (
              <Button type="button" variant="outline" onClick={handleCancel} className="flex-1">
                Cancel Edit
              </Button>
            )}
            <Button 
              type="submit" 
              className={`${isEditing ? 'flex-1' : 'w-full'} bg-orange-600 hover:bg-orange-700`}
            >
              {isEditing ? 'Update Receipt' : 'Generate Receipt'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}