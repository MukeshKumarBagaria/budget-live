import React from 'react';
import { DataTable } from '../../components/ui/DataTable';

/**
 * DataTable Demo — Showcases the modular DataTable component
 * with various dummy data examples
 */
const DataTableDemo = () => {
    // Example 1: Budget Heads Data
    const budgetHeadsColumns = [
        { key: 'id', label: 'ID' },
        { key: 'name', label: 'Budget Head Name' },
        { key: 'code', label: 'Code' },
        { key: 'allocation', label: 'Allocation (₹)' },
        { key: 'status', label: 'Status' },
    ];

    const budgetHeadsData = [
        {
            id: 1,
            name: 'Salaries & Wages',
            code: 'BH001',
            allocation: 5000000,
            status: 'Active',
        },
        {
            id: 2,
            name: 'Office Supplies',
            code: 'BH002',
            allocation: 250000,
            status: 'Active',
        },
        {
            id: 3,
            name: 'Travel & Transport',
            code: 'BH003',
            allocation: 150000,
            status: 'Inactive',
        },
        {
            id: 4,
            name: 'Utilities',
            code: 'BH004',
            allocation: 350000,
            status: 'Active',
        },
        {
            id: 5,
            name: 'Maintenance',
            code: 'BH005',
            allocation: 200000,
            status: 'Active',
        },
    ];

    // Example 2: Request/Demand Data with Custom Rendering
    const demandColumns = [
        { key: 'reqId', label: 'Request ID' },
        { key: 'department', label: 'Department' },
        { key: 'amount', label: 'Amount (₹)' },
        { key: 'date', label: 'Date' },
        {
            key: 'approval',
            label: 'Approval Status',
            render: (value) => (
                <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    backgroundColor: value === 'Approved' ? '#d4edda' : value === 'Pending' ? '#fff3cd' : '#f8d7da',
                    color: value === 'Approved' ? '#155724' : value === 'Pending' ? '#856404' : '#721c24',
                    fontSize: '12px',
                    fontWeight: '500',
                }}>
                    {value}
                </span>
            ),
        },
    ];

    const demandData = [
        { reqId: 'REQ001', department: 'HR', amount: 75000, date: '2026-03-01', approval: 'Approved' },
        { reqId: 'REQ002', department: 'IT', amount: 125000, date: '2026-03-05', approval: 'Pending' },
        { reqId: 'REQ003', department: 'Finance', amount: 50000, date: '2026-03-10', approval: 'Approved' },
        { reqId: 'REQ004', department: 'Operations', amount: 95000, date: '2026-03-12', approval: 'Rejected' },
    ];

    // Example 3: Simple Data Table
    const employeesColumns = [
        { key: 'empId', label: 'Employee ID' },
        { key: 'name', label: 'Name' },
        { key: 'position', label: 'Position' },
        { key: 'department', label: 'Department' },
    ];

    const employeesData = [
        { empId: 'EMP001', name: 'Rajesh Kumar', position: 'Manager', department: 'Finance' },
        { empId: 'EMP002', name: 'Priya Sharma', position: 'Analyst', department: 'IT' },
        { empId: 'EMP003', name: 'Ahmad Hassan', position: 'Coordinator', department: 'HR' },
        { empId: 'EMP004', name: 'Divya Patel', position: 'Officer', department: 'Operations' },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <h1>DataTable Component Demo</h1>
            <p>Showcasing the modular DataTable component with various dummy data sets.</p>

            {/* Example 1 */}
            <section style={{ marginBottom: '40px' }}>
                <h2>Budget Heads Table</h2>
                <p>Basic table displaying budget allocation information.</p>
                <DataTable
                    columns={budgetHeadsColumns}
                    data={budgetHeadsData}
                    emptyMessage="No budget heads available."
                />
            </section>

            {/* Example 2 */}
            <section style={{ marginBottom: '40px' }}>
                <h2>Demand Requests with Custom Status Badge</h2>
                <p>Table with custom rendering using render function for status badges.</p>
                <DataTable
                    columns={demandColumns}
                    data={demandData}
                    emptyMessage="No requests available."
                />
            </section>

            {/* Example 3 */}
            <section style={{ marginBottom: '40px' }}>
                <h2>Employees Directory</h2>
                <p>Simple employee information table.</p>
                <DataTable
                    columns={employeesColumns}
                    data={employeesData}
                    emptyMessage="No employees found."
                />
            </section>

            {/* Example 4 - Empty State */}
            <section>
                <h2>Empty Data Example</h2>
                <p>Demonstrating the empty state with no data.</p>
                <DataTable
                    columns={budgetHeadsColumns}
                    data={[]}
                    emptyMessage="⚠️ No records found. Please add budget heads to continue."
                />
            </section>

            <section style={{ marginTop: '50px', padding: '24px', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #D9D9D9' }}>
                <h3 style={{ fontSize: '13px', fontWeight: 700, color: '#1B6498', textTransform: 'uppercase', marginBottom: '16px' }}>
                    Props Reference
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                        <tr>
                            <th style={{ textAlign: 'left', padding: '10px', backgroundColor: '#1B6498', color: '#fff' }}>Prop</th>
                            <th style={{ textAlign: 'left', padding: '10px', backgroundColor: '#1B6498', color: '#fff' }}>Type</th>
                            <th style={{ textAlign: 'left', padding: '10px', backgroundColor: '#1B6498', color: '#fff' }}>Default</th>
                            <th style={{ textAlign: 'left', padding: '10px', backgroundColor: '#1B6498', color: '#fff' }}>Description</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}><code>columns</code></td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>Array[]</td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>[]</td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>{`Array configuration for columns (e.g. { key: 'id', label: 'ID' }).`}</td>
                        </tr>
                        <tr>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}><code>data</code></td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>Array[]</td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>[]</td>
                            <td style={{ padding: '10px', borderBottom: '1px solid #D9D9D9' }}>Source objects mapping perfectly to the `columns` key strings.</td>
                        </tr>
                        <tr>
                            <td style={{ padding: '10px' }}><code>emptyMessage</code></td>
                            <td style={{ padding: '10px' }}>string</td>
                            <td style={{ padding: '10px' }}>"No data available"</td>
                            <td style={{ padding: '10px' }}>Fallback message shown inside bounds if length is 0.</td>
                        </tr>
                    </tbody>
                </table>
            </section>
        </div>
    );
};

export default DataTableDemo;
