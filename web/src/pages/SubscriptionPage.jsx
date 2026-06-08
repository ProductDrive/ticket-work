import { useState, useEffect } from 'react';
import api from '../api/client';
import { Check } from 'lucide-react';

export default function SubscriptionPage() {
  const [plans, setPlans] = useState([]);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/plans'),
      api.get('/subscription'),
    ]).then(([plansRes, subRes]) => {
      setPlans(plansRes.data);
      setCurrent(subRes.data);
      setLoading(false);
    });
  }, []);

  const upgrade = async (planId) => {
    try {
      await api.post('/subscriptions/upgrade', { plan_id: planId });
      const { data } = await api.get('/subscription');
      setCurrent(data);
      alert('Plan upgraded successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Upgrade failed');
    }
  };

  if (loading) return <p className="text-center py-8">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Subscription</h1>
      <p className="text-gray-500 mb-6">
        {current?.tickets_remaining !== undefined
          ? `You have ${current.tickets_remaining} tickets remaining`
          : 'Manage your plan'}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const isCurrent = current?.subscription?.subscription_plan_id === plan.id;
          return (
            <div key={plan.id} className={`bg-white rounded-xl shadow p-6 border-2 ${isCurrent ? 'border-indigo-600' : 'border-transparent'}`}>
              <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
              <p className="text-3xl font-bold mb-4">${plan.price}<span className="text-sm font-normal text-gray-500">
                {plan.duration_days ? `/mo` : ''}</span></p>
              <p className="text-sm text-gray-500 mb-4">{plan.description}</p>
              <ul className="space-y-2 mb-6">
                {plan.features?.map((f, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check size={16} className="text-green-500" /> {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <span className="block text-center text-indigo-600 font-medium text-sm">Current Plan</span>
              ) : (
                <button onClick={() => upgrade(plan.id)}
                  className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm hover:bg-indigo-700">
                  {plan.price > 0 ? 'Upgrade' : 'Free'}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
