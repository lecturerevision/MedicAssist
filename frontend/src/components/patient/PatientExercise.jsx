import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../utils/api';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import EmptyState from '../ui/EmptyState';
import { SkeletonList } from '../ui/Skeleton';

export default function PatientExercise() {
  const navigate = useNavigate();
  const [showIoTModal, setShowIoTModal] = useState(false);
  const [activeTab, setActiveTab] = useState('day');
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWorkouts() {
      try {
        const response = await api.exerciseTracking.list(1, 5);
        if (response && response.data) {
          setWorkoutHistory(response.data);
        }
      } catch (err) {
        console.error('Failed to load workouts:', err);
      } finally {
        setLoading(false);
      }
    }
    loadWorkouts();
  }, []);

  const dailyPlans = [
    {
      day: "Sunday",
      exercise: "Light Yoga & Deep Stretching (20 mins)",
      exerciseIcon: "self_improvement",
      diet: "Hydration Focus: Drink at least 3 liters of water and enjoy antioxidant herbal teas.",
      dayTask: "Measure resting heart rate first thing in the morning.",
      weekExercise: "Plan out a split schedule of 3 cardio and 2 strength workouts for the week.",
      weekDiet: "Draft a weekly shopping list emphasizing fresh greens, lean meat, and zero refined sugars.",
      weekTask: "Log all meal preparations and baseline calorie thresholds.",
      monthExercise: "Set a goal of completing 18 active exercise sessions across this month.",
      monthDiet: "Maintain a clean-eating protocol: limit dairy and processed sodium for 30 days.",
      monthTask: "Record starting body composition stats in the personal health folder."
    },
    {
      day: "Monday",
      exercise: "Brisk Walking or Light Jogging (30 mins)",
      exerciseIcon: "directions_walk",
      diet: "Fiber Rich: High-fiber oatmeal with fresh berries, flaxseeds and a splash of almond milk.",
      dayTask: "Log all meals and steps in your tracker.",
      weekExercise: "Target a total of 12,000 steps per day for the next 5 consecutive weekdays.",
      weekDiet: "Adopt an intermittent fasting schedule (16/8) to jumpstart active metabolism.",
      weekTask: "Prepare healthy lunchtime lunchboxes to avoid high-calorie takeout.",
      monthExercise: "Aim for a aggregate target of 150 miles of walking/running this month.",
      monthDiet: "Switch entirely to whole grain items: brown rice, quinoa, and whole wheat oats.",
      monthTask: "Schedule a fitness consultation with the head clinic coach."
    },
    {
      day: "Tuesday",
      exercise: "Bodyweight Strength Training (15 mins - squats, pushups)",
      exerciseIcon: "fitness_center",
      diet: "Lean Proteins: Incorporate clean grilled chicken breast or organic tofu with your lunch.",
      dayTask: "Aim for a solid 8 hours of sleep tonight.",
      weekExercise: "Participate in 2 functional full-body strength building workouts this week.",
      weekDiet: "Limit carbonated and sugary drinks. Drink only plain water or fresh lemon water.",
      weekTask: "Conduct a 10-minute self-care stretching routine before bedtime.",
      monthExercise: "Successfully perform at least 8 bodyweight resistance training routines.",
      monthDiet: "Adopt a low-sodium plan: limit daily salt intake to under 1500mg.",
      monthTask: "Track weight patterns every Tuesday morning before breakfast."
    },
    {
      day: "Wednesday",
      exercise: "Cycling or Elliptical Training (25 mins)",
      exerciseIcon: "directions_bike",
      diet: "Healthy Fats: Add half an avocado or a small handful of raw unsalted almonds to your diet.",
      dayTask: "Do a 5-minute breathing exercise to reduce mid-week stress.",
      weekExercise: "Incorporate at least 45 mins of active high-intensity cardio exercises this week.",
      weekDiet: "Load half of your plates with organic leafy cruciferous vegetables.",
      weekTask: "Perform stress-relieving deep abdominal breathing sessions twice today.",
      monthExercise: "Hit a minimum cardiovascular threshold of 300 minutes of active cardio.",
      monthDiet: "Ensure daily intake of healthy monounsaturated fats like olive oil and nuts.",
      monthTask: "Review mid-month wellness goals with your attending dietitian."
    },
    {
      day: "Thursday",
      exercise: "Pilates or Core Strengthening Workout (20 mins)",
      exerciseIcon: "sports_gymnastics",
      diet: "Sodium Reduction: Avoid processed meals and replace salt with fresh herbs or lemon juice.",
      dayTask: "Walk for 10 minutes immediately after dinner.",
      weekExercise: "Focus on building core stability: do 3 dedicated abdominal/oblique sessions.",
      weekDiet: "Eliminate evening snacking entirely. Stick to herbal green tea after 7:00 PM.",
      weekTask: "Check blood pressure levels and update active patient profile.",
      monthExercise: "Develop strong abdominal muscles by performing 12 pilates workouts.",
      monthDiet: "Achieve zero consumption of refined bakery treats and high-fructose syrups.",
      monthTask: "Log baseline metrics to verify digestive response patterns."
    },
    {
      day: "Friday",
      exercise: "High-Intensity Interval Training (HIIT) (15 mins)",
      exerciseIcon: "electric_bolt",
      diet: "Metabolism Booster: Switch afternoon coffee to ceremonial matcha or green tea.",
      dayTask: "Limit screen time to 1 hour before going to bed.",
      weekExercise: "Complete one vigorous 25-minute metabolic high-intensity session this week.",
      weekDiet: "Increase plant-based food ratios. Enjoy a meatless Friday dietary profile.",
      weekTask: "Sanitize and reorganize your meal-prep space for the weekend.",
      monthExercise: "Maintain a steady resting heart rate improvement streak over 4 weeks.",
      monthDiet: "Conduct a systematic kitchen pantry purge of processed convenience goods.",
      monthTask: "Assess weekly heart-rate recovery rate metrics for improvements."
    },
    {
      day: "Saturday",
      exercise: "Outdoor Nature Walk or Hiking (45 mins)",
      exerciseIcon: "forest",
      diet: "Low Carb Dinner: Oven-baked salmon with roasted asparagus and a large garden salad.",
      dayTask: "Reflect on physical progress and update vitals logs.",
      weekExercise: "Devote the weekend to outdoor trails: target a continuous 5-mile nature trail hike.",
      weekDiet: "Reward yourself with healthy high-protein snacks. Avoid sugary cheat meals.",
      weekTask: "Spend 30 minutes reading wellness literature to stay inspired.",
      monthExercise: "Complete 150,000 steps this month to achieve elite fitness category status.",
      monthDiet: "Limit alcohol consumption to absolute zero for the upcoming 30 days.",
      monthTask: "Analyze fitness progress reports and upload stats to the clinic panel."
    }
  ];

  const todayIndex = new Date().getDay(); // 0 to 6
  const todayPlan = dailyPlans[todayIndex];

  return (
    <div className="space-y-6 relative animate-stagger">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="font-headline font-bold text-xl md:text-2xl text-on-surface">Physical Exercise & Vitals</h2>
          <p className="text-sm text-outline mt-1">Monitor your daily activity and connect IoT health devices.</p>
        </div>
        <Button 
          variant="outline" 
          icon="bluetooth" 
          onClick={() => setShowIoTModal(true)}
        >
          Connect Device
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Main Tracking Area */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { icon: 'directions_run', label: 'Daily Steps', value: '6,430', color: 'primary', trendIcon: 'trending_up', trendText: '12% vs yesterday', trendColor: 'text-health-green' },
              { icon: 'monitor_heart', label: 'Avg Heart Rate', value: '74 bpm', color: 'error', trendIcon: 'favorite_border', trendText: 'Resting: 68 bpm', trendColor: 'text-outline' },
              { icon: 'local_fire_department', label: 'Calories Burned', value: '1,840 kcal', color: 'tertiary', trendIcon: 'flag', trendText: 'Goal: 2,400 kcal', trendColor: 'text-outline' }
            ].map((metric, i) => (
              <div key={i} className={`bg-white rounded-2xl p-5 border border-outline-variant/20 shadow-clinical hover:shadow-clinical-md hover-lift transition-all duration-300 group`}>
                <div className="flex justify-between items-center mb-3">
                  <span className={`material-symbols-outlined text-${metric.color} p-2 bg-${metric.color}-container/20 rounded-xl group-hover:scale-110 transition-transform`}>
                    {metric.icon}
                  </span>
                  <span className="text-[10px] font-bold text-outline uppercase tracking-wider">{metric.label}</span>
                </div>
                <span className="font-headline font-black text-2xl text-on-surface">{metric.value.split(' ')[0]}<span className="text-sm font-medium text-outline ml-1">{metric.value.split(' ')[1]}</span></span>
                <span className={`text-xs font-bold flex items-center gap-1.5 mt-2 ${metric.trendColor}`}>
                  <span className="material-symbols-outlined text-[16px]">{metric.trendIcon}</span> {metric.trendText}
                </span>
              </div>
            ))}
          </div>

          {/* Daily Health & Diet Advice Panel */}
          <Card 
            title={`Daily Plan (${todayPlan.day})`} 
            icon="calendar_today"
            headerActions={
              <div className="flex bg-slate-100 p-1 rounded-lg">
                {['day', 'week', 'month'].map(tab => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-md transition-all capitalize ${
                      activeTab === tab 
                        ? 'bg-white text-primary shadow-sm' 
                        : 'text-outline hover:text-on-surface'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            }
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div className="p-4 bg-primary-container/10 border border-primary/15 rounded-xl flex gap-3 items-start hover:bg-primary-container/20 transition-colors">
                <div className="p-2 bg-primary/10 rounded-xl text-primary shrink-0">
                  <span className="material-symbols-outlined text-2xl">{todayPlan.exerciseIcon}</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">
                    {activeTab === 'day' ? 'Exercise Plan' : activeTab === 'week' ? 'Weekly Goal' : 'Monthly Milestone'}
                  </h4>
                  <p className="text-xs text-outline mt-1 leading-relaxed">
                    {activeTab === 'day' ? todayPlan.exercise : activeTab === 'week' ? todayPlan.weekExercise : todayPlan.monthExercise}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-tertiary-container/10 border border-tertiary/15 rounded-xl flex gap-3 items-start hover:bg-tertiary-container/20 transition-colors">
                <div className="p-2 bg-tertiary/10 rounded-xl text-tertiary shrink-0">
                  <span className="material-symbols-outlined text-2xl">nutrition</span>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-on-surface">
                    {activeTab === 'day' ? 'Diet Advice' : activeTab === 'week' ? 'Weekly Diet' : 'Monthly Nutrition'}
                  </h4>
                  <p className="text-xs text-outline mt-1 leading-relaxed">
                    {activeTab === 'day' ? todayPlan.diet : activeTab === 'week' ? todayPlan.weekDiet : todayPlan.monthDiet}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-4 bg-slate-50 border border-outline-variant/30 rounded-xl hover:border-primary/30 transition-colors">
              <h4 className="font-bold text-sm text-on-surface flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-[18px] text-health-green">check_circle</span>
                {activeTab === 'day' ? "Today's Task" : activeTab === 'week' ? "Weekly Task" : "Monthly Task"}
              </h4>
              <div className="flex items-center gap-3">
                <input type="checkbox" id="daily-task" className="h-5 w-5 rounded border-outline-variant text-primary focus:ring-primary cursor-pointer accent-primary" />
                <label htmlFor="daily-task" className="text-sm font-medium text-outline cursor-pointer select-none">
                  {activeTab === 'day' ? todayPlan.dayTask : activeTab === 'week' ? todayPlan.weekTask : todayPlan.monthTask}
                </label>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar: Connected Devices & History */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Connected Devices */}
          <Card title="Connected Devices" icon="devices">
            <div className="space-y-3">
              <div className="p-3 border border-primary/30 bg-primary-container/10 rounded-xl flex items-center justify-between group cursor-pointer hover:bg-primary-container/20 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                     <span className="material-symbols-outlined">watch</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">Apple Watch Ultra</h4>
                    <p className="text-[10px] text-outline">Synced 2 mins ago</p>
                  </div>
                </div>
                <div className="h-2.5 w-2.5 bg-health-green rounded-full shadow-[0_0_8px_#10B981]"></div>
              </div>

              <div className="p-3 border border-outline-variant/20 bg-slate-50 rounded-xl flex items-center justify-between opacity-70 cursor-pointer hover:opacity-100 transition-opacity">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-slate-200 rounded-lg flex items-center justify-center text-outline">
                     <span className="material-symbols-outlined">scale</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-on-surface">Withings Scale</h4>
                    <p className="text-[10px] text-outline">Offline</p>
                  </div>
                </div>
                <div className="h-2 w-2 bg-outline rounded-full"></div>
              </div>
            </div>
            <Button 
              variant="outline" 
              className="w-full mt-4 border-dashed"
              icon="add"
              onClick={() => setShowIoTModal(true)}
            >
              Pair New Device
            </Button>
          </Card>

          {/* Exercise History */}
          <Card 
            title="Recent Workouts" 
            icon="history"
            headerActions={
              <button 
                onClick={() => navigate('/patient/exercise/counter')}
                className="text-primary font-bold text-xs hover:underline"
              >
                View Log
              </button>
            }
          >
            <div className="space-y-4 relative pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-outline-variant/30">
              {loading ? (
                <SkeletonList count={3} />
              ) : workoutHistory.length === 0 ? (
                <div className="relative flex gap-3 items-start">
                  <div className="absolute -left-[27px] top-1 flex items-center justify-center w-6 h-6 rounded-full bg-primary text-white shadow-sm z-10">
                    <span className="material-symbols-outlined text-[12px]">directions_run</span>
                  </div>
                  <div className="flex-1 p-3 rounded-xl border border-outline-variant/30 bg-slate-50 shadow-sm">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-bold text-xs text-on-surface">Morning Jog</h4>
                      <span className="text-[10px] text-outline font-bold">Baseline</span>
                    </div>
                    <p className="text-[11px] text-outline">4.2 km • 142 bpm • 320 kcal</p>
                  </div>
                </div>
              ) : (
                workoutHistory.map((w, index) => (
                  <div key={w.id || index} className="relative flex gap-3 items-start group">
                    <div className="absolute -left-[27px] top-1 flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-outline group-hover:bg-primary group-hover:text-white transition-colors shadow-sm z-10">
                      <span className="material-symbols-outlined text-[12px]">fitness_center</span>
                    </div>
                    <div className="flex-1 p-3 rounded-xl border border-outline-variant/20 bg-white hover:border-primary/40 hover:shadow-sm transition-all">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold text-xs text-on-surface">{w.exercise_type}</h4>
                        <span className="text-[10px] text-outline font-bold">
                          {new Date(w.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[11px] text-outline">
                        Duration: {w.duration_minutes} mins {w.calories_burned ? `• ${w.calories_burned} kcal` : ''}
                      </p>
                      {w.notes && <p className="text-[10px] text-outline mt-1.5 italic bg-slate-50 p-1.5 rounded">"{w.notes}"</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* IoT Under Construction Modal */}
      <Modal
        isOpen={showIoTModal}
        onClose={() => setShowIoTModal(false)}
        title="Coming Soon!"
        icon="construction"
        iconColor="text-blue-600"
        iconBg="bg-blue-100"
        footerActions={
           <Button variant="primary" className="w-full" onClick={() => setShowIoTModal(false)}>Understood</Button>
        }
      >
        <div className="text-center">
          <p className="text-sm text-on-surface mb-2">IoT device pairing & synchronization features are currently under development.</p>
          <p className="text-xs text-outline">They will be available in the upcoming software update.</p>
        </div>
      </Modal>
    </div>
  );
}
