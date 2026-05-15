import React from 'react';
import { 
  ToastMessage, 
  showSuccessToast, 
  showInfoToast, 
  showWarningToast, 
  showErrorToast 
} from '../../components/ui/Toast';

const ToastDemo = () => {
  return (
    <div className="p-8 space-y-8 min-h-screen bg-blue-10 flex flex-col items-center">
      <div className="text-center max-w-2xl w-full bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h1 className="text-2xl font-bold text-[#262626] mb-2">Toast Component Demo</h1>
        <p className="text-[#808080] mb-8">Test the newly created shared Toast components matching Figma designs. Click the buttons or view the static designs below.</p>

        {/* Buttons to trigger toasts */}
        <div className="space-y-4 w-full flex flex-col items-center mb-10 pb-8 border-b border-gray-100">
          <button
            onClick={() => showSuccessToast("Success Message", "This is a success message body text")}
            className="w-64 py-3 px-4 bg-green-500 hover:bg-green-600 text-white rounded-md font-medium transition-colors"
          >
            Show Success Toast
          </button>

          <button
            onClick={() => showInfoToast("Information Message", "This is a information message body text")}
            className="w-64 py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-md font-medium transition-colors"
          >
            Show Info Toast
          </button>

          <button
            onClick={() => showWarningToast("Warning Message", "This is a warning message body text")}
            className="w-64 py-3 px-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md font-medium transition-colors"
          >
            Show Warning Toast
          </button>

          <button
            onClick={() => showErrorToast("Error Message", "This is a error message body text")}
            className="w-64 py-3 px-4 bg-red-500 hover:bg-red-600 text-white rounded-md font-medium transition-colors"
          >
            Show Error Toast
          </button>
        </div>

        {/* Static rendering of toasts without clicks */}
        <div className="space-y-6 w-full flex flex-col items-center p-6 bg-black rounded relative">
          
          <h2 className="text-white font-medium mb-2 opacity-80">Static Design Previews</h2>

          <ToastMessage 
            type="success" 
            title="Success Message" 
            description="This is a success message body text" 
          />

          <ToastMessage 
            type="info" 
            title="Information Message" 
            description="This is a information message body text" 
          />

          <ToastMessage 
            type="warning" 
            title="Warning Message" 
            description="This is a warning message body text" 
          />

          <ToastMessage 
            type="error" 
            title="Error Message" 
            description="This is a error message body text" 
          />
        </div>
      </div>

      <div className="w-full max-w-2xl mt-8 p-6 bg-white rounded-lg shadow-sm border border-gray-100">
        <h2 className="text-[13px] font-bold text-[#1B6498] uppercase tracking-wider mb-4">Props Reference</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] text-left border-collapse">
            <thead>
              <tr>
                <th className="p-2 bg-[#1B6498] text-white font-semibold">Prop</th>
                <th className="p-2 bg-[#1B6498] text-white font-semibold">Type</th>
                <th className="p-2 bg-[#1B6498] text-white font-semibold">Default</th>
                <th className="p-2 bg-[#1B6498] text-white font-semibold">Description</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[#D9D9D9]">
                <td className="p-2 bg-[#F7F7F7]"><code>type</code></td>
                <td className="p-2 text-[#808080]">success | info | warning | error</td>
                <td className="p-2">—</td>
                <td className="p-2 text-[#4D4D4D]">Controls the background color and icon.</td>
              </tr>
              <tr className="border-b border-[#D9D9D9]">
                <td className="p-2 bg-[#F7F7F7]"><code>title</code></td>
                <td className="p-2 text-[#808080]">string</td>
                <td className="p-2">—</td>
                <td className="p-2 text-[#4D4D4D]">Main headline of the toast.</td>
              </tr>
              <tr>
                <td className="p-2 bg-[#F7F7F7]"><code>description</code></td>
                <td className="p-2 text-[#808080]">string</td>
                <td className="p-2">—</td>
                <td className="p-2 text-[#4D4D4D]">Information body text below the title.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ToastDemo;
