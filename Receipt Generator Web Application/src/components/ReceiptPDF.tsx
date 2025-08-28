import { forwardRef } from 'react';
import { ReceiptData, CURRENCIES } from '../App';
import { OrganizationSettings } from './Settings';

interface ReceiptPDFProps {
  receipt: ReceiptData;
  settings: OrganizationSettings;
}

const ReceiptPDF = forwardRef<HTMLDivElement, ReceiptPDFProps>(
  ({ receipt, settings }, ref) => {
    const predefinedPurposes = [
      'Annual Membership',
      'Jivdaya', 
      'Anukampa',
      'Mahavir Janma Kalyanak',
      'Pratishtha Mahotsav'
    ];

    const numberToWords = (num: number): string => {
      const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
      const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
      const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
      const scales = ['', 'Thousand', 'Million', 'Billion'];

      if (num === 0) return 'Zero';
      
      const convertThreeDigits = (n: number): string => {
        let result = '';
        
        if (n >= 100) {
          result += ones[Math.floor(n / 100)] + ' Hundred ';
          n %= 100;
        }
        
        if (n >= 20) {
          result += tens[Math.floor(n / 10)] + ' ';
          n %= 10;
        } else if (n >= 10) {
          result += teens[n - 10] + ' ';
          return result.trim();
        }
        
        if (n > 0) {
          result += ones[n] + ' ';
        }
        
        return result.trim();
      };

      let result = '';
      let scaleIndex = 0;
      
      while (num > 0) {
        const chunk = num % 1000;
        if (chunk !== 0) {
          const chunkInWords = convertThreeDigits(chunk);
          if (scaleIndex > 0) {
            result = chunkInWords + ' ' + scales[scaleIndex] + ' ' + result;
          } else {
            result = chunkInWords + ' ' + result;
          }
        }
        num = Math.floor(num / 1000);
        scaleIndex++;
      }
      
      return result.trim();
    };

    const formatAmountInWords = (amount: string, currencyCode: string): string => {
      try {
        const num = parseFloat(amount);
        if (isNaN(num)) return 'Invalid Amount';
        
        const currency = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0];
        const wholePart = Math.floor(num);
        const decimalPart = Math.round((num - wholePart) * 100);
        
        let result = numberToWords(wholePart) + ' ' + currency.name;
        if (wholePart !== 1) {
          // Add 's' for plural (except for currencies that don't pluralize)
          if (!['JPY', 'CNY'].includes(currencyCode)) {
            if (currency.name.endsWith('s')) {
              // Already plural (e.g., "Kwacha" -> "Kwacha")
            } else if (currency.name === 'Euro') {
              result = numberToWords(wholePart) + ' Euros';
            } else if (currency.name === 'Penny') {
              result = numberToWords(wholePart) + ' Pence';
            } else {
              result = numberToWords(wholePart) + ' ' + currency.name + 's';
            }
          }
        }
        
        if (decimalPart > 0) {
          result += ' and ' + numberToWords(decimalPart) + ' ' + currency.subunit;
          if (decimalPart !== 1 && !['Pence'].includes(currency.subunit)) {
            result += 's';
          }
        }
        
        return result;
      } catch (error) {
        return 'Invalid Amount';
      }
    };

    const currency = CURRENCIES.find(c => c.code === (receipt.currency || 'ZMW')) || CURRENCIES[0];

    return (
      <div 
        ref={ref} 
        className="bg-white p-8 max-w-4xl mx-auto print:max-w-none print:p-6 print:shadow-none"
        style={{ minHeight: '297mm', width: '210mm' }}
      >
        {/* Header */}
        <div className="text-center mb-6">
          {/* Logo */}
          <div className="w-16 h-16 mx-auto mb-4">
            {settings.logo ? (
              <img
                src={settings.logo}
                alt="Organization Logo"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full bg-orange-100 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold text-xl">
                  {settings.receiptPrefix}
                </span>
              </div>
            )}
          </div>
          
          <h1 className="text-2xl font-bold text-orange-600 mb-2">
            {settings.organizationName.toUpperCase()}
          </h1>
          <p className="text-sm text-gray-600">{settings.organizationAddress}</p>
          <div className="border-t-2 border-orange-600 w-full mt-3"></div>
        </div>

        {/* Receipt Info */}
        <div className="flex justify-end mb-6">
          <div className="text-right">
            <p className="text-orange-600 font-bold">Receipt No: {receipt.receiptNumber}</p>
            <p className="text-orange-600 font-bold">Date: {receipt.date}</p>
          </div>
        </div>

        {/* Donor Information */}
        <div className="mb-6">
          <div className="bg-orange-50 border border-orange-200 p-1">
            <h2 className="text-orange-600 font-bold text-lg px-3 py-2">Donor Information</h2>
          </div>
          <div className="border border-t-0 border-orange-200">
            <div className="flex border-b border-gray-200">
              <div className="w-32 p-3 bg-gray-50 border-r border-gray-200 font-medium">Name:</div>
              <div className="flex-1 p-3">{receipt.name}</div>
            </div>
            <div className="flex border-b border-gray-200">
              <div className="w-32 p-3 bg-gray-50 border-r border-gray-200 font-medium">Address:</div>
              <div className="flex-1 p-3">{receipt.address}</div>
            </div>
            <div className="flex">
              <div className="w-32 p-3 bg-gray-50 border-r border-gray-200 font-medium">Mobile:</div>
              <div className="flex-1 p-3">{receipt.mobile}</div>
            </div>
          </div>
        </div>

        {/* Donation Purpose */}
        <div className="mb-6">
          <div className="bg-orange-50 border border-orange-200 p-1">
            <h2 className="text-orange-600 font-bold text-lg px-3 py-2">Donation Purpose</h2>
          </div>
          <div className="border border-t-0 border-orange-200 p-4">
            <div className="grid grid-cols-3 gap-4 mb-4">
              {predefinedPurposes.map((purpose) => (
                <div key={purpose} className="flex items-center space-x-2">
                  <div className="w-5 h-5 border-2 border-gray-400 flex items-center justify-center">
                    {receipt.purpose === purpose && (
                      <div className="w-3 h-3 bg-green-600 rounded-sm flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                  <span className="text-sm">{purpose}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-5 h-5 border-2 border-gray-400 flex items-center justify-center">
                {!predefinedPurposes.includes(receipt.purpose) && (
                  <div className="w-3 h-3 bg-green-600 rounded-sm flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                )}
              </div>
              <span className="text-sm">
                Other: {!predefinedPurposes.includes(receipt.purpose) ? receipt.purpose : ''}
              </span>
            </div>
          </div>
        </div>

        {/* Amount */}
        <div className="mb-6">
          <div className="flex border border-orange-200">
            <div className="bg-orange-100 p-3 font-bold text-orange-700 border-r border-orange-200">
              Amount ({currency.symbol}):
            </div>
            <div className="p-3 font-bold text-lg">
              {parseFloat(receipt.amount).toFixed(2)}
            </div>
          </div>
          <div className="mt-2">
            <p className="text-sm">
              <span className="font-medium">Amount in words:</span> {formatAmountInWords(receipt.amount, receipt.currency || 'ZMW')}
            </p>
          </div>
          <div className="mt-1">
            <p className="text-xs text-gray-500">
              Currency: {currency.code} - {currency.name}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12">
          <p className="text-xs text-gray-500 italic">
            We gratefully acknowledge your generous donation. This receipt is computer-generated and does not require a physical signature.
          </p>
        </div>
      </div>
    );
  }
);

ReceiptPDF.displayName = 'ReceiptPDF';

export default ReceiptPDF;