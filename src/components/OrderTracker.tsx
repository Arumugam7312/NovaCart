import React, { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { Package, Truck, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface OrderTrackerProps {
  orderId: string;
  initialStatus: string;
}

const statusSteps = [
  { id: 'PENDING', label: 'Order Placed', icon: Clock, color: 'bg-amber-500' },
  { id: 'SHIPPED', label: 'Shipped', icon: Truck, color: 'bg-blue-500' },
  { id: 'DELIVERED', label: 'Delivered', icon: CheckCircle, color: 'bg-green-500' },
];

export const OrderTracker: React.FC<OrderTrackerProps> = ({ orderId, initialStatus }) => {
  const [status, setStatus] = useState(initialStatus);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const socket: Socket = io();

    socket.on('connect', () => {
      setIsConnected(true);
      socket.emit('join-order', orderId);
    });

    socket.on('order-status-updated', (data: { orderId: string; status: string; updatedAt: string }) => {
      if (data.orderId === orderId) {
        setStatus(data.status);
        setLastUpdate(new Date(data.updatedAt));
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  const currentStepIndex = statusSteps.findIndex(step => step.id === status);

  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-xl shadow-indigo-600/5">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Order Tracking</h3>
          <p className="text-sm text-gray-500 mt-1 font-mono">ID: #{orderId.slice(0, 8)}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", isConnected ? "bg-green-500 animate-pulse" : "bg-red-500")} />
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
            {isConnected ? 'Live Updates Active' : 'Connecting...'}
          </span>
        </div>
      </div>

      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-5 left-5 right-5 h-0.5 bg-gray-100 -z-0" />
        <div 
          className="absolute top-5 left-5 h-0.5 bg-indigo-600 transition-all duration-1000 ease-out -z-0"
          style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
        />

        <div className="flex justify-between relative z-10">
          {statusSteps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <div key={step.id} className="flex flex-col items-center group">
                <motion.div
                  initial={false}
                  animate={{
                    scale: isCurrent ? 1.2 : 1,
                    backgroundColor: isCompleted ? 'rgb(79, 70, 229)' : 'rgb(243, 244, 246)',
                    color: isCompleted ? 'white' : 'rgb(156, 163, 175)'
                  }}
                  className={cn(
                    "w-10 h-10 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
                    isCurrent && "shadow-lg shadow-indigo-600/20 ring-4 ring-indigo-50"
                  )}
                >
                  <Icon className="w-5 h-5" />
                </motion.div>
                <div className="mt-4 text-center">
                  <p className={cn(
                    "text-xs font-bold uppercase tracking-wider transition-colors",
                    isCompleted ? "text-indigo-600" : "text-gray-400"
                  )}>
                    {step.label}
                  </p>
                  <AnimatePresence mode="wait">
                    {isCurrent && (
                      <motion.p
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        className="text-[10px] text-indigo-400 font-medium mt-1"
                      >
                        Current Status
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {status === 'CANCELLED' && (
        <div className="mt-10 p-4 bg-red-50 rounded-2xl flex items-center gap-3 border border-red-100">
          <AlertCircle className="text-red-500 w-5 h-5" />
          <p className="text-sm font-bold text-red-700">This order has been cancelled.</p>
        </div>
      )}

      {lastUpdate && (
        <div className="mt-10 pt-6 border-t border-gray-50 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-gray-400">
          <span>Last Status Update</span>
          <span>{lastUpdate.toLocaleTimeString()}</span>
        </div>
      )}
    </div>
  );
};
