import { useState, useEffect, useRef } from 'react';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';
import ReceiptForm from './components/ReceiptForm';
import ReceiptTable from './components/ReceiptTable';
import ReceiptPDF from './components/ReceiptPDF';
import Settings, { OrganizationSettings } from './components/Settings';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Button } from './components/ui/button';
import { FileText, Table, Download, Settings as SettingsIcon, Edit } from 'lucide-react';
import * as XLSX from 'xlsx';

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  subunit: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'ZMW', name: 'Kwacha', symbol: 'ZMW', subunit: 'Ngwee' },
  { code: 'USD', name: 'Dollar', symbol: '$', subunit: 'Cents' },
  { code: 'EUR', name: 'Euro', symbol: '€', subunit: 'Cents' },
  { code: 'GBP', name: 'Pound', symbol: '£', subunit: 'Pence' },
  { code: 'INR', name: 'Rupee', symbol: '₹', subunit: 'Paisa' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', subunit: 'Cents' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', subunit: 'Cents' },
  { code: 'JPY', name: 'Yen', symbol: '¥', subunit: 'Sen' },
  { code: 'CNY', name: 'Yuan', symbol: '¥', subunit: 'Jiao' },
];

export interface ReceiptData {
  id: string;
  name: string;
  address: string;
  mobile: string;
  purpose: string;
  amount: string;
  currency: string;
  receiptNumber: string;
  date: string;
}

const DEFAULT_SETTINGS: OrganizationSettings = {
  logo: null,
  organizationName: 'Jain Association of Zambia',
  organizationAddress: 'Jain Temple, C/O Karan Group, Roma, Lusaka, Zambia',
  organizationSubtitle: 'Receipt Generator & Management System',
  receiptPrefix: 'JAZ'
};

