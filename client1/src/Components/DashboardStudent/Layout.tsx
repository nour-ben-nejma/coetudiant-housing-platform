
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar.tsx';

export default function StudentLayout() {
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    return (
        <div className="min-h-screen bg-gray-50 flex">
            <Sidebar isCollapsed={isCollapsed} onToggle={() => setIsCollapsed(!isCollapsed)} />

            <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'ml-20' : 'ml-64'}`}>
                <main className="p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
