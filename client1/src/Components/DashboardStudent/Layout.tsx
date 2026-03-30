import React from 'react';
import { Outlet } from 'react-router-dom';

export default function StudentLayout() {
    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <main className="flex-1 w-full">
                <Outlet />
            </main>
        </div>
    );
}