export default function App() {
  const [receipts, setReceipts] = useState<ReceiptData[]>([]);
  const [currentReceipt, setCurrentReceipt] = useState<ReceiptData | null>(null);
  const [editingReceipt, setEditingReceipt] = useState<ReceiptData | null>(null);
  const [activeTab, setActiveTab] = useState('form');
  const [settings, setSettings] = useState<OrganizationSettings>(DEFAULT_SETTINGS);
  const printRef = useRef<HTMLDivElement>(null);

  // Load data from localStorage on mount
  useEffect(() => {
    // Load receipts
    const savedReceipts = localStorage.getItem('jaz-receipts');
    if (savedReceipts) {
      try {
        const parsedReceipts = JSON.parse(savedReceipts);
        // Add default currency for existing receipts that don't have it
        const receiptsWithCurrency = parsedReceipts.map((receipt: any) => ({
          ...receipt,
          currency: receipt.currency || 'ZMW' // Default to ZMW for backward compatibility
        }));
        setReceipts(receiptsWithCurrency);
      } catch (error) {
        console.error('Error loading receipts:', error);
      }
    }

    // Load settings
    const savedSettings = localStorage.getItem('jaz-settings');
    if (savedSettings) {
      try {
        const parsedSettings = JSON.parse(savedSettings);
        setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings });
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  // Save receipts to localStorage whenever receipts change
  useEffect(() => {
    localStorage.setItem('jaz-receipts', JSON.stringify(receipts));
  }, [receipts]);

  // Save settings to localStorage whenever settings change
  useEffect(() => {
    localStorage.setItem('jaz-settings', JSON.stringify(settings));
  }, [settings]);

  const generateReceiptNumber = (): string => {
    const count = receipts.length + 1;
    return `${settings.receiptPrefix}${1000 + count}`;
  };

  const handleSubmitReceipt = (newReceipt: ReceiptData) => {
    setReceipts(prev => [...prev, newReceipt]);
    setCurrentReceipt(newReceipt);
    setActiveTab('print');
    toast.success(`Receipt ${newReceipt.receiptNumber} generated successfully!`);
  };

  const handleUpdateReceipt = (updatedReceipt: ReceiptData) => {
    setReceipts(prev => prev.map(r => r.id === updatedReceipt.id ? updatedReceipt : r));
    setCurrentReceipt(updatedReceipt);
    setEditingReceipt(null);
    setActiveTab('print');
    toast.success(`Receipt ${updatedReceipt.receiptNumber} updated successfully!`);
  };

  const handleEditReceipt = (receipt: ReceiptData) => {
    setEditingReceipt(receipt);
    setActiveTab('form');
  };

  const handleCancelEdit = () => {
    setEditingReceipt(null);
  };

  const handleDeleteReceipt = (id: string) => {
    const receipt = receipts.find(r => r.id === id);
    setReceipts(prev => prev.filter(r => r.id !== id));
    
    // Clear current receipt if it's the one being deleted
    if (currentReceipt?.id === id) {
      setCurrentReceipt(null);
    }
    
    // Clear editing receipt if it's the one being deleted
    if (editingReceipt?.id === id) {
      setEditingReceipt(null);
    }
    
    toast.success(`Receipt ${receipt?.receiptNumber} deleted successfully!`);
  };

  const handleReprintReceipt = (receipt: ReceiptData) => {
    setCurrentReceipt(receipt);
    setActiveTab('print');
    toast.info(`Receipt ${receipt.receiptNumber} ready for printing`);
  };

  const handleSettingsChange = (newSettings: OrganizationSettings) => {
    setSettings(newSettings);
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printContent = printRef.current.cloneNode(true) as HTMLElement;
      printContent.classList.add('print-area');
      
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>Receipt ${currentReceipt?.receiptNumber}</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
                .print-area { width: 100%; }
                @media print {
                  body { margin: 0; padding: 0; }
                  @page { margin: 0.5in; size: A4; }
                }
              </style>
            </head>
            <body>
              ${printContent.outerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const handleDownloadTemplate = () => {
    try {
      // Create template data with headers and sample row
      const templateData = [
        {
          'Name': 'John Doe',
          'Address': '123 Main Street, Lusaka, Zambia',
          'Mobile': '+260 97 123 4567',
          'Donation Purpose': 'Annual Membership',
          'Amount': '100.00',
          'Currency': 'ZMW'
        },
        {
          'Name': 'Jane Smith',
          'Address': '456 Church Road, Kitwe, Zambia',
          'Mobile': '+260 96 987 6543',
          'Donation Purpose': 'Jivdaya',
          'Amount': '250.50',
          'Currency': 'USD'
        }
      ];

      // Create instructions sheet
      const instructionsData = [
        { 'Field': 'Name', 'Description': 'Full name of the donor (Required)', 'Example': 'John Doe' },
        { 'Field': 'Address', 'Description': 'Complete address of the donor (Required)', 'Example': '123 Main Street, Lusaka, Zambia' },
        { 'Field': 'Mobile', 'Description': 'Mobile phone number (Required)', 'Example': '+260 97 123 4567' },
        { 'Field': 'Donation Purpose', 'Description': 'Purpose of donation. Use: Annual Membership, Jivdaya, Anukampa, Mahavir Janma Kalyanak, Pratishtha Mahotsav, or custom text (Required)', 'Example': 'Annual Membership' },
        { 'Field': 'Amount', 'Description': 'Donation amount in numbers only (Required)', 'Example': '100.00' },
        { 'Field': 'Currency', 'Description': 'Currency code: ZMW, USD, EUR, GBP, INR, AUD, CAD, JPY, CNY (Required)', 'Example': 'ZMW' },
        { 'Field': '', 'Description': '', 'Example': '' },
        { 'Field': 'IMPORTANT NOTES:', 'Description': '', 'Example': '' },
        { 'Field': '• Receipt Number', 'Description': 'Will be auto-generated (do not include)', 'Example': `${settings.receiptPrefix}1001, ${settings.receiptPrefix}1002, etc.` },
        { 'Field': '• Date', 'Description': 'Will be auto-generated (do not include)', 'Example': 'Current date will be used' },
        { 'Field': '• Required Fields', 'Description': 'Name and Amount are mandatory', 'Example': 'Empty rows will be skipped' },
        { 'Field': '• Delete Sample Rows', 'Description': 'Remove the sample data before uploading', 'Example': 'Keep only your actual data' }
      ];

      // Create workbook with multiple sheets
      const workbook = XLSX.utils.book_new();
      
      // Add template sheet
      const templateSheet = XLSX.utils.json_to_sheet(templateData);
      XLSX.utils.book_append_sheet(workbook, templateSheet, 'Bulk Upload Template');
      
      // Add instructions sheet
      const instructionsSheet = XLSX.utils.json_to_sheet(instructionsData);
      XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions');

      // Style the template sheet headers
      const templateRange = XLSX.utils.decode_range(templateSheet['!ref'] || 'A1');
      for (let col = templateRange.s.c; col <= templateRange.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
        if (!templateSheet[cellAddress]) continue;
        templateSheet[cellAddress].s = {
          font: { bold: true },
          fill: { fgColor: { rgb: "FFF2CC" } }
        };
      }

      // Set column widths for template sheet
      templateSheet['!cols'] = [
        { width: 20 }, // Name
        { width: 40 }, // Address
        { width: 18 }, // Mobile
        { width: 25 }, // Donation Purpose
        { width: 12 }, // Amount
        { width: 10 }  // Currency
      ];

      // Set column widths for instructions sheet
      instructionsSheet['!cols'] = [
        { width: 20 }, // Field
        { width: 60 }, // Description
        { width: 25 }  // Example
      ];
      
      const fileName = `${settings.receiptPrefix}_Bulk_Upload_Template.xlsx`;
      XLSX.writeFile(workbook, fileName);
      
      toast.success('Template downloaded successfully! Check the Instructions sheet for guidance.');
    } catch (error) {
      toast.error('Failed to download template');
      console.error('Template download error:', error);
    }
  };

  const handleExportExcel = () => {
    try {
      const exportData = receipts.map(receipt => {
        const currency = CURRENCIES.find(c => c.code === receipt.currency);
        return {
          'Receipt Number': receipt.receiptNumber,
          'Name': receipt.name,
          'Address': receipt.address,
          'Mobile': receipt.mobile,
          'Donation Purpose': receipt.purpose,
          'Amount': receipt.amount,
          'Currency': receipt.currency,
          'Currency Symbol': currency?.symbol || receipt.currency,
          'Date': receipt.date
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Receipts');
      
      const fileName = `${settings.receiptPrefix}_Receipts_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);
      
      toast.success('Receipts exported to Excel successfully!');
    } catch (error) {
      toast.error('Failed to export receipts');
      console.error('Export error:', error);
    }
  };

  const handleBulkUpload = async (file: File) => {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      let successCount = 0;
      const newReceipts: ReceiptData[] = [];
      const errors: string[] = [];

      for (const [index, row] of jsonData.entries()) {
        try {
          const rowData = row as any;
          
          // Extract data with flexible column name matching
          const name = String(rowData['Name'] || rowData['name'] || '').trim();
          const address = String(rowData['Address'] || rowData['address'] || '').trim();
          const mobile = String(rowData['Mobile'] || rowData['mobile'] || '').trim();
          const purpose = String(rowData['Donation Purpose'] || rowData['purpose'] || rowData['Purpose'] || '').trim();
          const amount = String(rowData['Amount'] || rowData['amount'] || '').trim();
          const currency = String(rowData['Currency'] || rowData['currency'] || 'ZMW').trim().toUpperCase();

          // Validate required fields
          if (!name) {
            errors.push(`Row ${index + 2}: Name is required`);
            continue;
          }
          if (!amount || isNaN(Number(amount))) {
            errors.push(`Row ${index + 2}: Valid amount is required`);
            continue;
          }

          // Validate currency
          if (!CURRENCIES.find(c => c.code === currency)) {
            errors.push(`Row ${index + 2}: Invalid currency "${currency}". Use: ${CURRENCIES.map(c => c.code).join(', ')}`);
            continue;
          }

          const receipt: ReceiptData = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name,
            address: address || '',
            mobile: mobile || '',
            purpose: purpose || 'General Donation',
            amount,
            currency,
            receiptNumber: `${settings.receiptPrefix}${1000 + receipts.length + successCount + 1}`,
            date: new Date().toLocaleDateString('en-GB')
          };

          newReceipts.push(receipt);
          successCount++;
        } catch (error) {
          errors.push(`Row ${index + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }

      // Show results
      if (newReceipts.length > 0) {
        setReceipts(prev => [...prev, ...newReceipts]);
        toast.success(`${successCount} receipts uploaded successfully!`);
        setActiveTab('table');
      }

      if (errors.length > 0) {
        const errorMessage = errors.slice(0, 5).join('\n') + (errors.length > 5 ? `\n... and ${errors.length - 5} more errors` : '');
        toast.error(`Upload completed with errors:\n${errorMessage}`);
      }

      if (newReceipts.length === 0 && errors.length === 0) {
        toast.error('No valid receipts found in the file. Please check the template format.');
      }
    } catch (error) {
      toast.error('Failed to process Excel file. Please ensure it matches the template format.');
      console.error('Bulk upload error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="w-20 h-20 mx-auto mb-4">
            {settings.logo ? (
              <img
                src={settings.logo}
                alt="Organization Logo"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold text-2xl">{settings.receiptPrefix}</span>
              </div>
            )}
          </div>
          <h1 className="text-3xl font-bold text-orange-700 mb-2">
            {settings.organizationName}
          </h1>
          <p className="text-gray-600">{settings.organizationSubtitle}</p>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="form" className="flex items-center gap-2">
              {editingReceipt ? <Edit className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
              {editingReceipt ? 'Edit Receipt' : 'Generate Receipt'}
            </TabsTrigger>
            <TabsTrigger value="table" className="flex items-center gap-2">
              <Table className="h-4 w-4" />
              Manage Receipts ({receipts.length})
            </TabsTrigger>
            <TabsTrigger value="print" disabled={!currentReceipt} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Print Receipt
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <SettingsIcon className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Form Tab */}
          <TabsContent value="form" className="flex justify-center">
            <ReceiptForm 
              onSubmit={handleSubmitReceipt}
              onUpdate={handleUpdateReceipt}
              nextReceiptNumber={generateReceiptNumber()}
              editingReceipt={editingReceipt}
              onCancelEdit={handleCancelEdit}
            />
          </TabsContent>

          {/* Table Tab */}
          <TabsContent value="table">
            <ReceiptTable
              receipts={receipts}
              onDelete={handleDeleteReceipt}
              onReprint={handleReprintReceipt}
              onEdit={handleEditReceipt}
              onExport={handleExportExcel}
              onBulkUpload={handleBulkUpload}
              onDownloadTemplate={handleDownloadTemplate}
            />
          </TabsContent>

          {/* Print Tab */}
          <TabsContent value="print">
            {currentReceipt ? (
              <div className="space-y-4">
                <div className="flex justify-center gap-4 mb-6">
                  <Button onClick={handlePrint} size="lg">
                    <Download className="h-4 w-4 mr-2" />
                    Print Receipt
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => handleEditReceipt(currentReceipt)}
                  >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Receipt
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setActiveTab('form')}
                  >
                    Generate New Receipt
                  </Button>
                </div>
                <div className="flex justify-center">
                  <div className="border border-gray-300 shadow-lg">
                    <ReceiptPDF ref={printRef} receipt={currentReceipt} settings={settings} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500 mb-4">No receipt selected for printing</p>
                <Button onClick={() => setActiveTab('form')}>
                  Generate New Receipt
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <Settings 
              settings={settings}
              onSettingsChange={handleSettingsChange}
            />
          </TabsContent>
        </Tabs>
      </div>
      
      <Toaster position="top-right" />
    </div>
  );
}