import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import Card from '../ui/Card';
import Button from '../ui/Button';

export default function PatientExerciseCounter() {
  const navigate = useNavigate();
  const [isRunning, setIsRunning] = useState(false);
  const [time, setTime] = useState(0); // in seconds
  const timerRef = useRef(null);

  const [exercises, setExercises] = useState([
    { id: 1, name: 'Air Squats', limit: '2:00', duration: 120, status: 'Pending', icon: 'fitness_center', desc: 'Engage core, keep weight on heels, squat to parallel.' },
    { id: 2, name: 'Standard Pushups', limit: '1:30', duration: 90, status: 'Pending', icon: 'sports_gymnastics', desc: 'Maintain flat back, lower chest close to floor, push up.' },
    { id: 3, name: 'Plank Hold', limit: '1:00', duration: 60, status: 'Pending', icon: 'accessibility_new', desc: 'Keep body in straight line, hold on forearms and toes.' },
    { id: 4, name: 'Jumping Jacks', limit: '2:00', duration: 120, status: 'Pending', icon: 'directions_run', desc: 'Synchronized arms and legs, jump at a constant pace.' },
    { id: 5, name: 'Alternating Lunges', limit: '2:00', duration: 120, status: 'Pending', icon: 'stairs', desc: 'Step forward, lower rear knee close to ground, push back.' },
    { id: 6, name: 'Mountain Climbers', limit: '1:30', duration: 90, status: 'Pending', icon: 'nordic_walking', desc: 'High plank stance, drive knees dynamically towards chest.' },
    { id: 7, name: 'High Knees', limit: '1:00', duration: 60, status: 'Pending', icon: 'electric_bolt', desc: 'Run in place, raise knees to hip height rapidly.' },
  ]);

  // Stopwatch controls
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning]);

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
  };

  const formatTime = (secs) => {
    const minutes = Math.floor(secs / 60);
    const seconds = secs % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const toggleExerciseStatus = async (id) => {
    let exerciseToLog = null;
    setExercises(prev =>
      prev.map(ex => {
        if (ex.id === id) {
          const nextStatus = ex.status === 'Completed' ? 'Pending' : 'Completed';
          if (nextStatus === 'Completed') {
            exerciseToLog = ex;
          }
          return { ...ex, status: nextStatus };
        }
        return ex;
      })
    );

    if (exerciseToLog) {
      try {
        const durationMins = Math.ceil(exerciseToLog.duration / 60);
        const calories = durationMins * 8; // approx 8 calories/min
        await api.exerciseTracking.create(
          exerciseToLog.name,
          durationMins,
          calories,
          `Completed daily challenge milestone target limit ${exerciseToLog.limit}`
        );
      } catch (err) {
        console.error('Failed to log exercise progress:', err);
      }
    }
  };

  const completedCount = exercises.filter(e => e.status === 'Completed').length;
  const progressPercent = Math.round((completedCount / exercises.length) * 100);

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      
      {/* Header with Back Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/patient/exercise')}
            className="h-10 w-10 bg-white border border-outline-variant/30 text-on-surface rounded-full flex items-center justify-center hover:bg-slate-50 transition-colors shadow-sm hover-lift"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h2 className="font-headline font-bold text-xl text-on-surface">Workout Companion</h2>
            <p className="text-sm text-outline mt-0.5">Train with precision, log progress, and complete all milestones.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-primary-container/20 border border-primary/20 text-primary px-4 py-2 rounded-xl text-xs font-bold shadow-sm">
          <span className="material-symbols-outlined text-[18px]">fitness_center</span>
          {completedCount} / 7 Completed
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Side: Stopwatch and Progress */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Stopwatch Card */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 md:p-8 text-center shadow-clinical overflow-hidden relative group">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-700">
              <span className="material-symbols-outlined text-[140px] text-white">timer</span>
            </div>
            
            <span className="text-[10px] font-bold tracking-widest text-primary-container uppercase relative z-10">Live Stopwatch</span>
            <div className="text-6xl md:text-7xl font-mono font-black my-6 tracking-widest text-white drop-shadow-md relative z-10">
              {formatTime(time)}
            </div>

            <div className="flex justify-center gap-4 mt-6 relative z-10">
              <Button 
                onClick={handleStartPause}
                variant={isRunning ? "danger" : "primary"}
                icon={isRunning ? "pause" : "play_arrow"}
                className="w-32"
              >
                {isRunning ? 'Pause' : 'Start'}
              </Button>
              <Button 
                onClick={handleReset}
                variant="outline"
                className="bg-slate-800 border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
                icon="replay"
              >
                Reset
              </Button>
            </div>
          </div>

          {/* Progress Card */}
          <Card>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-headline font-bold text-sm text-on-surface">Daily Challenge Completion</h3>
              <span className="text-xs font-black text-primary">{progressPercent}%</span>
            </div>
            
            <div className="w-full bg-slate-100 rounded-full h-3 mb-4 overflow-hidden border border-outline-variant/10 shadow-inner">
              <div 
                className="bg-primary h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>

            <p className="text-xs text-outline leading-relaxed">
              Complete all 7 exercises within their respective limits. Use the stopwatch above to time each routine perfectly!
            </p>
          </Card>
        </div>

        {/* Right Side: List of 7 Exercises */}
        <div className="md:col-span-7">
          <Card title={`Active Exercise Suite (${exercises.length} Items)`} icon="playlist_add_check" className="h-full">
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 scroll-hide pb-2">
              {exercises.map((ex) => {
                const isCompleted = ex.status === 'Completed';
                return (
                  <div 
                    key={ex.id}
                    className={`p-4 rounded-xl border transition-all duration-300 flex items-center justify-between gap-4 hover-lift ${
                      isCompleted 
                        ? 'bg-health-green-light/20 border-health-green/30' 
                        : 'bg-slate-50/50 hover:bg-slate-100/50 border-outline-variant/20'
                    }`}
                  >
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`h-12 w-12 rounded-xl shrink-0 flex items-center justify-center transition-colors ${
                        isCompleted ? 'bg-health-green text-white shadow-sm' : 'bg-primary-container/30 text-primary'
                      }`}>
                        <span className="material-symbols-outlined text-[24px]">{ex.icon}</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <h4 className="font-headline font-bold text-sm text-on-surface">{ex.name}</h4>
                          <span className="bg-white border border-outline-variant/20 text-outline text-[10px] px-2 py-0.5 rounded-md font-bold uppercase">
                            Limit: {ex.limit}
                          </span>
                        </div>
                        <p className="text-xs text-outline mt-1 leading-relaxed">{ex.desc}</p>
                      </div>
                    </div>

                    <button 
                      onClick={() => toggleExerciseStatus(ex.id)}
                      className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all duration-200 shrink-0 press-effect ${
                        isCompleted 
                          ? 'bg-white border-health-green text-health-green hover:bg-health-green-light' 
                          : 'bg-white border-outline-variant hover:border-primary hover:text-primary hover:bg-primary-container/10'
                      }`}
                    >
                      {isCompleted ? 'Completed' : 'Mark Done'}
                    </button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
