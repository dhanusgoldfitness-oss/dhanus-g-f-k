import React, { useState } from 'react';
import { Card } from './ui';

interface Step {
  id: string;
  title: string;
  component: React.ReactNode;
}

interface OnboardingWizardProps {
  steps: Step[];
  onComplete: (data: any) => void;
}

export default function OnboardingWizard({ steps, onComplete }: OnboardingWizardProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [data, setData] = useState({});

  const handleNext = (stepData: any) => {
    setData({ ...data, ...stepData });
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      onComplete({ ...data, ...stepData });
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#F5F4F2] flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl bg-white p-8 rounded-[32px] shadow-sm">
        <div className="mb-8">
            <h2 className="text-2xl font-bold">{steps[currentStepIndex].title}</h2>
            <div className="w-full bg-[#EDEAE6] h-2 rounded-full mt-4">
                <div 
                    className="bg-primary-blue h-2 rounded-full transition-all" 
                    style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
                />
            </div>
        </div>
        
        <div className="mb-8">
            {steps[currentStepIndex].component}
        </div>

        <div className="flex justify-between">
            <button 
                onClick={handleBack} 
                disabled={currentStepIndex === 0}
                className="bg-soft-gray px-6 py-3 rounded-2xl font-bold hover:bg-opacity-80 disabled:opacity-50"
            >
                Back
            </button>
            <button 
                onClick={() => handleNext({})} // Simplified step transition for now
                className="bg-primary-blue text-white px-6 py-3 rounded-2xl font-bold hover:bg-opacity-90"
            >
                {currentStepIndex === steps.length - 1 ? 'Finish' : 'Next'}
            </button>
        </div>
      </Card>
    </div>
  );
}
