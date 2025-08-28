import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { 
  Search, 
  Download, 
  Trash2, 
  FileText, 
  Eye,
  Upload,
  Edit,
  FileSpreadsheet
} from 'lucide-react';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { ReceiptData, CURRENCIES } from '../App';

interface ReceiptTableProps {
  receipts: ReceiptData[];
  onDelete: (id: string) => void;
  onReprint: (receipt: ReceiptData) => void;
  onEdit: (receipt: ReceiptData) => void;
  onExport: () => void;
  onBulkUpload: (file: File) => void;
  onDownloadTemplate: () => void;
}

export default function ReceiptTable({ 
  receipts, 
  onDelete, 
  onReprint, 
  onEdit,
  onExport, 
  onBulkUpload,
  onDownloadTemplate
}: ReceiptTableProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);

  const filteredReceipts = receipts.filter(receipt =>
    receipt.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.currency?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onBulkUpload(file);
      event.target.value = ''; // Reset input
    }
  };

  const formatAmount = (amount: string, currencyCode: string) => {
    const num = parseFloat(amount);
    if (isNaN(num)) return amount;
    
    const currency = CURRENCIES.find(c => c.code === currencyCode);
    const symbol = currency?.symbol || currencyCode;
    return `${symbol} ${num.toFixed(2)}`;
  };

  const getCurrencyBadgeColor = (currencyCode: string) => {
    const colors: Record<string, string> = {
      'ZMW': 'bg-orange-100 text-orange-800',
      'USD': 'bg-green-100 text-green-800',
      'EUR': 'bg-blue-100 text-blue-800',
      'GBP': 'bg-purple-100 text-purple-800',
      'INR': 'bg-yellow-100 text-yellow-800',
    };
    return colors[currencyCode] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Receipt Records ({receipts.length})
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search receipts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              
              {/* Template Download Button */}
              <Button onClick={onDownloadTemplate} variant="outline" size="sm">
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Download Template
              </Button>
              
              {/* Bulk Upload Button */}
              <div className="relative">
                <Button variant="outline" size="sm" onClick={() => document.getElementById('bulk-upload')?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Bulk Upload
                </Button>
                <input
                  id="bulk-upload"
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              
              {/* Export Button */}
              <Button onClick={onExport} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Excel
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Bulk Upload Instructions */}
          {receipts.length === 0 && (
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="font-medium text-blue-900 mb-2">Getting Started with Bulk Upload</h3>
              <div className="text-sm text-blue-700 space-y-1">
                <p>1. Click "Download Template" to get the Excel template</p>
                <p>2. Fill in your data (Receipt numbers will be auto-generated)</p>
                <p>3. Save the file and use "Bulk Upload" to import your receipts</p>
                <p className="font-medium">Required fields: Name, Amount. Optional: Address, Mobile, Purpose, Currency</p>
              </div>
            </div>
          )}

          {filteredReceipts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              {searchTerm ? 'No receipts found matching your search.' : receipts.length === 0 ? 'No receipts generated yet. Create your first receipt or use bulk upload.' : 'No receipts found.'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Receipt #</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredReceipts.map((receipt) => (
                    <TableRow key={receipt.id}>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {receipt.receiptNumber}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{receipt.name}</div>
                          <div className="text-sm text-gray-500">{receipt.mobile}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {receipt.purpose}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-green-600">
                          {formatAmount(receipt.amount, receipt.currency || 'ZMW')}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={getCurrencyBadgeColor(receipt.currency || 'ZMW')}>
                          {receipt.currency || 'ZMW'}
                        </Badge>
                      </TableCell>
                      <TableCell>{receipt.date}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedReceipt(receipt)}
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onEdit(receipt)}
                            title="Edit Receipt"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onReprint(receipt)}
                            title="Print Receipt"
                          >
                            <FileText className="h-4 w-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button size="sm" variant="outline" title="Delete Receipt">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Receipt</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete receipt {receipt.receiptNumber}? 
                                  This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => onDelete(receipt.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Receipt Details Modal */}
      {selectedReceipt && (
        <AlertDialog open={!!selectedReceipt} onOpenChange={() => setSelectedReceipt(null)}>
          <AlertDialogContent className="max-w-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Receipt Details</AlertDialogTitle>
            </AlertDialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium">Receipt Number</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.receiptNumber}</p>
                </div>
                <div>
                  <h4 className="font-medium">Date</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.date}</p>
                </div>
                <div>
                  <h4 className="font-medium">Name</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.name}</p>
                </div>
                <div>
                  <h4 className="font-medium">Mobile</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.mobile}</p>
                </div>
                <div className="col-span-2">
                  <h4 className="font-medium">Address</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.address}</p>
                </div>
                <div>
                  <h4 className="font-medium">Purpose</h4>
                  <p className="text-sm text-gray-600">{selectedReceipt.purpose}</p>
                </div>
                <div>
                  <h4 className="font-medium">Amount</h4>
                  <p className="text-sm text-gray-600">
                    {formatAmount(selectedReceipt.amount, selectedReceipt.currency || 'ZMW')}
                  </p>
                </div>
                <div>
                  <h4 className="font-medium">Currency</h4>
                  <div className="flex items-center gap-2">
                    <Badge className={getCurrencyBadgeColor(selectedReceipt.currency || 'ZMW')}>
                      {selectedReceipt.currency || 'ZMW'}
                    </Badge>
                    <span className="text-sm text-gray-500">
                      {CURRENCIES.find(c => c.code === (selectedReceipt.currency || 'ZMW'))?.name}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel>Close</AlertDialogCancel>
              <AlertDialogAction onClick={() => onEdit(selectedReceipt)}>
                Edit Receipt
              </AlertDialogAction>
              <AlertDialogAction onClick={() => onReprint(selectedReceipt)}>
                Print Receipt
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}