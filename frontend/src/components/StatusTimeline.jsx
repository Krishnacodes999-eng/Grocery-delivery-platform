import React from 'react';
import { Package, Truck, Navigation, CheckCircle, Clock } from 'lucide-react';

const STEPS = [
  { key: 'Pending', label: 'Order Placed', icon: Clock },
  { key: 'Packed', label: 'Packed', icon: Package },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Out for Delivery', label: 'Out for Delivery', icon: Navigation },
  { key: 'Delivered', label: 'Delivered', icon: CheckCircle },
];

const StatusTimeline = ({ status }) => {
  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between relative">
        {/* Track line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-100 z-0" />
        <div
          className="absolute top-5 left-0 h-0.5 bg-brand-500 z-0 transition-all duration-700"
          style={{ width: `${currentIdx >= 0 ? (currentIdx / (STEPS.length - 1)) * 100 : 0}%` }}
        />

        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const done = idx < currentIdx;
          const active = idx === currentIdx;

          return (
            <div key={step.key} className="flex flex-col items-center z-10 flex-1">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                active
                  ? 'bg-brand-600 border-brand-600 text-white ring-4 ring-brand-100 scale-110'
                  : done
                  ? 'bg-brand-500 border-brand-500 text-white'
                  : 'bg-white border-gray-200 text-gray-300'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className={`text-xs font-semibold mt-2 text-center leading-tight ${
                active ? 'text-brand-600' : done ? 'text-gray-700' : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
