<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\OwnerSubscription;
use App\Models\SubscriptionPlan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function plans(): JsonResponse
    {
        $plans = SubscriptionPlan::where('is_active', true)->get();

        return response()->json($plans);
    }

    public function current(Request $request): JsonResponse
    {
        $subscription = OwnerSubscription::where('user_id', $request->user()->id)
            ->with('subscriptionPlan')
            ->latest()
            ->first();

        $remaining = $request->user()->ticketQuotaRemaining();

        return response()->json([
            'subscription' => $subscription,
            'tickets_remaining' => $remaining,
        ]);
    }

    public function upgrade(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'plan_id' => 'required|exists:subscription_plans,id',
        ]);

        $plan = SubscriptionPlan::findOrFail($validated['plan_id']);

        if (!$plan->is_active) {
            return response()->json(['message' => 'This plan is not available'], 400);
        }

        // Cancel existing active subscription
        OwnerSubscription::where('user_id', $request->user()->id)
            ->where('status', 'active')
            ->update(['status' => 'cancelled']);

        $subscription = OwnerSubscription::create([
            'user_id' => $request->user()->id,
            'subscription_plan_id' => $plan->id,
            'starts_at' => now(),
            'expires_at' => $plan->duration_days ? now()->addDays($plan->duration_days) : null,
            'status' => 'active',
        ]);

        return response()->json($subscription->load('subscriptionPlan'), 201);
    }
}
